# Mobile

The owner app for Android and iOS: planned `apps/mobile`, Expo (React Native). Customers never install this. It is not an authorized surface until M-0 updates [`../agents/architecture.md`](../agents/architecture.md).

**Goal.** An owner who already runs the worker can enter their server URL and do the daily job — scan to redeem, broadcast, glance at stats — from a store or sideload build. One published app, many self-hosted backends.

**Scope.** A client of `apps/worker` through `@tableback/contract`. No mobile-only endpoints. The installable web app ([`web.md`](./web.md)) stays the default owner surface; this phase does not replace it. Locale is [`i18n.md`](./i18n.md) LOC-3. Owner push send-path is [`channels.md`](./channels.md) CH-8.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `M-`. The whole phase is **[later]** (was L-1, plus location and push).

---

### M-0  Scaffold  · [later]

Was the start of L-1.

**Depends on:** A-1 (the same sign-in API the app will use), and a stable web owner surface — do not start M-0 while core `/owner` slices are still open. Also requires `apps/mobile` to be added to authorized surfaces in `architecture.md` before any files are created.
**Unlocks:** M-1, LOC-3.
**Done when:** `apps/mobile` exists in the workspace, is listed in `architecture.md`, builds, and lets the user set a worker base URL. It uses `@tableback/contract`. No new worker routes were added to make this compile.

### M-1  Sign-in  · [later]

**Depends on:** M-0, A-1.
**Unlocks:** M-2, M-5.
**Done when:** The owner signs in with the same email one-time code as the web app (A-1). A wrong or stale server URL fails clearly. Sessions expire and can be signed out.

### M-2  Redeem, camera-first  · [later]

**Depends on:** M-1, W-3.
**Unlocks:** M-3.
**Done when:** The owner can scan a code with the phone camera and, if needed, type one. Success and already-redeemed / expired / unknown are distinct. This talks to `POST /api/v1/owner/redemptions` only.

### M-3  Customers, broadcast, stats  · [later]

**Depends on:** M-2, W-2, W-4, W-5.
**Unlocks:** M-4.
**Done when:** The app can list customers, send a broadcast, and show the same basic stats as `/owner` on the web, all through existing worker routes. No mobile-only API.

### M-4  Locations  · [later]

Was L-3 (mobile).

**Depends on:** M-3, W-6.
**Unlocks:** nothing.
**Done when:** The owner can pick a location when redeeming and can filter stats by location, using the W-6 API.

### M-5  Owner push  · [later]

**Depends on:** M-1, CH-8.
**Unlocks:** nothing.
**Done when:** The owner can opt in to push alerts (for example a redemption). Push is never used to message customers. Keys and device tokens stay in the operator's deployment.
