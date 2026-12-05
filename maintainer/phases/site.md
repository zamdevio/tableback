# Site

The _project_ presence at [tableback.dev](https://tableback.dev): marketing, operator docs, and a changelog. This is not an operator's own shop (that is [`web.md`](./web.md) on their Pages project).

**Goal.** Someone who finds the domain or the repo understands what Tableback is, how to self-host it, and how it is licensed, without cloning first.

**Scope.** A public site, the published docs, a changelog. `docs/` in the repo remains the source; this phase is how they are published. Do not scaffold a new app until SITE-1 updates [`../agents/architecture.md`](../agents/architecture.md) (same rule as `apps/mobile`).

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `SITE-`.

---

## v1

### SITE-1  Landing  · [v1]

**Depends on:** nothing (can proceed in parallel). Requires `apps/site` (or an agreed equivalent) to be added to authorized surfaces in `architecture.md` before files are created, unless the landing is a documented static output of an existing authorized surface.
**Unlocks:** SITE-2.
**Done when:** `tableback.dev` serves a short landing: what it is, that it is self-hosted and AGPL-3.0, a link to the GitHub repo, and a link to the self-hosting guide. No customer data, no sign-up for a hosted SaaS. HTTPS only.

---

## Later

### SITE-2  Docs site  · [later]

**Depends on:** SITE-1.
**Unlocks:** SITE-3.
**Done when:** Self-hosting, privacy, upgrade, backup, and a short architecture page are published from repo `docs/` (and phase-appropriate operator material), browsable at a stable URL under `tableback.dev`. A docs change in the repo is what the site shows after deploy.

### SITE-3  Changelog  · [later]

**Depends on:** SITE-2.
**Unlocks:** nothing.
**Done when:** Each release has a public changelog entry (what changed, what an operator must do to upgrade) at a stable URL.
