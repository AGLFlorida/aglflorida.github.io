import type { Env } from './env';

export const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export const MAX_BODY_BYTES = 16 * 1024;
const SITEVERIFY_TIMEOUT_MS = 5000;

export const LIMITS = {
  name: 100,
  email: 254,
  message: 5000,
} as const;

interface SiteverifyResponse {
  success?: boolean;
}

interface ContactFields {
  name: string;
  email: string;
  message: string;
  website: string;
  token: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body: { ok: boolean; error?: string }, status: number): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function trimmed(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

// Each run of control characters becomes one space so header fields cannot be split
function stripControlChars(value: string): string {
  let out = '';
  let inRun = false;
  for (const char of value) {
    const code = char.charCodeAt(0);
    const control = code < 0x20 || code === 0x7f;
    if (!control) {
      out += char;
    } else if (!inRun) {
      out += ' ';
    }
    inRun = control;
  }
  return out;
}

// Content-Length can be absent (chunked bodies), so the cap is enforced while reading bytes
async function readBody(request: Request): Promise<string | 'too-large'> {
  if (!request.body) {
    return '';
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      return text + decoder.decode();
    }
    received += value.byteLength;
    if (received > MAX_BODY_BYTES) {
      await reader.cancel();
      return 'too-large';
    }
    text += decoder.decode(value, { stream: true });
  }
}

async function readFields(request: Request): Promise<ContactFields | 'too-large' | null> {
  const text = await readBody(request);
  if (text === 'too-large') {
    return 'too-large';
  }
  let raw: Record<string, string | undefined>;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  return {
    name: trimmed(raw.name),
    email: trimmed(raw.email),
    message: trimmed(raw.message),
    website: trimmed(raw.website),
    token: trimmed(raw.token),
  };
}

function validate(fields: ContactFields): string | null {
  if (!fields.name || fields.name.length > LIMITS.name) {
    return 'Name is required and must be at most 100 characters';
  }
  if (!EMAIL_PATTERN.test(fields.email) || fields.email.length > LIMITS.email) {
    return 'A valid email address is required';
  }
  if (!fields.message || fields.message.length > LIMITS.message) {
    return 'Message is required and must be at most 5000 characters';
  }
  if (!fields.token) {
    return 'Verification is required';
  }
  return null;
}

// Any failure, including an unreachable verification service, counts as not verified
async function verifyToken(
  secret: string,
  token: string,
  ip: string | null,
): Promise<'ok' | 'rejected' | 'unavailable'> {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) {
    body.set('remoteip', ip);
  }
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    });
    if (!response.ok) {
      return 'unavailable';
    }
    const result: SiteverifyResponse = await response.json();
    return result.success === true ? 'ok' : 'rejected';
  } catch {
    return 'unavailable';
  }
}

export async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json(
      { ok: false, error: 'Method not allowed' },
      { status: 405, headers: { Allow: 'POST' } },
    );
  }

  const secret = env.TURNSTILE_SECRET_KEY;
  const to = env.CONTACT_TO_EMAIL;
  const from = env.CONTACT_FROM_EMAIL;
  if (!secret || !to || !from) {
    return json({ ok: false, error: 'Contact form is not configured' }, 503);
  }

  if (Number(request.headers.get('Content-Length')) > MAX_BODY_BYTES) {
    return json({ ok: false, error: 'Request too large' }, 413);
  }

  const fields = await readFields(request);
  if (fields === 'too-large') {
    return json({ ok: false, error: 'Request too large' }, 413);
  }
  if (!fields) {
    return json({ ok: false, error: 'Invalid request' }, 400);
  }
  if (fields.website) {
    return json({ ok: false, error: 'Invalid request' }, 400);
  }
  const problem = validate(fields);
  if (problem) {
    return json({ ok: false, error: problem }, 400);
  }

  const verdict = await verifyToken(secret, fields.token, request.headers.get('CF-Connecting-IP'));
  if (verdict === 'rejected') {
    return json({ ok: false, error: 'Verification failed. Please try again.' }, 403);
  }
  if (verdict === 'unavailable') {
    return json({ ok: false, error: 'Verification is unavailable. Please try again.' }, 503);
  }

  const safeName = stripControlChars(fields.name);
  try {
    await env.EMAIL.send({
      from: { email: from, name: 'AGL Contact Form' },
      to,
      subject: `Contact form: ${safeName}`,
      text: `Name: ${safeName}\nEmail: ${fields.email}\n\n${fields.message}`,
      replyTo: { email: fields.email, name: safeName },
    });
  } catch {
    return json({ ok: false, error: 'Message could not be sent. Please try again.' }, 502);
  }

  return json({ ok: true }, 200);
}
