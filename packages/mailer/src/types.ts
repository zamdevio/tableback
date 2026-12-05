export interface MailMessage {
  to: string;
  subject: string;
  /** Plain-text body. Every marketing message must include the unsubscribe link. */
  text: string;
  html?: string;
  /** One-click unsubscribe URL; sent as `List-Unsubscribe` headers. */
  unsubscribeUrl?: string;
  /** Stable key so retries of the same logical message can be de-duplicated by the provider. */
  idempotencyKey?: string;
}

export type SendResult = { ok: true; providerId: string | null } | { ok: false; error: string };

export interface Mailer {
  readonly name: string;
  send(message: MailMessage): Promise<SendResult>;
}

/**
 * SMS and WhatsApp are interface-only for now (see maintainer/phases/channels.md, CH-6 and CH-7).
 * Without a configured sender the worker marks those messages `skipped` and still works on email.
 */
export interface TextMessage {
  /** E.164 phone number. */
  to: string;
  body: string;
  idempotencyKey?: string;
}

export interface TextSender {
  readonly name: string;
  readonly channel: "sms" | "whatsapp";
  send(message: TextMessage): Promise<SendResult>;
}
