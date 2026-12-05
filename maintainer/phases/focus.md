# Focus

Agent entry point for work. Start here, then open only the phase doc you are in.

**Product (end state, [v1] / [later] / [maybe]):** [`../agents/charter.md`](../agents/charter.md).
**Topology:** [`../agents/architecture.md`](../agents/architecture.md).
**Build order and old-ID map:** [`roadmap.md`](./roadmap.md).
**Landed work:** [`../shipped/README.md`](../shipped/README.md).

Max 3 active slots. Do not start a fourth slice without closing or pausing one.

## Now

| Slot | Slice                          | Notes                                                                                                                    |
| ---- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| 1    | CH-1 Wire the mailer           | First slice. Wires `@tableback/mailer` into the worker so W-1 can send welcome mail. See [`channels.md`](./channels.md). |
| 2    | W-1 Signup, offers and welcome | After CH-1. Issues the welcome code and records a signup visit. Unlocks WEB-1. See [`worker.md`](./worker.md).           |
| 3    | (empty)                        |                                                                                                                          |

## Next

WEB-1 (QR signup form) once CH-1 and W-1 are done. After that, W-2 + D-1 (customer list and unsubscribe) so broadcasts and automations have a suppression path. See the [critical path](./roadmap.md).

## Phases

Every phase, with a short state line. Slice lists and "Done when" live in the linked doc.

| Phase                                      | Prefix  | State                                                                                                                                                                                                |
| ------------------------------------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`worker.md`](./worker.md)                 | `W-`    | API core: shop, signup, offers, customers, redeem, broadcast, stats, later locations and review insight. Scaffold (W-0) is in the tree. W-1 waits on CH-1.                                           |
| [`web.md`](./web.md)                       | `WEB-`  | Public QR landing and the owner PWA. Shell (WEB-0) is in the tree. WEB-1 waits on W-1.                                                                                                               |
| [`auth.md`](./auth.md)                     | `A-`    | Owner identity. v1 is email OTP and sessions (A-1), after W-1. Later: staff/roles, passkeys. Placeholder bearer token is fail-closed today.                                                          |
| [`channels.md`](./channels.md)             | `CH-`   | How messages go out. Console and Resend adapters exist as package stubs; CH-1 wires them into the worker (a dependency of W-1). **CH-1 is the active slice.** Later: SES, SMS, WhatsApp, owner push. |
| [`automations.md`](./automations.md)       | `AU-`   | Review ask, birthday, expiry. Cron stub exists; jobs wait on CH-1 and D-2. Welcome mail is triggered by signup (W-1), not by this scheduler.                                                         |
| [`loyalty.md`](./loyalty.md)               | `LR-`   | Points ledger and basic referrals in v1, after redeem (W-3). Tiers and deeper referrals later, only as named slices.                                                                                 |
| [`data.md`](./data.md)                     | `D-`    | Consent, one-click unsubscribe, deletion in v1; export later; retention maybe. Unsubscribe routes are still stubs (D-1).                                                                             |
| [`setup.md`](./setup.md)                   | `S-`    | `pnpm setup`, Deploy button, post-deploy smoke — required before v1 is shippable, can run in parallel. Later: upgrade, backup, secrets rotation. Manual self-host steps already exist.               |
| [`version.md`](./version.md)               | `V-`    | Lockstep product versioning, changelog, and GitHub releases. All workspaces are private at `0.0.0`; no bump script or tags yet. Required before the first public release.                            |
| [`mobile.md`](./mobile.md)                 | `M-`    | Owner app for Android and iOS. Whole phase is later. Not authorized until M-0 updates architecture.md.                                                                                               |
| [`observability.md`](./observability.md)   | `O-`    | Structured logs and a deep health check in v1. Later: error hook, delivery metrics, owner-action audit log. No PII in logs.                                                                          |
| [`i18n.md`](./i18n.md)                     | `LOC-`  | Later. English first; a path to add locales (likely Malay) for messages, web UI, and mobile UI, without forking routes.                                                                              |
| [`site.md`](./site.md)                     | `SITE-` | Project presence at tableback.dev (not an operator's shop). `apps/landing` is in the tree. SITE-1 is done when tableback.dev serves the short landing; a docs site and changelog later.              |
| [`cloud/platform.md`](./cloud/platform.md) | `CL-`   | Workers-as-a-platform: orgs, subdomains, isolation, abuse, terms, and support. Whole folder is later. Self-host stays the primary product.                                                           |
| [`cloud/workers.md`](./cloud/workers.md)   | `CL-`   | Cloud runtime (Workers for Platforms / dispatch) versus a plain `wrangler deploy`, and how one codebase serves both. Later.                                                                          |
| [`cloud/billing.md`](./cloud/billing.md)   | `CL-`   | Metering, usage pass-through of Cloudflare resources, BYO mail/SMS, and export-and-exit to self-host. Later.                                                                                         |
| [`cloud/codebase.md`](./cloud/codebase.md) | `CL-`   | Single codebase for self-host and cloud-managed deploys; no cloud-only features; self-host CI stays first. Later.                                                                                    |
