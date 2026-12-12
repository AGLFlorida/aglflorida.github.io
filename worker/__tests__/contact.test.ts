/**
 * @jest-environment node
 */
import { handleContact, LIMITS, MAX_BODY_BYTES, SITEVERIFY_URL } from '../contact';
import type { Env } from '../env';

const SECRET = 'test-secret';

const validBody = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Hello there',
  website: '',
  token: 'XXXX.DUMMY.TOKEN.XXXX',
};

function makeEnv(overrides: Partial<Env> = {}) {
  const send = jest.fn().mockResolvedValue({ messageId: 'id-1' });
  const env: Env = {
    ASSETS: { fetch: jest.fn() },
    EMAIL: { send },
    TURNSTILE_SECRET_KEY: SECRET,
    CONTACT_TO_EMAIL: 'owner@example.com',
    CONTACT_FROM_EMAIL: 'contact@example.com',
    ...overrides,
  };
  return { env, send };
}

function post(body: object | string, headers: Record<string, string> = {}): Request {
  return new Request('https://aglflorida.com/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function mockSiteverify(result: { success: boolean } | Error | 'http-error') {
  return jest.spyOn(global, 'fetch').mockImplementation(async () => {
    if (result instanceof Error) {
      throw result;
    }
    if (result === 'http-error') {
      return new Response('nope', { status: 500 });
    }
    return Response.json(result);
  });
}

function siteverifyRequest(fetchMock: ReturnType<typeof mockSiteverify>) {
  const [url, init] = fetchMock.mock.calls[0];
  const body = init?.body;
  if (!(body instanceof URLSearchParams)) {
    throw new Error('siteverify body missing');
  }
  return { url, method: init?.method, body };
}

describe('handleContact', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('accepts a valid message', async () => {
    mockSiteverify({ success: true });
    const { env } = makeEnv();

    const response = await handleContact(post(validBody), env);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('emails the owner once with Reply-To set to the submitter', async () => {
    mockSiteverify({ success: true });
    const { env, send } = makeEnv();

    await handleContact(post(validBody), env);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'owner@example.com',
        from: expect.objectContaining({ email: 'contact@example.com' }),
        replyTo: { email: 'ada@example.com', name: 'Ada Lovelace' },
        text: expect.stringContaining('Hello there'),
      }),
    );
  });

  it('verifies the token with the secret, the token and the client IP', async () => {
    const fetchMock = mockSiteverify({ success: true });
    const { env } = makeEnv();

    await handleContact(post(validBody, { 'CF-Connecting-IP': '203.0.113.7' }), env);

    const { url, method, body } = siteverifyRequest(fetchMock);
    expect(url).toBe(SITEVERIFY_URL);
    expect(method).toBe('POST');
    expect(body.get('secret')).toBe(SECRET);
    expect(body.get('response')).toBe(validBody.token);
    expect(body.get('remoteip')).toBe('203.0.113.7');
  });

  it('omits remoteip when the client IP is unknown', async () => {
    const fetchMock = mockSiteverify({ success: true });
    const { env } = makeEnv();

    await handleContact(post(validBody), env);

    expect(siteverifyRequest(fetchMock).body.has('remoteip')).toBe(false);
  });

  it('accepts values exactly at the length limits', async () => {
    mockSiteverify({ success: true });
    const { env } = makeEnv();
    const email = `${'a'.repeat(LIMITS.email - '@example.com'.length)}@example.com`;

    const response = await handleContact(
      post({
        ...validBody,
        name: 'n'.repeat(LIMITS.name),
        email,
        message: 'm'.repeat(LIMITS.message),
      }),
      env,
    );

    expect(response.status).toBe(200);
  });

  it('trims surrounding whitespace from fields', async () => {
    mockSiteverify({ success: true });
    const { env, send } = makeEnv();

    await handleContact(post({ ...validBody, name: '  Ada  ' }), env);

    expect(send.mock.calls[0][0].replyTo.name).toBe('Ada');
  });

  it('rejects when Turnstile reports failure', async () => {
    mockSiteverify({ success: false });
    const { env, send } = makeEnv();

    const response = await handleContact(post(validBody), env);

    expect(response.status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    ['unreachable', new Error('network down')],
    ['an HTTP error', 'http-error' as const],
  ])('rejects when the verification service is %s', async (_label, result) => {
    mockSiteverify(result);
    const { env, send } = makeEnv();

    const response = await handleContact(post(validBody), env);

    expect(response.status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it('rejects a filled honeypot without verifying or sending', async () => {
    const fetchMock = mockSiteverify({ success: true });
    const { env, send } = makeEnv();

    const response = await handleContact(post({ ...validBody, website: 'http://spam' }), env);

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    ['missing name', { name: '' }],
    ['name over the limit', { name: 'a'.repeat(LIMITS.name + 1) }],
    ['invalid email', { email: 'not-an-email' }],
    ['email containing a line break', { email: 'a@example.com\r\nBcc: x@example.com' }],
    ['email over the limit', { email: `${'a'.repeat(LIMITS.email)}@example.com` }],
    ['missing message', { message: '   ' }],
    ['message over the limit', { message: 'a'.repeat(LIMITS.message + 1) }],
    ['missing token', { token: '' }],
  ])('rejects %s', async (_label, override) => {
    const fetchMock = mockSiteverify({ success: true });
    const { env, send } = makeEnv();

    const response = await handleContact(post({ ...validBody, ...override }), env);

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it.each([['not json'], ['null'], ['[]']])('rejects the body %s', async (body) => {
    const { env } = makeEnv();

    const response = await handleContact(post(body), env);

    expect(response.status).toBe(400);
  });

  it('rejects non-string field values', async () => {
    mockSiteverify({ success: true });
    const { env, send } = makeEnv();

    const response = await handleContact(post({ ...validBody, name: 123 }), env);

    expect(response.status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it('rejects a request that declares an oversized body', async () => {
    const fetchMock = mockSiteverify({ success: true });
    const { env, send } = makeEnv();

    const response = await handleContact(
      post(validBody, { 'Content-Length': String(MAX_BODY_BYTES + 1) }),
      env,
    );

    expect(response.status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it('rejects an oversized body that declares no length', async () => {
    const fetchMock = mockSiteverify({ success: true });
    const { env, send } = makeEnv();
    const padded = { ...validBody, message: 'm'.repeat(MAX_BODY_BYTES) };

    const response = await handleContact(post(padded), env);

    expect(response.status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it('counts bytes, not characters, against the size cap', async () => {
    const { env, send } = makeEnv();
    const padded = { ...validBody, message: '\u20ac'.repeat(MAX_BODY_BYTES / 2) };

    const response = await handleContact(post(padded), env);

    expect(response.status).toBe(413);
    expect(send).not.toHaveBeenCalled();
  });

  it('accepts a body declaring exactly the size cap', async () => {
    mockSiteverify({ success: true });
    const { env } = makeEnv();

    const response = await handleContact(
      post(validBody, { 'Content-Length': String(MAX_BODY_BYTES) }),
      env,
    );

    expect(response.status).toBe(200);
  });

  it('gives the verification request a timeout signal', async () => {
    const fetchMock = mockSiteverify({ success: true });
    const { env } = makeEnv();

    await handleContact(post(validBody), env);

    expect(fetchMock.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it('rejects non-POST methods', async () => {
    const { env } = makeEnv();

    const response = await handleContact(new Request('https://aglflorida.com/api/contact'), env);

    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('POST');
  });

  it.each(['TURNSTILE_SECRET_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'] as const)(
    'fails closed when %s is not configured',
    async (key) => {
      const { env, send } = makeEnv({ [key]: undefined });

      const response = await handleContact(post(validBody), env);

      expect(response.status).toBe(503);
      expect(send).not.toHaveBeenCalled();
    },
  );

  it('reports a real failure when the email cannot be sent', async () => {
    mockSiteverify({ success: true });
    const { env, send } = makeEnv();
    send.mockRejectedValue(new Error('E_SENDER_NOT_VERIFIED'));

    const response = await handleContact(post(validBody), env);

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual(expect.objectContaining({ ok: false }));
  });

  it('keeps line breaks in the name out of the subject', async () => {
    mockSiteverify({ success: true });
    const { env, send } = makeEnv();

    await handleContact(post({ ...validBody, name: 'Eve\r\nBcc: victim@example.com' }), env);

    const message = send.mock.calls[0][0];
    expect(message.subject).toBe('Contact form: Eve Bcc: victim@example.com');
    expect(message.replyTo.name).toBe('Eve Bcc: victim@example.com');
  });
});
