export interface EmailAddress {
  email: string;
  name?: string;
}

export interface EmailMessageBuilder {
  from: EmailAddress;
  to: string;
  subject: string;
  text: string;
  replyTo?: EmailAddress;
}

export interface EmailSender {
  send(message: EmailMessageBuilder): Promise<{ messageId: string }>;
}

export interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

// Bindings from wrangler.jsonc, plus secrets set with `wrangler secret put`
export interface Env {
  ASSETS: AssetFetcher;
  EMAIL: EmailSender;
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}
