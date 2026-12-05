import { createConsoleMailer } from "./console";
import { createResendMailer } from "./resend";
import type { Mailer } from "./types";

export { createConsoleMailer } from "./console";
export { createResendMailer, type ResendOptions } from "./resend";
export * from "./types";

export interface MailerConfig {
  provider?: string;
  resendApiKey?: string;
  from?: string;
}

/** Picks an adapter from worker env. Falls back to the console adapter so dev never sends mail. */
export function createMailer(config: MailerConfig): Mailer {
  if (config.provider === "resend") {
    if (!config.resendApiKey || !config.from) {
      throw new Error("MAIL_PROVIDER=resend requires RESEND_API_KEY and MAIL_FROM");
    }
    return createResendMailer({ apiKey: config.resendApiKey, from: config.from });
  }
  return createConsoleMailer();
}
