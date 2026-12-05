# Self-hosting Tableback

Each restaurant runs its own copy in its own Cloudflare account, on the free tier. On this path, nothing is shared with the author or with other restaurants. An optional later cloud-managed path is planned in [`../maintainer/phases/cloud/`](../maintainer/phases/cloud/); this guide is only for self-host. A one-command setup script and a "Deploy to Cloudflare" button are planned ([`setup.md` S-1–S-3](../maintainer/phases/setup.md)); until then the steps below are manual.

> The app is an early scaffold. These steps deploy a working API that answers `501` for unbuilt features.

## What you need

- A Cloudflare account (free) and the repo cloned locally.
- Node 22+ and pnpm 12.
- Optional: a [Resend](https://resend.com) account and a sending domain for real email. Without it, messages are logged and nothing is sent.

## 1. Log in and create the database

```bash
pnpm install
pnpm --filter @tableback/worker exec wrangler login
pnpm --filter @tableback/worker exec wrangler d1 create tableback
```

Copy the `database_id` it prints into `apps/worker/wrangler.jsonc` (replace the all-zeros placeholder). The id is not a secret, but it is yours, so keep it out of upstream pull requests.

## 2. Apply the migrations

```bash
pnpm db:migrate:remote
```

## 3. Set secrets and variables

Secrets (never commit these):

```bash
pnpm --filter @tableback/worker exec wrangler secret put OWNER_API_TOKEN   # openssl rand -hex 32
pnpm --filter @tableback/worker exec wrangler secret put RESEND_API_KEY    # only if MAIL_PROVIDER=resend
```

Variables in `apps/worker/wrangler.jsonc` under `vars`:

| Variable          | Meaning                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `ALLOWED_ORIGINS` | Your web origin, for example `https://your-shop.pages.dev`. Comma-separated for several. |
| `PUBLIC_WEB_URL`  | Same web URL. Used to build unsubscribe links.                                           |
| `MAIL_PROVIDER`   | `console` (default, sends nothing) or `resend`.                                          |
| `MAIL_FROM`       | Verified sender when using Resend, for example `Your Cafe <hello@mail.example.com>`.     |

## 4. Deploy

```bash
pnpm worker:deploy
```

Note the worker URL, then build and deploy the web app against it:

```bash
VITE_API_URL=https://tableback-worker.<your-subdomain>.workers.dev pnpm web:deploy
```

## 5. Check it

- `GET <worker-url>/health` returns `{"ok":true,...}`.
- Open `<web-url>/owner` and sign in with your `OWNER_API_TOKEN`.
- Print the QR code for `<web-url>/r/<your-shop-slug>` and put it on the tables.

## Upgrading

Pull the new version, run `pnpm install`, `pnpm db:migrate:remote`, then deploy the worker and web again. Migrations are additive SQL files in `packages/db/drizzle/`; read the release notes first.

## Free-tier limits

The free Workers, D1 and Pages tiers have daily request and storage caps, and Resend's free plan has its own sending limits. These change, so check the current limits on each provider's pricing page before you rely on them. A single restaurant should sit far below them.
