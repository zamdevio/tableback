# Setup

How an operator gets a copy running, and how they keep it running. This is the "setup is the product" invariant in [`../agents/charter.md`](../agents/charter.md).

**Goal.** A stranger with a Cloudflare account can go from clone to a healthy, consented deployment in minutes, and later upgrade, back up, and rotate secrets without guesswork.

**Scope.** `pnpm setup`, the Deploy to Cloudflare button, a post-deploy smoke, upgrade and migration runbooks, D1 backup and restore, secrets rotation. Product features live in the other phases. Public project docs at tableback.dev live in [`site.md`](./site.md). The optional hosted path is [`cloud/`](./cloud/), not this phase. Deliverability DNS steps are authored with [`channels.md`](./channels.md) CH-2.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md).

Prefixes are `S-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### S-1  Setup script  · [v1]

Was the first half of T-9 / the old S-1. Manual steps already live in [`docs/self-hosting.md`](../../docs/self-hosting.md); this slice replaces the wrangler-hand-edit part.

**Depends on:** foundation (the monorepo deploys today with manual steps). Can proceed in parallel with product slices. A v1 release should not be called done without S-1, S-2, and S-3.
**Unlocks:** S-2, S-4, S-6.
**Done when:** `pnpm setup` creates the D1 database, applies migrations, writes the wrangler config, and prompts for secrets (owner auth, mail). It points at CH-2 for SPF/DKIM/DMARC. No secrets are written into tracked files.

### S-2  Deploy to Cloudflare button  · [v1]

Was the second half of T-9 / the old S-1.

**Depends on:** S-1 (the button should land on a repo that already has a setup path; it may be documented in the README in the same change).
**Unlocks:** S-3.
**Done when:** The README has a working "Deploy to Cloudflare" button that produces a Worker and a Pages project against this repo. Required accounts, permissions, and follow-up (`pnpm setup` or the equivalent dashboard steps) are documented next to the button.

### S-3  Post-deploy smoke  · [v1]

**Depends on:** S-2, O-2.
**Unlocks:** nothing further in v1.
**Done when:** After a setup-and-deploy, a documented command or script hits the deep health endpoint, confirms `/health` (or `/health/ready`) is green, and tells the operator the public `/r/:shop` URL they still need to configure. A fresh clone reaches this point in under 10 minutes. No secrets printed.

---

## Later

### S-4  Upgrade and migrations  · [later]

Was part of the old S-2 / L-5.

**Depends on:** S-1.
**Unlocks:** nothing (SITE-3 can link here).
**Done when:** Docs (and, if useful, a `pnpm upgrade` or documented sequence) cover pull, install, D1 migrate, and redeploy. A migration that needs a backup first says so. An operator can follow the steps without reading the source.

### S-5  Backup and restore  · [later]

Was part of the old S-2 / L-5.

**Depends on:** S-1.
**Unlocks:** nothing.
**Done when:** Docs cover backing up and restoring D1 (and where operator secrets live). They point at the in-app export from D-4 when that exists. A restore is tested at least once in a documented dry run.

### S-6  Secrets rotation  · [later]

**Depends on:** S-1, A-1.
**Unlocks:** nothing.
**Done when:** Docs (and, if needed, a script) cover rotating `OWNER`/`RESEND`/session secrets and the break-glass token, including how in-flight sessions behave afterwards, without committing the new values.
