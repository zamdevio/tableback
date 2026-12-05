# Web

The Cloudflare Pages app: `apps/web`. Public QR landing and the installable owner PWA.

**Goal.** Customers finish the table-QR journey in the browser with no app and no account. Owners can run the shop from their phone or desktop browser, including redeem-by-camera.

**Scope.** Vite + React routes, PWA shell, and the UI that talks to `apps/worker` through `@tableback/contract`. No second API. UI language is [`i18n.md`](./i18n.md) LOC-2 (was WEB-9). Native apps are [`mobile.md`](./mobile.md). The project site at tableback.dev is [`site.md`](./site.md).

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `WEB-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### WEB-0  Shell  · [v1]

Public home, `/r/:shop` form stub (consent box unticked and required), owner dashboard shell with placeholder token sign-in, PWA manifest.

**Depends on:** nothing (monorepo foundation).
**Unlocks:** WEB-1, LOC-2 (later).
**Done when:** `pnpm --filter @tableback/web` typecheck and build pass; `/r/:shop` and `/owner/*` routes render; the app is installable via the manifest.

### WEB-1  QR signup form  · [v1]

Was T-1 (UI).

**Depends on:** WEB-0, W-1.
**Unlocks:** WEB-7.
**Done when:** `/r/:shop` loads the shop name and welcome offer from `GET /api/v1/public/:shop`, submits `POST /api/v1/public/:shop/signup`, and shows the issued code and expiry. The consent checkbox starts unticked and is required. A repeat visitor with the same email sees their existing active code, not an error they cannot understand.

### WEB-2  Customers  · [v1]

Was T-2 (UI).

**Depends on:** WEB-0, W-2, D-1, D-3.
**Unlocks:** WEB-13 (later).
**Done when:** `/owner/customers` lists customers with consent and unsubscribe status. The owner can delete a customer (with a confirmation). `/u/:token` shows a confirmation page after unsubscribe, and works with JavaScript disabled if the worker already handled the POST.

### WEB-3  Redeem  · [v1]

Was T-3 (UI).

**Depends on:** WEB-0, W-3.
**Unlocks:** nothing further in v1 (M-2 is later).
**Done when:** `/owner/redeem` accepts a typed code like `EMI-4821` and, where the browser allows it, a camera scan. Success and already-redeemed / expired / unknown are distinct, readable states.

### WEB-4  Owner sign-in  · [v1]

Was T-4 (UI). The API is A-1.

**Depends on:** WEB-0, A-1.
**Unlocks:** WEB-5, WEB-6, WEB-8, WEB-16 (maybe), WEB-17 (later).
**Done when:** The owner signs in with the email one-time code from A-1. The placeholder token form is gone (or hidden behind an explicit break-glass control if A-1 keeps one). A missing or expired session sends the user back to sign-in.

### WEB-5  Broadcast  · [v1]

Was T-5 (UI).

**Depends on:** WEB-4, W-4.
**Unlocks:** WEB-12 (later).
**Done when:** `/owner/broadcast` sends a promo and shows recipients vs skipped-for-no-consent. Copy reminds the owner that only opted-in customers are reached.

### WEB-6  Stats  · [v1]

Was T-6 (UI).

**Depends on:** WEB-4, W-5.
**Unlocks:** nothing further in v1.
**Done when:** `/owner` shows customers, codes issued, codes redeemed, and messages sent from `GET /api/v1/owner/stats`.

### WEB-7  Referral UI  · [v1]

Was T-8 (UI). The API is LR-2.

**Depends on:** WEB-1, LR-2.
**Unlocks:** nothing further in v1.
**Done when:** After signup, the customer sees their referral code (and a way to share it). The form accepts a referral code, including from a query parameter on the QR URL.

### WEB-8  Shop setup and QR  · [v1]

Needed so an operator can set the welcome offer and put a QR on the table.

**Depends on:** WEB-4, W-1.
**Unlocks:** WEB-10 (later, per-table QRs).
**Done when:** The owner can set shop name and offers, and display or print a QR that opens `/r/:shop`. A phone camera opens the signup form from that QR.

---

## Later

### WEB-10  Multi-location UI  · [later]

Was L-3 (UI).

**Depends on:** WEB-8, W-6.
**Unlocks:** nothing (M-4 is the mobile counterpart).
**Done when:** Owners can add locations, scope redemptions and stats by location, and print a QR per table or location.

### WEB-11  Review insight UI  · [later]

Was L-4 (UI).

**Depends on:** W-7.
**Unlocks:** nothing.
**Done when:** The review-request path offers a private feedback box _alongside_, never instead of, the public review link. The owner can read that feedback.

### WEB-12  Broadcast channels  · [later]

**Depends on:** WEB-5, and CH-6 or CH-7.
**Unlocks:** nothing.
**Done when:** The broadcast form can pick email, SMS, and/or WhatsApp, and disables channels that have no keys configured.

### WEB-13  Data export UI  · [later]

Was part of L-5.

**Depends on:** WEB-2, D-4.
**Unlocks:** nothing.
**Done when:** The owner can download the D-4 export from the dashboard.

### WEB-14  Automation settings UI  · [later]

**Depends on:** AU-5.
**Unlocks:** nothing.
**Done when:** The owner can edit the timings and copy that AU-5 exposes, with the v1 defaults shown clearly.

### WEB-15  Loyalty tiers UI  · [later]

**Depends on:** LR-3.
**Unlocks:** nothing.
**Done when:** The owner can configure tiers and see a customer's current tier; the customer-facing success screens mention it when relevant.

### WEB-16  Owner web push  · [maybe]

**Depends on:** WEB-4, CH-8.
**Unlocks:** nothing.
**Done when:** If this is taken on, the installed PWA can receive owner alerts (for example a redemption at another device) without making it a v1 requirement. Customer web push is out of scope (customers have no install step).

### WEB-17  Staff management  · [later]

**Depends on:** WEB-4, A-2.
**Unlocks:** nothing.
**Done when:** The owner can invite, list, and revoke staff, and see their role, using the A-2 API. Staff signing in reuse WEB-4.
