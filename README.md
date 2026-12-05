# Tableback

Turn walk-ins into regulars. Tableback is a self-hostable, open-source customer-retention tool for restaurants and cafes. It runs on the Cloudflare free tier, and you deploy your own copy, so your customers' data stays in your own Cloudflare account.

The [product charter](./maintainer/agents/charter.md) records why this exists, the rules that must not drift, and the day-one decisions. Agents: start at [`AGENT.md`](./AGENT.md) and read the charter first.

> **Status: early scaffold.** The monorepo, schema, API surface and CI are in place. The features themselves are stubs that answer `501 Not Implemented` until their phase slices land. Do not run this for real customers yet. See the [charter](./maintainer/agents/charter.md), then [focus](./maintainer/phases/focus.md) for phases and [roadmap](./maintainer/phases/roadmap.md) for build order.

## How it works

1. A customer scans the QR code on the table and opens `/r/<shop>`. No app install, no account.
2. They fill in a short form (name, email, optional phone and birthday) and **explicitly opt in** to marketing.
3. They get a single-use reward code, for example `EMI-4821`, valid for 14 days.
4. Automations follow: a review request after the visit (sent to **everyone**, with no review gating), a birthday reward about 7 days ahead, expiry reminders, loyalty points on redemption, and referrals.
5. The owner types or scans a code to redeem it, sends a broadcast to everyone who opted in, and sees basic stats.

## Repo layout

| Path                | What it is                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `apps/worker`       | The one backend: Hono API on Cloudflare Workers, D1 database, cron trigger. Web and future mobile apps share it.            |
| `apps/web`          | Vite + React app for Cloudflare Pages: public QR landing (`/r/:shop`) and owner dashboard (`/owner`), installable as a PWA. |
| `packages/contract` | Shared zod schemas and typed API client.                                                                                    |
| `packages/db`       | Drizzle schema and SQL migrations for D1.                                                                                   |
| `packages/mailer`   | Mail provider interface with Resend and console adapters. SMS and WhatsApp are interfaces only.                             |
| `docs/`             | [Self-hosting](./docs/self-hosting.md) and [privacy and consent](./docs/privacy.md).                                        |
| `maintainer/`       | Plans and agent guides. Start at [`AGENT.md`](./AGENT.md).                                                                  |

## Quickstart (development)

Requires Node 22+ and pnpm 12 (`corepack enable`).

```bash
pnpm install
cp apps/worker/.dev.vars.example apps/worker/.dev.vars   # then set OWNER_API_TOKEN
cp apps/web/.env.example apps/web/.env.local
pnpm db:migrate:local      # creates the local D1 database
pnpm worker:dev            # API on http://localhost:8787
pnpm web:dev               # web on http://localhost:5173
```

Checks (the same ones CI runs):

```bash
pnpm verify                # typecheck, lint, test, build
```

To deploy your own copy, follow [`docs/self-hosting.md`](./docs/self-hosting.md).

## Privacy and consent

Tableback stores personal data (names, emails, phone numbers, birthdays) for marketing. It is built so that consent is explicit, recorded and revocable: an unticked opt-in box, a stored consent timestamp and wording version, and a one-click unsubscribe link in every message. You are the data controller for your deployment, so read [`docs/privacy.md`](./docs/privacy.md).

## License

[AGPL-3.0-only](./LICENSE). Copyright (c) 2026 Abdisamad Mohamed Farah ([@zamdevio](https://github.com/zamdevio)). If you run a modified version for other people, you must offer them your source. See [`NOTICE`](./NOTICE).
