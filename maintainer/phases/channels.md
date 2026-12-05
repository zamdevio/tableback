# Channels

How Tableback actually reaches people. The package is `@tableback/mailer`; this phase is wider than email: adapters, templates, deliverability, and later SMS, WhatsApp, and owner push.

**Goal.** Every marketing send goes through one channel layer, works on email alone with no paid keys, and never drops the unsubscribe path.

**Scope.** Adapters (console, Resend, later SES / SMS / WhatsApp / push), templates, SPF/DKIM/DMARC docs and setup prompts, `List-Unsubscribe` headers, rate limits, bounce handling. The unsubscribe _endpoint_ and suppression list live in [`data.md`](./data.md). Job _timing_ lives in [`automations.md`](./automations.md). Broadcast _authorization and recipient selection_ live in [`worker.md`](./worker.md).

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `CH-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### CH-1  Mailer wired into the worker  · [v1]

The console and Resend adapters already exist as stubs in `@tableback/mailer`. This slice makes the worker use them for real sends.

**Depends on:** W-0.
**Unlocks:** W-1 (welcome email), W-4 (broadcast body), AU-1, CH-2, CH-3, CH-4.
**Done when:** `createMailer` is selected from env (`MAIL_PROVIDER`, `RESEND_API_KEY`, `MAIL_FROM`). Every marketing send goes through it. Messages include an unsubscribe URL and, for email, `List-Unsubscribe` and `List-Unsubscribe-Post` headers. The console adapter is the default and sends nothing. Tests cover the worker wiring, not only the package unit tests.

### CH-2  Deliverability and DNS  · [v1]

**Depends on:** CH-1.
**Unlocks:** nothing further in v1 (S-1 should prompt for these values).
**Done when:** Self-hosting docs (and the setup script, once S-1 exists) walk the operator through verifying a sending domain: SPF, DKIM, and DMARC, plus a checked `MAIL_FROM`. A send to an unverified domain fails clearly rather than silently. Basic bounce or complaint handling is documented; if the provider exposes it, failures are recorded on the `messages` row.

### CH-3  Templates  · [v1]

**Depends on:** CH-1.
**Unlocks:** AU-2, AU-3, AU-4, LOC-1 (later).
**Done when:** Welcome, review request, birthday, expiry reminder, and broadcast have named templates (subject + text, HTML optional) rather than ad-hoc strings at each call site. Adding a template does not require changing the send path. Every template includes the unsubscribe link.

### CH-4  Rate limits  · [v1]

Was part of T-5 / W-5.

**Depends on:** CH-1.
**Unlocks:** W-4.
**Done when:** Outbound sends are rate-limited to stay inside the configured provider's limits. A burst of broadcasts or a cron sweep cannot run away. Limits are documented for the console and Resend adapters.

---

## Later

### CH-5  SES adapter  · [later]

Default production provider is still an [open question](../agents/charter.md#8-open-questions).

**Depends on:** CH-1.
**Unlocks:** nothing.
**Done when:** An Amazon SES adapter implements the same `Mailer` interface. Switching `MAIL_PROVIDER=ses` (or equivalent) requires no call-site changes. Docs cover IAM/credentials and region, secrets only in `.dev.vars` / `wrangler secret`.

### CH-6  SMS  · [later]

Was part of L-2 / W-11. Implements the existing `TextSender` interface.

**Depends on:** CH-1, D-2.
**Unlocks:** WEB-12, AU-6, CH-7 (can proceed in either order with CH-7).
**Done when:** At least one SMS adapter ships, bring-your-own keys. Broadcasts and automations can use SMS. Without keys those messages are marked `skipped` and email still works. Local marketing-SMS rules are documented. Provider choice is an open question in the charter.

### CH-7  WhatsApp  · [later]

Was part of L-2 / W-11. Likely to matter more than SMS in Malaysia.

**Depends on:** CH-1, D-2.
**Unlocks:** WEB-12, AU-6.
**Done when:** At least one WhatsApp Business adapter ships, bring-your-own keys, with the same skip-if-unconfigured rule as CH-6. Template or session-message rules required by Meta are documented. Still no send without recorded consent.

### CH-8  Owner-push send path  · [later]

The worker-side sender used by M-5 and, if taken on, WEB-16. Customers are never pushed.

**Depends on:** A-1.
**Unlocks:** M-5, WEB-16.
**Done when:** The worker can deliver an owner push to a registered device token stored in the operator's deployment. No customer device tokens exist. Failure to have push keys does not break email.
