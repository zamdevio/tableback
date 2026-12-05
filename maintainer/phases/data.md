# Data

Consent, unsubscribe, deletion, export, and retention. The engineering side of [`../../docs/privacy.md`](../../docs/privacy.md). The operator is the data controller; this phase is what the software must do for them.

**Goal.** Opt-in is recorded, opt-out is one click, sends honour both, and an owner can delete or (later) export a customer's data without grepping D1.

**Scope.** Consent fields, unsubscribe tokens and the `/u/:token` routes, suppression at send time, owner-initiated delete, later portable export, maybe retention. The customer _directory_ list endpoint stays in [`worker.md`](./worker.md) W-2. Message _headers_ for one-click unsubscribe stay in [`channels.md`](./channels.md) CH-1.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `D-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### D-1  Unsubscribe  · [v1]

Was part of T-2 / W-2.

**Depends on:** W-1 (customers have `unsubscribe_token`).
**Unlocks:** D-2, WEB-2 (the confirmation page).
**Done when:** `GET /u/:token` and the one-click `POST` set `unsubscribed_at` with no login, and work without JavaScript (RFC 8058 `List-Unsubscribe-Post`). A used or unknown token fails clearly. The confirmation page may live in [`web.md`](./web.md); the state change is this slice.

### D-2  Send-time suppression  · [v1]

Was part of T-2 / W-2 ("tests prove unsubscribed customers are never selected for sends").

**Depends on:** D-1, CH-1.
**Unlocks:** W-4, AU-1, CH-6, CH-7.
**Done when:** Every marketing send path (welcome is already opt-in-only at signup, plus broadcast and automations) skips customers with `unsubscribed_at` set or `marketing_consent` false. Tests cover each path. A skipped send is recorded as `skipped`, not `sent`.

### D-3  Deletion  · [v1]

Was part of T-2 / W-2.

**Depends on:** W-2.
**Unlocks:** WEB-2 (the delete action).
**Done when:** An authenticated owner can delete a customer and their messages (and related codes, visits, ledger rows) in one action, scoped to their `business_id`. The unsubscribe token stops working. Tests prove a second delete is a clean not-found, not an error leak.

---

## Later

### D-4  Data export  · [later]

Was W-12 / part of L-5.

**Depends on:** W-2, A-1.
**Unlocks:** WEB-13.
**Done when:** An authenticated owner can export their customers and consent records (and related codes, visits, and messages) in a portable format, scoped to their `business_id`.

### D-5  Retention  · [maybe]

**Depends on:** D-3.
**Unlocks:** nothing.
**Done when:** If this is taken on, an operator can set a retention period and expired personal data is deleted or anonymised on a schedule, with an audit of what was removed. Not a v1 requirement; do not invent a policy in code without the owner deciding the period.
