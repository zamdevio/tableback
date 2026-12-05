import type { Mailer, MailMessage, SendResult } from "./types";

export interface ResendOptions {
  apiKey: string;
  /** Verified sender, for example `Emi Cafe <hello@mail.example.com>`. */
  from: string;
  fetch?: typeof fetch;
  endpoint?: string;
}

/** Resend adapter (https://resend.com/docs/api-reference/emails/send-email). */
export function createResendMailer(options: ResendOptions): Mailer {
  const doFetch = options.fetch ?? fetch;
  const endpoint = options.endpoint ?? "https://api.resend.com/emails";
  return {
    name: "resend",
    async send(message: MailMessage): Promise<SendResult> {
      const headers: Record<string, string> = {
        authorization: `Bearer ${options.apiKey}`,
        "content-type": "application/json",
      };
      if (message.idempotencyKey) headers["idempotency-key"] = message.idempotencyKey;

      const payload: Record<string, unknown> = {
        from: options.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        ...(message.html ? { html: message.html } : {}),
        ...(message.unsubscribeUrl
          ? {
              headers: {
                "List-Unsubscribe": `<${message.unsubscribeUrl}>`,
                "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
              },
            }
          : {}),
      };

      try {
        const res = await doFetch(endpoint, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        const json = (await res.json().catch(() => null)) as {
          id?: string;
          message?: string;
        } | null;
        if (!res.ok) return { ok: false, error: json?.message ?? `Resend HTTP ${res.status}` };
        return { ok: true, providerId: json?.id ?? null };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "network error" };
      }
    },
  };
}
