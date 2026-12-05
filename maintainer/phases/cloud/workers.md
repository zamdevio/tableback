# Workers

The difference between a bare self-hosted Worker and the cloud platform runtime, and how one codebase is deployed on both. Product features live in the worker, web, and other phase docs; this file is only the runtime shape.

**Goal.** The same Tableback worker can be deployed by an operator with a plain `wrangler deploy`, or published by us into a Workers for Platforms dispatch namespace, without forking the product.

**Scope.** Dispatch namespaces, the dynamic dispatch Worker, user Workers, optional outbound Workers, and how that contrasts with a self-host `wrangler deploy` of `apps/worker`. Isolation and provisioning details are in [`platform.md`](./platform.md). Metering is in [`billing.md`](./billing.md). Config and adapter seams are in [`codebase.md`](./codebase.md).

Entry: [`../focus.md`](../focus.md). Build order: [`../roadmap.md`](../roadmap.md). Product: [`../../agents/charter.md`](../../agents/charter.md).

Prefixes are `CL-`, shared with the other docs in this folder. The whole phase is **[later]**.

**Guardrail.** The dispatch layer is platform machinery, not a place to hide product features. A self-hoster never needs it. Anything a hosted tenant can do in the product, a self-hoster can do too.

---

### CL-10  Cloud runtime  · [later]

**Depends on:** CL-11 (the codebase has a seam for "deploy as self-host" versus "upload as a user Worker").
**Unlocks:** CL-2, CL-3, CL-7.
**Done when:** A documented cloud runtime exists: a dispatch Worker routes by hostname to a user Worker running the Tableback worker from this repo. A self-host install still uses a plain `wrangler deploy` of `apps/worker` (and Pages for `apps/web`) and does not depend on a dispatch namespace. The two paths are described side by side, including what is platform-only (dispatch, outbound Worker, per-invocation custom limits) and what is product code.

**Cloud runtime — Proposal. The next agent should sharpen this.**

Recommended: treat **self-host** as today's path — one account, `wrangler deploy`, one Worker, one D1, Pages for `apps/web`, free-tier-first. Treat **cloud** as Workers for Platforms: one **dynamic dispatch Worker** is the entry for `app.tableback.dev` and `*.tableback.dev`; it looks up the org, applies platform checks (auth context, rate limits, custom CPU/subrequest limits), and calls `env.DISPATCHER.get(orgId, { props }, { limits })`. Each tenant's **user Worker** is the same `apps/worker` build, uploaded into a single production **dispatch namespace**, with that tenant's D1 (and only that tenant's bindings) attached. An **outbound Worker** is optional and sits on user-Worker `fetch()` only. Cloudflare bills Workers for Platforms as one request across dispatch → user → outbound, and charges CPU across that chain; it is a Paid plan (not the Workers free tier). Keep platform code (dispatch, outbound, provisioning) out of the self-host startup path.

Rationale: this is the architecture Cloudflare documents for hostname-based multi-tenant Workers at scale, and it lets us bind a D1 per tenant without putting thousands of databases in one `wrangler.jsonc`. Tableback does not let tenants upload their own scripts; we still get isolation, limits, and binding-per-worker. The next agent should re-read current pricing and plan requirements before committing to WfP versus a smaller number of ordinary Worker deploys.

Sources:

- [How Workers for Platforms works](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/how-workers-for-platforms-works/)
- [Get started](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/get-started/)
- [Dynamic dispatch Worker](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/dynamic-dispatch/)
- [Outbound Workers](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/outbound-workers/)
- [Custom limits](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/custom-limits/)
- [Hostname routing](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/configuration/hostname-routing/)
- [Workers for Platforms pricing](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/reference/pricing/)

---

## Open questions

Undecided; do not quietly pick one.

- Whether each tenant gets its own user-Worker script, or a smaller pool of scripts with per-invocation `props` and a D1 looked up dynamically.
- How Pages (`apps/web`) is served per tenant (a shared Pages project that talks to the org's Worker, versus a deploy per tenant).
- How cron / scheduled automations run for many user Workers without a noisy-neighbour sweep.
