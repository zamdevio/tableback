# Site

The _project_ presence at [tableback.dev](https://tableback.dev): marketing, operator docs, and a changelog. This is not an operator's own shop (that is [`web.md`](./web.md) on their Pages project).

**Goal.** Someone who finds the domain or the repo understands what Tableback is, how to self-host it, and how it is licensed, without cloning first.

**Scope.** A public site, the published docs, a changelog. `docs/` in the repo remains the source; this phase is how they are published. The site lives in `apps/landing`, listed under authorized surfaces in [`../agents/architecture.md`](../agents/architecture.md). It is a static Vite site (HTML + CSS, no React) with no worker or API dependency. The optional hosted product path is [`cloud/`](./cloud/), not this phase.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `SITE-`.

---

## v1

### SITE-1  Landing  · [v1]  · done

**Status:** done (2026-12-05). Live at [tableback.dev](https://tableback.dev).
**Depends on:** nothing (can proceed in parallel). The surface is `apps/landing`, listed under authorized surfaces in `architecture.md`.
**Unlocks:** SITE-2.
**Done when:** `tableback.dev` serves a short landing: what it is, that it is self-hosted and AGPL-3.0, a link to the GitHub repo, and a link to the self-hosting guide. The project site holds no customer data. A hosted-product sign-up, if it exists later, lives on the cloud path (`app.tableback.dev`; see [`cloud/`](./cloud/)), not on this landing. HTTPS only.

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
