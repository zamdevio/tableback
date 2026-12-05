# Worker

The API core and platform: `apps/worker`, `@tableback/db`, and `@tableback/contract`. Web and a future owner mobile app both call this API. It is the only backend.

**Goal.** Public and owner HTTP operations that belong to the core domain — shop, signup, offers, customers, redeem, broadcast, stats, locations, review insight — are implemented once, validated by the shared contract, and scoped by `business_id`.

**Scope.** Hono routes, D1 schema for the core tables, the contract. What moved out, and must not be re-added here:

- Owner sign-in, sessions, staff, passkeys → [`auth.md`](./auth.md)
- Mail/SMS/WhatsApp/push adapters, templates, DNS, rate limits → [`channels.md`](./channels.md)
- Cron, alarms, review/birthday/expiry jobs → [`automations.md`](./automations.md)
- Points worth and referrals → [`loyalty.md`](./loyalty.md)
- Unsubscribe, suppression, delete, export, retention → [`data.md`](./data.md)
- Logs, deep health, audit → [`observability.md`](./observability.md)
- UI → [`web.md`](./web.md), [`mobile.md`](./mobile.md)
- Deploy tooling → [`setup.md`](./setup.md)

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `W-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### W-0  Scaffold  · [v1]

Health route, stub routes that validate input and return 501, cron handler stub, D1 schema and initial migration. Owner routes are fail-closed behind the placeholder token until A-1.

**Depends on:** nothing (monorepo foundation).
**Unlocks:** W-1, CH-1, O-1, O-2.
**Done when:** `GET /health` is green; `pnpm --filter @tableback/worker test` and typecheck pass; `wrangler d1 migrations apply DB --local` applies `0000_init.sql`.

### W-1  Signup, offers and welcome  · [v1]

Was T-1 (API). The welcome _email_ is sent through CH-1 / CH-3.

**Depends on:** W-0, CH-1.
**Unlocks:** WEB-1, WEB-8, W-2, W-3, A-1, D-1, AU-2, AU-3, AU-4, LR-2.
**Done when:** `POST /api/v1/public/:shop/signup` creates a customer with consent timestamp, wording version and source, issues a unique code like `EMI-4821` valid 14 days, and sends the welcome email through the channel layer. A repeat signup with the same email returns the existing active code instead of a second reward. `GET /api/v1/public/:shop` returns the public shop. `POST /api/v1/owner/businesses` and `GET`/`POST /api/v1/owner/offers` work.

### W-2  Customer directory  · [v1]

Was part of T-2 / the old W-2 (the list only). Unsubscribe, suppression and deletion are [`data.md`](./data.md) D-1–D-3.

**Depends on:** W-1.
**Unlocks:** WEB-2, D-3, D-4 (later).
**Done when:** `GET /api/v1/owner/customers` lists customers for the authenticated business, including consent and unsubscribe status. Pagination (or a documented cap) is safe for a modest restaurant list. No other business's rows leak.

### W-3  Redeem  · [v1]

Was T-3 / the old W-3 (code lifecycle). The points _worth_ of a redeem is LR-1.

**Depends on:** W-1.
**Unlocks:** WEB-3, LR-1, W-5, W-6 (later).
**Done when:** `POST /api/v1/owner/redemptions` marks a code redeemed exactly once (a second attempt is rejected), writes a `redemptions` row and a visit, and invokes the loyalty hook (LR-1, or a no-op until LR-1 lands). Expired and void codes are rejected with a clear error.

### W-4  Broadcast  · [v1]

Was T-5 / the old W-5. Headers and rate limits are CH-1 / CH-4; suppression is D-2.

**Depends on:** W-2, A-1, D-2, CH-1, CH-4.
**Unlocks:** WEB-5, CH-6, CH-7 (later channels use this same endpoint).
**Done when:** `POST /api/v1/owner/broadcasts` selects every customer who opted in and is not unsubscribed, enqueues a send through the channel layer, and returns recipient and skipped-for-no-consent counts. The worker does not send around the channel layer.

### W-5  Stats  · [v1]

Was T-6 / the old W-6.

**Depends on:** W-3.
**Unlocks:** WEB-6, O-4 (later).
**Done when:** `GET /api/v1/owner/stats` returns customers, codes issued, codes redeemed, and messages sent, scoped by `business_id`.

---

## Later

### W-6  Locations API  · [later]

Was L-3 / the old W-9. Schema already has `locations` and optional `locationId` on redemptions and visits.

**Depends on:** W-3.
**Unlocks:** WEB-10, M-4.
**Done when:** Owners can create and list locations for a business. Redemptions and visits accept a `locationId` and reject IDs from another business. Stats can be filtered by location.

### W-7  Review insight  · [later]

Was L-4 / the old W-10.

**Depends on:** AU-2.
**Unlocks:** WEB-11.
**Done when:** A customer can leave private feedback (any rating) without that replacing the public review link. Feedback is stored and listable by the owner. Nothing in the API hides or conditions the Google review URL.
