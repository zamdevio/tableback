# Automations

Time-based follow-ups: the scheduler and the jobs that use it. Sends go through [`channels.md`](./channels.md). Recipient rules and suppression go through [`data.md`](./data.md).

**Goal.** Review requests, birthday rewards, and expiry reminders go out on time, exactly once, and never to someone who opted out.

**Scope.** Cron sweep, Durable Object alarms for precise one-offs, the three v1 jobs, later operator-configurable timings, and later the same jobs on SMS/WhatsApp. The welcome send is triggered by signup ([`worker.md`](./worker.md) W-1), not by this scheduler.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `AU-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### AU-1  Scheduler  · [v1]

Platform for the jobs. The cron stub already exists in `apps/worker` (`src/scheduled.ts`, `triggers.crons`).

**Depends on:** W-0, CH-1, D-2.
**Unlocks:** AU-2, AU-3, AU-4, AU-5 (later).
**Done when:** A cron sweep runs registered jobs. Time-sensitive one-offs (for example a review request a few hours after a visit) can be scheduled with a Durable Object alarm. Every enqueue uses `messages.dedupe_key`. A test that runs a sweep twice proves no double send. Jobs that are not yet implemented report `processed: 0` rather than failing the sweep.

### AU-2  Review request  · [v1]

Was part of T-7 / W-7. No review gating.

**Depends on:** AU-1, W-1, CH-3.
**Unlocks:** W-7 (private feedback later, needs this ask to exist).
**Done when:** After a visit, every customer is sent a "How was it?" plus a Google review link, at a default delay. The link is never hidden or conditioned on the rating. Unsubscribed and non-consenting customers are skipped (D-2). Idempotent under a repeated sweep.

### AU-3  Birthday reward  · [v1]

Was part of T-7 / W-7.

**Depends on:** AU-1, W-1, CH-3.
**Unlocks:** nothing further in v1.
**Done when:** A customer with a birthday on file is issued and emailed a birthday reward about 7 days before, in the business timezone. One send per customer per year, proven by dedupe. Customers without a birthday are skipped, not errored.

### AU-4  Expiry reminder  · [v1]

Was part of T-7 / W-7.

**Depends on:** AU-1, W-1, CH-3.
**Unlocks:** nothing further in v1.
**Done when:** Before an unredeemed code lapses, the customer gets a reminder ("we still owe you a free appetizer"). Already-redeemed, void, and already-reminded codes are skipped. `expiry_reminder_sent_at` (or equivalent) is recorded.

---

## Later

### AU-5  Automation settings  · [later]

Was W-13.

**Depends on:** AU-2, AU-3, AU-4.
**Unlocks:** WEB-14.
**Done when:** The operator can configure, per business, review delay, birthday lead days, expiry-reminder lead, and offer wording, with safe defaults that match v1 behaviour when unset.

### AU-6  Jobs on SMS and WhatsApp  · [later]

**Depends on:** AU-2, AU-3, AU-4, and CH-6 or CH-7 (whichever channel is configured).
**Unlocks:** nothing.
**Done when:** The same three jobs can send on a configured text channel, still suppressed by D-2, still idempotent. Email remains the fallback when the text channel has no keys.
