<div align="center">
  <img src="./apps/landing/public/icon.svg" width="72" height="72" alt="tableback" />

  <h1>tableback</h1>

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](./LICENSE)
[![CI](https://github.com/zamdevio/tableback/actions/workflows/ci.yml/badge.svg)](https://github.com/zamdevio/tableback/actions/workflows/ci.yml)
[![Node.js >= 22](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-package%20manager-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)

  <p><strong>Sign up · reward · redeem · remind · broadcast</strong></p>
  <p>
    Turn walk-in customers into regulars. A free, self-hostable
    customer-retention tool for restaurants and cafes, running on the
    Cloudflare free tier.
  </p>
  <p>
    <a href="https://tableback.dev">Website</a> ·
    <a href="https://github.com/zamdevio/tableback">GitHub</a> ·
    <a href="#quick-start">Quick start</a> ·
    <a href="./docs/self-hosting.md">Self-hosting</a> ·
    <a href="./CONTRIBUTING.md">Contributing</a>
  </p>
</div>

---

> 🚧 **Under active development.** Tableback isn't ready for production use yet. Follow progress in [`maintainer/phases/focus.md`](./maintainer/phases/focus.md).

Walk-ins eat, leave, and disappear. Tableback gives the restaurant a permissioned way back to them: a table QR, a short sign-up form, a single-use reward code, and opt-in messages — with no customer app and no customer account. You deploy your own copy, so customer data stays in your Cloudflare account.

## Features

**Sign-up & rewards**

- A customer scans a table QR and opens `/r/<shop>`. No app to install, no account to create.
- A short form (name, email, optional phone and birthday) with an explicit marketing opt-in.
- A single-use reward code, for example `EMI-4821`, valid for 14 days.

**Automations & loyalty**

- An honest review ask after the visit, sent to everyone, with no review gating.
- A birthday reward about seven days ahead, and reminders before a code expires.
- Loyalty points on every successful redemption.
- Referrals: a code after sign-up; both sides are rewarded on the friend's first redemption.

**For the owner**

- An installable web app (PWA) for the daily work: redeem by typing or scanning a code, broadcast to everyone who opted in, and basic stats.
- One deployment can serve several branches, with per-location QRs, redeem, and stats.

**Consent & privacy**

- Consent is explicit, recorded (when, wording version, source), and revocable. The opt-in box starts unticked.
- Every marketing message carries a one-click unsubscribe link.
- The operator can delete a customer and their messages, and export their data.
- You are the data controller for your deployment. See [`docs/privacy.md`](./docs/privacy.md).

**Self-hosting & cloud**

- Self-hosting on your own Cloudflare account, designed to run on the free tier, is the primary way to run Tableback. See [`docs/self-hosting.md`](./docs/self-hosting.md).
- An optional managed cloud tier lets operators skip their own setup, pay for the Cloudflare resources they use, and export back to self-host. The design for that path lives in [`maintainer/phases/cloud/`](./maintainer/phases/cloud/).

## Quick start

Requires **Node.js >= 22** and pnpm 12. Corepack is the easiest way to get the right pnpm:

```bash
corepack enable
git clone https://github.com/zamdevio/tableback.git
cd tableback
pnpm install

# Worker env (never commit real values)
cp apps/worker/.dev.vars.example apps/worker/.dev.vars
# set OWNER_API_TOKEN (openssl rand -hex 32); keep MAIL_PROVIDER=console to log mail instead of sending

# Web env (public build-time API URL, no secrets)
cp apps/web/.env.example apps/web/.env.local

pnpm db:migrate:local      # create the local D1 database
pnpm worker:dev            # API via wrangler dev, http://localhost:8787
pnpm web:dev               # web via Vite, http://localhost:5173 (second terminal)
pnpm landing:dev           # project site via Vite, http://localhost:5174
```

Checks (the same ones CI runs):

```bash
pnpm verify                # typecheck, lint, test, build
```

To deploy your own copy, follow [`docs/self-hosting.md`](./docs/self-hosting.md).

## Repo layout

pnpm monorepo: Hono on Cloudflare Workers with D1 and Drizzle; a Vite + React 19 PWA (`apps/web`) and a static Vite site (`apps/landing`) on Cloudflare Pages.

| Path                 | What it is                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/worker`        | The one backend: Hono API on Cloudflare Workers, D1 database, cron trigger. The web app shares it.                                                     |
| `apps/web`           | Vite + React app for Cloudflare Pages: public QR landing (`/r/:shop`) and owner dashboard (`/owner`), installable as a PWA.                            |
| `apps/landing`       | Static Vite site (HTML + CSS, no React) for [tableback.dev](https://tableback.dev): what Tableback is, plus links to the repo and docs.                |
| `packages/contract`  | Shared zod schemas and typed API client.                                                                                                               |
| `packages/db`        | Drizzle schema and SQL migrations for D1.                                                                                                              |
| `packages/mailer`    | Mail provider interface with Resend and console adapters.                                                                                              |
| `docs/`              | [Self-hosting](./docs/self-hosting.md) and [privacy and consent](./docs/privacy.md).                                                                   |
| `maintainer/phases/` | Phase plans, including the optional managed cloud path in [`cloud/`](./maintainer/phases/cloud/). Start at [`focus.md`](./maintainer/phases/focus.md). |
| `maintainer/`        | Plans and agent guides. Start at [`AGENT.md`](./AGENT.md).                                                                                             |

## Contributing

Work is organized in [`maintainer/phases/`](./maintainer/phases/) (including [`cloud/`](./maintainer/phases/cloud/)). Start with [`focus.md`](./maintainer/phases/focus.md), read the [charter](./maintainer/agents/charter.md) before proposing a feature, and see [`CONTRIBUTING.md`](./CONTRIBUTING.md) for branch naming, pull requests and `pnpm verify`. Discussion happens in GitHub Issues.

## License

[AGPL-3.0-only](./LICENSE). Copyright (c) 2026 Abdisamad Mohamed Farah ([@zamdevio](https://github.com/zamdevio)). If you run a modified version for other people, you must offer them your source. See [`NOTICE`](./NOTICE).
