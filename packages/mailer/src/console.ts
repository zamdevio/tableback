import type { Mailer, MailMessage, SendResult } from "./types";

/** Development adapter: records messages in memory and logs them. Sends nothing. */
export function createConsoleMailer(
  log: (line: string) => void = (line) => console.log(line),
): Mailer & { readonly sent: readonly MailMessage[] } {
  const sent: MailMessage[] = [];
  return {
    name: "console",
    sent,
    async send(message: MailMessage): Promise<SendResult> {
      sent.push(message);
      log(`[mail:console] to=${message.to} subject=${JSON.stringify(message.subject)}`);
      return { ok: true, providerId: null };
    },
  };
}
