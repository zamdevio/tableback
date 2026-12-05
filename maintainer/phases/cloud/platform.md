# Platform

The Workers-as-a-platform layer for an optional hosted path: organizations as tenants, first-party subdomains, and how tenants are isolated from one another. This is a convenience layer, not the primary product — that remains the open-source, self-hostable copy.

**Goal.** An operator who does not want to run their own Cloudflare account can get a Tableback on `app.tableback.dev` / `<org>.tableback.dev`, isolated from other tenants, and can leave for self-host with their data.

**Scope.** The organization model, hosted entry, subdomain provisioning, tenant isolation, abuse controls, terms of service, and support burden. The runtime shape (Workers for Platforms versus a plain `wrangler deploy`) lives in [`workers.md`](./workers.md). Metering, usage pass-through, BYO mail/SMS, and export-and-exit live in [`billing.md`](./billing.md). Keeping one codebase for both paths lives in [`codebase.md`](./codebase.md). Do not add a control-plane app or package until [`../../agents/architecture.md`](../../agents/architecture.md) lists it under authorized surfaces.

Entry: [`../focus.md`](../focus.md). Build order: [`../roadmap.md`](../roadmap.md). Product: [`../../agents/charter.md`](../../agents/charter.md).

Prefixes are `CL-`, shared with the other docs in this folder. The whole phase is **[later]**.

**Guardrail.** The open-source self-host version is the primary product. README, landing, and docs lead with self-host. No feature is held back for the hosted path only. A self-host install stays one deployment with a default organization; this folder must not force a shared multi-tenant database into v1.

---

### CL-1  Organization as tenant  · [later]

Self-host stays one deployment with a default organization. An organization can have several branches, outlets, or services under it (the existing `business_id` and locations work should grow into this, not be replaced). This slice must not force a shared multi-tenant database into v1, or into a self-host install.

**Depends on:** a shippable v1 (the single-deployment model is stable). Can proceed in parallel with W-6 (locations stay branches under an organization) and with [`codebase.md`](./codebase.md) CL-11.
**Unlocks:** CL-2, CL-3.
**Done when:** The data model names an organization as the tenant root, with branches, outlets, or services under it. A self-host install still runs as one deployment with a single default organization. A single-shop v1 database upgrades additively. Nothing in this slice requires a shared store of many operators' data.

### CL-2  Hosted entry  · [later]

Zero-setup path for people who do not want to self-host.

**Depends on:** CL-1, A-1 (the same owner sign-in as self-host), CL-10 (the request has to land on the cloud runtime). SITE-1 is useful so `app.tableback.dev` sits next to the project site, but is not a hard blocker if DNS is documented here.
**Unlocks:** CL-3, CL-5, CL-6, CL-8, CL-9.
**Done when:** `app.tableback.dev` is a working hosted entry: someone can start a Tableback without cloning the repo or creating their own Cloudflare account. It is clearly offered as an alternative to self-host, not as the only way to run the product. No customer-facing features exist here that a self-hoster lacks.

### CL-3  Tenant provisioning  · [later]

Each tenant gets its own subdomain on the Workers platform (for example `<org>.tableback.dev`) through a provisioning script, plus the isolation resources that tenant needs.

**Depends on:** CL-1, CL-2, CL-10.
**Unlocks:** CL-4, CL-7.
**Done when:** A documented provisioning script (or equivalent) creates the tenant's subdomain and the Cloudflare resources the chosen isolation shape needs. The owner reaches their org on `<org>.tableback.dev`. Failure mid-provision does not leave an undocumented half-tenant. The chosen isolation shape, and why, is written down (starting from the proposal below).

**Tenant isolation — Proposal. The next agent should sharpen this.**

Recommended: one Workers for Platforms **production** dispatch namespace (plus a separate `staging` namespace if needed — not a namespace per customer). A dynamic dispatch Worker on a wildcard route (`*/*` on the `tableback.dev` zone) routes `app.tableback.dev` and `<org>.tableback.dev` by hostname. Each tenant is a **user Worker** in that namespace, running the same Tableback worker code, with its **own D1** bound to that user Worker. First-party subdomains use a wildcard DNS record on our zone; vanity domains (a restaurant's own hostname) are optional later, via Cloudflare for SaaS custom hostnames, and are not required for v1 of this path. A single shared D1 with a `tenant_id` column is not the default: it is a poor fit for export-and-leave, and one tenant's writes can stall others because a D1 database is single-threaded. A full independent `wrangler deploy` per tenant is a fallback, not the first choice: it is closest to self-host but hits per-account script limits and does not get dispatch-namespace scale. Static `wrangler.jsonc` bindings also cap out at about 5,000 per script, which is why per-user-Worker bindings matter.

Rationale: Cloudflare documents unlimited user Workers in a dispatch namespace, isolation by default (untrusted mode, no shared cache), hostname routing through one dispatch Worker, and D1 as a scale-out store of many smaller per-tenant databases (Workers Paid: up to 1,000,000 databases, first 100,000 included). Tableback tenants do not upload arbitrary code; we still use the platform for isolation, per-worker bindings, and custom limits. The next agent should confirm current plan requirements and limits before locking this in.

Sources:

- [How Workers for Platforms works](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/how-workers-for-platforms-works/)
- [Dynamic dispatch Worker](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/dynamic-dispatch/)
- [Hostname routing](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/hostname-routing/)
- [Cloudflare for SaaS](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/)
- [Configuring Cloudflare for SaaS](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/getting-started/)
- [Workers as your fallback origin](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/advanced-settings/worker-as-origin/)
- [Custom hostnames](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/domain-support/)
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [D1 FAQs](https://developers.cloudflare.com/d1/reference/faq/)
- [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)

### CL-7  Abuse prevention  · [later]

**Depends on:** CL-3, CL-10.
**Unlocks:** nothing.
**Done when:** Signup and other public forms on the hosted path are protected, per-tenant request and resource limits are enforced, and outbound `fetch()` from a tenant Worker can be observed or restricted. A noisy or abusive tenant cannot silently exhaust the shared Cloudflare account. The same product behaviour remains available on self-host (limits may be local or absent there; no feature is hosted-only).

**Abuse prevention — Proposal. The next agent should sharpen this.**

Recommended: enforce limits in the **dispatch Worker** before user code runs, and set **custom limits** (`cpuMs`, `subRequests`) per invocation when calling `env.DISPATCHER.get()`. Use a Workers **Rate Limiting** binding keyed by **organization id** (not by IP) for signup, redeem, and broadcast-style routes; treat the API as approximate and per-location, and use a Durable Object only if a strict global cap is required. Put **Turnstile** on hosted signup (and other public POST forms), and always validate tokens with the Siteverify API. Add an **outbound Worker** if user Workers can call `fetch()`, remembering it does not intercept binding traffic (D1, KV, service bindings) — control those by which bindings are attached at upload. Pair Turnstile with rate limits so direct POSTs that skip the widget are still capped.

Rationale: Cloudflare's own platform docs put authentication, rate limiting, and per-customer CPU/subrequest limits on the dispatch Worker, and they document outbound Workers and Turnstile-plus-rate-limiting as the usual abuse stack. Custom limits also cap denial-of-wallet risk on a usage-priced account (see [`billing.md`](./billing.md) and Workers for Platforms pricing).

Sources:

- [How Workers for Platforms works](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/how-workers-for-platforms-works/)
- [Custom limits](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/custom-limits/)
- [Outbound Workers](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/outbound-workers/)
- [Rate Limiting binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- [Turnstile server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Turnstile with Workers](https://developers.cloudflare.com/workers/examples/turnstile-html-rewriter/)
- [Turnstile and rate limiting](https://developers.cloudflare.com/use-cases/solutions/stop-malicious-bots/)
- [Workers for Platforms pricing](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/reference/pricing/)

### CL-8  Terms of service  · [later]

**Depends on:** CL-2.
**Unlocks:** nothing.
**Done when:** A public terms page (and a linked privacy addendum for the hosted path) is reachable from `app.tableback.dev`. It covers acceptable use, who holds the data, how to export and leave, and how to delete a tenant. It does not contradict the AGPL-3.0 licence of the software, and it does not lock a tenant in.

**Terms of service — Proposal. The next agent should sharpen this.**

Recommended: treat the restaurant as the data controller and the hosted path as a processor while the tenant is hosted; say that plainly and keep [`../../../docs/privacy.md`](../../../docs/privacy.md) as the self-host checklist. Spell out acceptable use (no spam, no review gating, consent still required), resource-abuse rules that match CL-7, a documented export-and-exit (CL-4 / D-4), and deletion on leave. The public repo already satisfies the AGPL "offer the source" duty for an unmodified hosted copy; say what happens if the hosted build is modified. Have a human review the text before anything goes live — this slice is not legal advice.

Rationale: the charter already makes consent, data ownership, and "no lock-in" product rules. The hosted path is the first time this project would hold another operator's customer data, so the terms have to exist before CL-2 is offered to the public.

### CL-9  Support burden  · [later]

**Depends on:** CL-2.
**Unlocks:** nothing.
**Done when:** The hosted path has a written support policy: what is offered, where to ask (for example GitHub Issues), what is out of scope, and expected response posture. Self-host support stays docs-and-issues and is not reduced to make room for cloud tenants.

**Support burden — Proposal. The next agent should sharpen this.**

Recommended: keep this a hobby convenience layer, not an SLA-backed helpdesk. Publish a short policy (best-effort, issue tracker, no guaranteed uptime number unless one is later decided). Prefer docs, status notes, and the export-and-exit path over one-to-one operations work. Abuse and ToS reports need a mailbox or issue template so they are not informal. Do not staff a cloud-only support channel that self-hosters cannot use for product bugs.

Rationale: the charter calls this a hobby project, not a money-making SaaS. An unbounded support queue would bury self-host and burn out a solo maintainer. The next agent should sharpen the actual channel and any uptime wording.

---

## Open questions

Undecided; do not quietly pick one. Broader product questions stay in the [charter](../../agents/charter.md#8-open-questions).

- Isolation: lock in dispatch-namespace + per-tenant D1, or a documented fallback (CL-3).
- Whether `app.tableback.dev` is only the sign-up and account surface, with day-to-day use only on `<org>.tableback.dev`.
- Whether vanity domains (Cloudflare for SaaS custom hostnames) are offered at all.
- Who reviews and publishes the hosted terms (CL-8).
