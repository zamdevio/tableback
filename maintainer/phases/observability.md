# Observability

Logs, health, and later audit and delivery metrics. A self-hosted tool the owner can "count on" has to be diagnosable without reading the source or leaking customer data into logs.

**Goal.** An operator (and an agent) can tell whether a deployment is healthy, trace a failed request, and — later — see what staff did and whether mail is actually landing.

**Scope.** Structured request logs, deeper health, optional error reporting, delivery metrics, an owner-action audit trail. No third-party analytics of customer content. Secrets and raw PII never go in logs.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `O-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### O-1  Structured logs  · [v1]

**Depends on:** W-0.
**Unlocks:** O-3 (later).
**Done when:** Every request log line has a correlation id, method, path, status, and duration. Auth tokens, mail provider keys, unsubscribe tokens, and message bodies are never logged. Tests (or a documented fixture) prove a token in a header does not appear in the log output.

### O-2  Deep health  · [v1]

**Depends on:** W-0, CH-1.
**Unlocks:** S-3 (the post-deploy smoke can call it).
**Done when:** `/health` (or a sibling such as `/health/ready`) confirms the Worker is up and can reach D1, and reports whether a mail adapter is configured — without exposing secrets. A down D1 is a non-200. S-3 uses this as its check.

---

## Later

### O-3  Error reporting hook  · [later]

**Depends on:** O-1.
**Unlocks:** nothing.
**Done when:** An optional, bring-your-own error reporter (for example a webhook or a Sentry DSN in secrets) can receive unhandled exceptions. With no hook configured, the app still logs and returns the shared error shape. No customer message bodies in the payload.

### O-4  Delivery metrics  · [later]

**Depends on:** CH-1, W-5.
**Unlocks:** nothing (the owner stats page may show a summary).
**Done when:** The operator can see counts of messages queued, sent, failed, and skipped, plus (if the provider exposes them) bounces, for a time window, scoped by `business_id`.

### O-5  Audit log  · [later]

Useful for PDPA-style accountability: who redeemed, who deleted, who exported, who broadcast.

**Depends on:** A-1.
**Unlocks:** nothing (a later web view may read it).
**Done when:** Owner actions (sign-in, redeem, delete, export, broadcast, role changes) append an audit row with actor, action, target, and time. The audit log itself cannot be silently wiped by staff. No secrets in the row.
