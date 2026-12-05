# Charter — Tableback

The product idea, principles and decisions. **Read this first** before proposing features.

Topology and authorized surfaces: [`architecture.md`](./architecture.md).
Work, Now/Next, and the full phase list: [`../phases/focus.md`](../phases/focus.md) (the agent entry point).
Build order and old-ID map: [`../phases/roadmap.md`](../phases/roadmap.md).
Consent rules: [`../../docs/privacy.md`](../../docs/privacy.md).
Operator deploy: [`../../docs/self-hosting.md`](../../docs/self-hosting.md).

Status and slots live in [`../phases/focus.md`](../phases/focus.md); landed work in [`../shipped/`](../shipped/README.md). This file is not a status board.

## 1. Pitch

**Turn walk-in customers into regulars.**

Walk-ins are anonymous one-timers: they eat, they leave, the restaurant has no way back to them. Tableback gives the restaurant a permissioned relationship — a name, a way to reach them, a reason to return — without making the customer install an app or create an account.

## 2. Origin

Started 2026-12-05 from an animated explainer pitching a "Marketing + Retention System" for restaurants. The video's flow is the product spine:

1. A table-tent QR: "Scan to get a free appetizer on your next visit."
2. A mobile web form (name, email, phone, birthday) and a "Get my offer" button.
3. An instant reward message with a single-use code like `EMI-4821`, valid 14 days.
4. After the visit: "How was it?" plus a Google review ask.
5. A birthday reward about 7 days before (free dessert), with reminders.
6. An expiry reminder: "we still owe you a free appetizer."
7. Redemption stamps, loyalty points that unlock offers, and a "bring a friend" referral.
8. An owner broadcast "To: all customers" (for example, BOGO wings 3–6 PM).

The video also showed a sales chart. That needs a till / POS link and is deliberately out of scope.

## 3. Intent

A hobby project, not a money-making SaaS. The aim is a solid, self-hostable setup that other people can run from the GitHub repo under a proper licence — something the owner can count on and be proud of.

## 4. Principles

Do not break these. Changing one needs the owner's explicit OK and a new entry in [§6](#6-decisions).

| Invariant                    | What it means                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Self-hosted, free-tier-first | v1 and the primary path: one deployment per operator, on their own Cloudflare account, designed to run on the free tier. An optional hosted convenience layer is [later] ([`cloud/`](../phases/cloud/)).                                                                                                                                                                                                  |
| The operator owns the data   | The operator owns their customer data. On a self-host install, the project hosts nothing: D1 and secrets stay in the operator's account. A later hosted path may hold a tenant's data only while they use it, with export and exit ([`cloud/`](../phases/cloud/)).                                                                                                                                        |
| Bring-your-own keys          | Mail and SMS sit behind adapters. The app must work on email alone, with no paid services required.                                                                                                                                                                                                                                                                                                       |
| Customers stay install-free  | No customer app, no customer account. QR → web form at `/r/:shop`. Follow-ups use signed links (reward, unsubscribe).                                                                                                                                                                                                                                                                                     |
| One backend                  | `apps/worker` is the only API. `apps/web` and a future owner mobile app (`apps/mobile`, not yet authorized) call it through `@tableback/contract`.                                                                                                                                                                                                                                                        |
| Consent first                | Explicit opt-in (checkbox never pre-ticked; the API rejects `marketingConsent !== true`). Every marketing message carries an unsubscribe link. Collect only what you need (name and email required; phone and birthday optional, birthday as month and day only). Care consistent with PDPA / GDPR-style rules; the operator is the data controller. Details: [`docs/privacy.md`](../../docs/privacy.md). |
| No review gating             | Ask every customer. Never hide the Google review link from anyone. Google's review policy forbids gating. Low ratings may also get a private feedback box ([later], [`worker.md` W-7](../phases/worker.md) / [`web.md` WEB-11](../phases/web.md)).                                                                                                                                                        |
| Setup is the product         | Clone → setup → deploy, in minutes, on a fresh Cloudflare account. See [`docs/self-hosting.md`](../../docs/self-hosting.md) and [`setup.md` S-1–S-3](../phases/setup.md).                                                                                                                                                                                                                                 |

## 5. The product

What Tableback should become. This is the end state, not a v1 punch list.

Tags: **[v1]** ships in the first self-hostable release. **[later]** is part of the end state, after v1. **[maybe]** is desirable but not decided (see [§8](#8-open-questions)). Build order lives in [`focus.md`](../phases/focus.md) (entry) and [`roadmap.md`](../phases/roadmap.md) (critical path). "Done when" lines live in the phase docs, not here.

### Customer journey

The customer never installs an app and never creates an account.

- Scan a table QR, open `/r/:shop`, fill name and email (phone and birthday optional), and tick an explicit marketing-consent box. [v1]
- Instantly get a single-use welcome code (for example `EMI-4821`), valid 14 days, shown on the page and sent by email. A repeat scan with the same email returns the existing active code, not a second reward. [v1]
- After the visit, receive a "How was it?" plus a Google review ask — sent to everyone, with the review link never hidden. [v1]
- Optionally leave private feedback _alongside_ that public review link. [later]
- Receive a birthday reward about 7 days before (for example a free dessert), and a reminder that a code is about to expire ("we still owe you a free appetizer"). [v1]
- Earn loyalty points when a code is redeemed. [v1]
- Those points later unlock tiered offers, as the explainer video showed. [later] (thresholds are still an [open question](#8-open-questions))
- Get a "bring a friend" referral code after signup; both sides are rewarded once the friend redeems their first code, with abuse limits. [v1] Deeper referral mechanics are [later] if they go beyond that.
- Unsubscribe in one click, with no login, from every marketing message. [v1]
- Follow-ups arrive by email. [v1] The same automations and broadcasts can also go out over SMS or WhatsApp when the operator has configured keys. [later] Customers are not sent push notifications (they have no app).

### Owner journey — web (PWA)

The default owner surface. Installable in the browser; camera redeem works where the browser allows it. Self-hosters cannot easily ship their own App Store build, so this remains first-class even after mobile exists.

- Sign in with an email one-time code. [v1] Later: staff accounts with roles, and passkeys. [later]
- Create the shop, set offers, and display or print a QR that opens `/r/:shop`. [v1]
- Redeem a code by typing it or scanning it. [v1]
- See customers with consent status, and delete a customer and their messages. [v1]
- Broadcast a promo to everyone who opted in, and see how many were skipped for no consent. [v1]
- See basic stats: customers, codes issued and redeemed, messages sent. [v1]
- Read a customer's referral activity (their code, referred signups, and rewards issued). [v1]
- Manage locations, print a QR per table or location, and scope redemptions and stats. [later]
- Read private review feedback. [later]
- Pick email / SMS / WhatsApp on a broadcast, for channels that have keys. [later]
- Export customer and consent data. [later]
- Configure automation timings and copy, and loyalty tiers. [later]
- Use the UI in more than one language (English first; a path to add others, likely Malay). [later]
- Owner web-push alerts on the installed PWA. [maybe]

### Owner journey — mobile

A later Expo app for Android and iOS (`apps/mobile`). One published app; the owner enters their own worker URL. No mobile-only endpoints.

- Sign in with the same email one-time code. [later]
- Redeem, camera-first, and type a code if needed. [later]
- List customers, send broadcasts, and see the same basic stats as the web app. [later]
- Pick a location when redeeming and filter stats. [later]
- Opt in to owner push alerts (never used to message customers). [later]

### Automations

Idempotent through `messages.dedupe_key`. A cron sweep handles the daily work; Durable Object alarms are for precise one-off sends (see [§6](#6-decisions)).

- Welcome email at signup. [v1]
- Review request after a visit, to everyone. [v1]
- Birthday reward about 7 days before. [v1]
- Expiry reminder before a code lapses. [v1]
- The same jobs on SMS / WhatsApp when those channels are on. [later]
- Operator-configurable timings and copy, defaulting to the v1 behaviour. [later]

### Channels

- Email, through `@tableback/mailer` (console adapter in dev; Resend adapter). [v1] Default production provider is still open.
- Sending-domain DNS: SPF, DKIM, and DMARC. [v1]
- Amazon SES as an additional mail adapter. [later]
- SMS. [later] (paid, operator's keys; not required)
- WhatsApp. [later] (paid, operator's keys; likely to matter more than SMS in Malaysia)
- Owner push on the mobile app. [later] Owner web push. [maybe]
- Without a paid provider, the product still works on email alone — or on the console adapter, which sends nothing.

### Loyalty and referrals

- Points ledger on every successful redemption. [v1]
- Basic referrals: a code after signup; both sides rewarded on the friend's first redemption; one reward per referred email. [v1]
- Point thresholds that unlock offers, and a deeper referral programme, only as named later slices — not a silent expansion of v1.

### Locations

The schema is already multi-location ready (`business_id` on tenant tables, a `locations` table). One deployment can serve several branches.

- A single shop, one QR. [v1]
- Several locations, per-table or per-location QRs, scoped redeem and stats, on web and on mobile. [later]

### Setup, data and language

- Manual self-host steps exist today; `pnpm setup` and a "Deploy to Cloudflare" button are required before v1 is called shippable. [v1]
- A short landing at tableback.dev: what it is, that it is self-hosted and AGPL-3.0, a link to the repo and the self-hosting guide. [v1]
- Upgrade, D1 backup and restore guides. [later]
- Consent recorded (when, wording version, source). [v1]
- One-click unsubscribe. [v1]
- Owner-initiated deletion of a customer and their messages. [v1]
- Portable data export for the operator. [later]
- Retention period and scheduled deletion or anonymisation of expired personal data. [maybe]
- UI locale and outbound message locale. [later]
- An optional hosted path (for example `app.tableback.dev` and per-org subdomains), paying for Cloudflare usage, with an exit to self-host. Self-host remains the primary product. [later] (see [`cloud/`](../phases/cloud/))

### Out of scope

These are not "later." They are not the product.

- A Tableback that can only be used as a paid hosted service, or product features that exist only on a hosted path.
- POS / till integration and sales charts (the explainer video showed a sales chart; it stays out).
- Native _customer_ apps, customer accounts, or customer push.
- Selling or pooling customer data.
- Review gating of any kind.

## 6. Decisions

All dated 2026-12-05, when the repo was scaffolded.

| Decision                                                                                                                                                                                                                                           | Why                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The name is **Tableback**.                                                                                                                                                                                                                         | It says what it does (the table QR that brings people back) and was distinctive. Comeback, Regularly, Revisit, Keepr and Tabletap collided with live loyalty or restaurant products. That day the `tableback` GitHub handle, the `@tableback` npm scope, the unscoped `tableback` npm name and `tableback.dev` were all free. `tableback.com` and `tableback.app` were already taken. No trademark search was run.         |
| The domain is **tableback.dev**, bought by the owner on Cloudflare.                                                                                                                                                                                | `.dev` fits an open-source tool, is HTTPS-only and is cheap. `.io` costs more and reads as a startup. `.shop` implies an online store.                                                                                                                                                                                                                                                                                     |
| Workspace packages are `@tableback/*` and stay `"private": true`, linked with `workspace:*`. The npm scope is reserved.                                                                                                                            | The scope stops a stranger publishing look-alike packages. Nothing is published unless there is a reason (for example a future `create-tableback` / `npx` setup).                                                                                                                                                                                                                                                          |
| Stack: pnpm monorepo; `apps/worker` is Hono on Cloudflare Workers with D1 and Drizzle; `apps/web` is Vite + React on Cloudflare Pages, PWA-first.                                                                                                  | Matches the owner's other Cloudflare work. A self-hoster cannot easily ship their own App Store build, so the owner surface is an installable web app first (camera scan in the browser). A published Expo app comes later ([`mobile.md`](../phases/mobile.md)); the project site at tableback.dev is `apps/landing` ([`site.md`](../phases/site.md)). Both still talk to the same worker, or to no backend, respectively. |
| Scheduling: a cron sweep for the daily jobs, plus Durable Object alarms for precise one-off sends (for example a review ask a few hours after a visit).                                                                                            | Workers cron is the cheap, durable sweep (already stubbed in `apps/worker` as `src/scheduled.ts`, `triggers.crons`). Alarms are for "send at this instant" and are not in the worker yet; they land with AU-1 (and the jobs AU-2–AU-4). Every send is idempotent through `messages.dedupe_key`.                                                                                                                            |
| Mail goes through `@tableback/mailer`. Cloudflare Email Workers can only send to verified addresses, so they cannot do marketing mail.                                                                                                             | The interface has a console adapter (dev, sends nothing) and a Resend adapter. SES is a possible later adapter, not built. Default without keys is console.                                                                                                                                                                                                                                                                |
| SMS and WhatsApp are paid, on the operator's keys, and are not required.                                                                                                                                                                           | Every text costs money (Twilio, WhatsApp Business, or similar). Ship email first; treat SMS/WhatsApp as CH-6 / CH-7. In Malaysia, WhatsApp may matter more than SMS.                                                                                                                                                                                                                                                       |
| Owner auth target is an email one-time code (Better Auth on Workers + D1, or equivalent).                                                                                                                                                          | A fail-closed `OWNER_API_TOKEN` bearer is the scaffold placeholder only; A-1 replaces it (keep the token only as an explicit break-glass option, if at all).                                                                                                                                                                                                                                                               |
| Licence is **AGPL-3.0-only**.                                                                                                                                                                                                                      | This is a self-hosted tool. Anyone who runs a modified version as a network service for other people must offer their source. MIT would maximise forks, including closed ones; AGPL was the better fit. Copyright 2026 Abdisamad Mohamed Farah (`zamdevio`).                                                                                                                                                               |
| The repo is `zamdevio/tableback`, created private, to go public when the owner is ready.                                                                                                                                                           | The code is meant to be open; the timing of that switch is not decided (see [§8](#8-open-questions)).                                                                                                                                                                                                                                                                                                                      |
| An optional hosted path may exist after v1 ([`cloud/`](../phases/cloud/)). Self-host stays the primary product; cloud is a convenience layer, usage-based on Cloudflare resources, with no cloud-only features and a documented exit to self-host. | People who do not want to run Workers should still be able to use Tableback. The earlier out-of-scope line forbade a shared cloud; that is narrowed to forbidding a cloud-first product. Dated 2026-12-05.                                                                                                                                                                                                                 |

## 7. Guardrails for agents

1. Read this charter before proposing a feature, a new package, or a scope change.
2. Anything that breaks a [§4](#4-principles) invariant, or that quietly expands [§5](#5-the-product), needs the owner's explicit OK and a new dated row in [§6](#6-decisions).
3. Do not invent apps or packages. Adding one means updating [`architecture.md`](./architecture.md) first. `apps/mobile` is planned ([`mobile.md`](../phases/mobile.md) M-0) and not authorized yet. `apps/landing` is the authorized surface for the project site ([`site.md`](../phases/site.md)).
4. **Do not commit or push unless the owner explicitly asks.** See [`git.md`](./git.md).
5. No secrets in the repo, in logs, in docs, or in client bundles. `.dev.vars.example` holds placeholders only.
6. Consent and "no review gating" are not negotiable in the code, the UI, or the copy.
7. Standing docs describe how things are. Do not put "what is next" or "what just landed" in this file, in `architecture.md`, or in `docs/`.

## 8. Open questions

Undecided; do not quietly pick one.

- When to make `zamdevio/tableback` public.
- Default production mail adapter: Resend (already stubbed) vs Amazon SES.
- Whether some runtime state should live in Durable Object storage, or stay entirely in D1 (D1 is the source of truth today; alarms, if added for AU-1, are a coordination tool, not a second database).
- The exact referral reward (a code, points, or both) and the abuse limits beyond "one reward per referred email" (LR-2 / WEB-7).
- Which WhatsApp / SMS provider to support first (CH-6 / CH-7).
- Loyalty-tier thresholds and rewards, if LR-3 is taken on; until then points stay a simple ledger (LR-1).
