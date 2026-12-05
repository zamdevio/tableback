export interface Env {
  DB: D1Database;
  ENVIRONMENT?: string;
  /** Comma-separated list of web origins allowed by CORS. */
  ALLOWED_ORIGINS?: string;
  /** Public web base URL, used to build unsubscribe links in messages. */
  PUBLIC_WEB_URL?: string;
  /** Secret. Placeholder owner auth until owner email-OTP auth lands (see maintainer/phases/auth.md, A-1). */
  OWNER_API_TOKEN?: string;
  MAIL_PROVIDER?: string;
  /** Secret. */
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
}

export type AppBindings = { Bindings: Env };
