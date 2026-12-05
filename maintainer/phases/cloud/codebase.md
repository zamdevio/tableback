# Codebase

Keeping a single codebase usable for both self-hosted and cloud-managed deployments. Self-host stays first in docs, CI, and the default developer's path.

**Goal.** An operator can clone this repo and self-host without ever touching cloud-platform code, and the hosted path can be built from the same apps and packages without a product fork.

**Scope.** Config and adapter seams, the rule that no product feature is cloud-only, and the CI path that proves self-host still builds and verifies first. Runtime details are in [`workers.md`](./workers.md). The organization model and provisioning are in [`platform.md`](./platform.md). Billing and exit are in [`billing.md`](./billing.md).

Entry: [`../focus.md`](../focus.md). Build order: [`../roadmap.md`](../roadmap.md). Product: [`../../agents/charter.md`](../../agents/charter.md).

Prefixes are `CL-`, shared with the other docs in this folder. The whole phase is **[later]**.

**Guardrail.** The open-source self-host version is the primary product. README, landing, and docs lead with self-host. `pnpm verify` and CI must stay green for a self-host checkout that has no dispatch-namespace credentials.

---

### CL-6  Self-host stays first  · [later]

**Depends on:** CL-2, SITE-1, CL-11.
**Unlocks:** nothing.
**Done when:** The README, `apps/landing`, and published docs lead with self-host. The hosted path is documented as optional and later (or live, once it is). A feature comparison cannot name a capability that exists only on the hosted path. CI runs the self-host verify path without cloud-platform secrets.

### CL-11  Single codebase  · [later]

**Depends on:** a shippable v1 (the current monorepo is the baseline). Can proceed in parallel with CL-1.
**Unlocks:** CL-10, CL-6.
**Done when:** One repo produces both deployments. Differences are config, bindings, and a thin platform layer (dispatch, provisioning, metering), not a forked worker or a forked web app. A new product feature lands in the shared worker/web/contract path and is available to self-host. Cloud-only files, if any, cannot be imported from the self-host entrypoints.

**Single codebase — Proposal. The next agent should sharpen this.**

Recommended: keep `apps/worker`, `apps/web`, `packages/*` as the product. Add platform code in a clearly named place (for example a future authorized `apps/` or `packages/` surface listed in `architecture.md` first) for the dispatch Worker, provisioning script, and Analytics Engine writers. Behind existing seams — `@tableback/mailer`, env/bindings, `wrangler` config — select self-host (one D1 binding, console or Resend keys, no dispatcher) versus cloud (user-Worker upload, per-tenant D1, metering binding). Do not use feature flags to hide product behaviour from self-hosters. Self-host CI (`pnpm verify`, the existing workflow) stays the default required check; any cloud-platform test job is extra and cannot be the only place a product test runs.

Rationale: the charter already forbids cloud-only features and "inventing apps" without an architecture update. A hard split of the repo would bury self-host and double the work. The next agent should name the actual package or app once architecture is updated, not invent it in this slice.

---

## Open questions

Undecided; do not quietly pick one.

- The authorized surface name for dispatch / provisioning / metering code (must be added to `architecture.md` before files are created).
- Whether `apps/web` is one Pages project with org-aware API URLs, or a build per tenant.
