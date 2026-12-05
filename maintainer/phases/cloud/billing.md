# Billing

Metering and usage analytics for the optional hosted path, paying for Cloudflare resources used, and keeping mail and SMS as bring-your-own services. Export and leave for self-host is part of this file because the bill must not become a lock-in.

**Goal.** A hosted tenant can see the Cloudflare resources they are using, pay for those (pass-through or a documented usage-based equivalent), keep their own mail and SMS keys, and export onto their own account running the same software.

**Scope.** Usage tracking, the bill, BYO mail/SMS on the hosted path, and the exit path (data export and migration to self-host). Isolation and provisioning are in [`platform.md`](./platform.md). The runtime is in [`workers.md`](./workers.md). "No cloud-only features" is in [`codebase.md`](./codebase.md). Portable export format itself stays [`../data.md`](../data.md) D-4; this phase consumes it.

Entry: [`../focus.md`](../focus.md). Build order: [`../roadmap.md`](../roadmap.md). Product: [`../../agents/charter.md`](../../agents/charter.md).

Prefixes are `CL-`, shared with the other docs in this folder. The whole phase is **[later]**.

**Guardrail.** Billing is pass-through or usage-based on Cloudflare resources, not a subscription that replaces the self-host licence. Mail and SMS are never a hosted-only bundle.

---

### CL-4  Usage and exit  · [later]

Tenants pay for the Cloudflare resources they use (pass-through or usage-based). There is no lock-in: they can export and leave for self-host.

**Depends on:** CL-3, D-4.
**Unlocks:** nothing.
**Done when:** Usage of Cloudflare resources is visible to the tenant and billed as pass-through or a documented usage-based equivalent, not a subscription that replaces the self-host licence. An operator can export (D-4) and follow a documented path onto their own Cloudflare account running the same software. Leaving does not strand their customers or consent records.

**Metering — Proposal. The next agent should sharpen this.**

Recommended: write per-request (or per-billable event) points to **Workers Analytics Engine**, with the **organization id as the dataset index** so a busy tenant is sampled on its own and does not wipe out smaller ones. Query the **Analytics Engine SQL API** (`sum(_sample_interval)`, and `sum(_sample_interval * doubleN)` for numeric measures), **one query per tenant** when producing a bill. Show the tenant a usage breakdown (requests, and other doubles we choose to record such as D1-ish or CPU estimates we actually have). Do **not** use the GraphQL Analytics API as the bill: Cloudflare states those datasets are not a measure of billable usage (they include traffic such as DDoS that billing excludes). Reconcile our meters against the Cloudflare invoice for the account (Workers for Platforms requests/CPU/scripts, D1 storage and queries, and related products). The Workers for Platforms Paid plan is a monthly platform fee plus overages; how that base fee is shared or absorbed is an open question, not something to hide in the product.

Rationale: Cloudflare's own "usage-based billing for your SaaS product" recipe is Analytics Engine with a customer id index and per-customer SQL at the end of the period. That matches "pay for what you use" better than a flat Tableback subscription.

Sources:

- [Workers Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/)
- [Usage-based billing recipe](https://developers.cloudflare.com/analytics/analytics-engine/recipes/usage-based-billing-for-your-saas-product/)
- [Analytics Engine SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/)
- [Observe customer usage and billing](https://developers.cloudflare.com/use-cases/saas/usage-analytics/)
- [GraphQL Analytics API](https://developers.cloudflare.com/analytics/graphql-api/) (not for billable usage)
- [Workers for Platforms pricing](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/reference/pricing/)
- [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)

**Data export and migration to self-host — Proposal. The next agent should sharpen this.**

Recommended: reuse D-4 as the portable export (customers, consent, codes, visits, messages, and related rows for that organization). Add a documented migration onto a fresh self-host: create the operator's Cloudflare account, run the ordinary setup path ([`../setup.md`](../setup.md)), import the export into their D1, point `apps/web` at their Worker, and decommission the hosted subdomain only after the operator confirms. Because CL-3 proposes a **D1 per tenant**, the export can be a database-level backup plus a checked import, which is simpler than filtering a shared `tenant_id` store. Time Travel on that D1 (30 days on Workers Paid) is a recovery aid, not the exit format. Consent records and unsubscribe tokens must survive the move.

Rationale: export-and-leave is a charter rule for this path. Per-tenant D1 is what makes a clean migration realistic. The next agent should specify the exact file format and a dry-run test.

Sources:

- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) (size, Time Travel)
- [`../data.md`](../data.md) D-4 and [`../setup.md`](../setup.md)

### CL-5  Bring-your-own mail and SMS  · [later]

Mailer and SMS stay external services the operator brings (Resend, SES, SMS providers), including on the hosted path, unless Cloudflare later ships a native channel that can be used under the same adapter interface.

**Depends on:** CL-2, CH-1.
**Unlocks:** nothing (CH-5, CH-6, and CH-7 stay the adapters; this slice does not replace them).
**Done when:** A hosted tenant sends mail (and SMS, when those adapters exist) with their own keys, through the same `@tableback/mailer` interfaces as self-host. Tableback does not bundle a mail or SMS plan as a cloud-only service. If a native Cloudflare channel appears later, it lands as another adapter, not as a hosted-only feature.

---

## Open questions

Undecided; do not quietly pick one.

- How Cloudflare usage is metered in practice (which doubles and blobs we record) and whether any thin service fee exists on top of pass-through (CL-4).
- How the Workers for Platforms monthly plan fee is treated (absorbed, split, or charged once the path exists).
- Invoice currency, who the merchant of record is, and what happens if a tenant stops paying (grace, export window, then deletion) — needs a human decision, not a quiet default.
