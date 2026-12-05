# Auth

Owner identity for a self-hosted deployment. Lives in `apps/worker` (and the web/mobile clients that call it). There is no separate auth app and no third-party hosted identity provider.

**Goal.** The operator can sign in, stay signed in for a bounded session, and later add staff and stronger authenticators — without a customer ever creating an account.

**Scope.** Email one-time codes, sessions, staff/roles, passkeys. Customer "accounts" are out of scope (see the charter). UI shells live in [`web.md`](./web.md) and [`mobile.md`](./mobile.md); this phase owns the API, session rules, and the placeholder-token retirement.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `A-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### A-1  Email OTP and sessions  · [v1]

Was T-4 / W-4 (API). The matching UI is WEB-4.

**Depends on:** W-1 (a business exists to be the owner of).
**Unlocks:** WEB-4, M-1, A-2, A-3, W-4 (broadcast is an authenticated owner action).
**Done when:** The owner signs in with an email one-time code (Better Auth on Workers + D1, or equivalent). Sessions expire and can be signed out. Owner routes reject unauthenticated calls. The placeholder `OWNER_API_TOKEN` bearer is removed, or kept only as an explicit break-glass option documented in setup.

---

## Later

### A-2  Staff and roles  · [later]

**Depends on:** A-1.
**Unlocks:** WEB-17.
**Done when:** An owner can invite staff (email OTP, same as A-1). Roles exist at least for _owner_ (full access) and _staff_ (redeem and view the queue, no delete, no export, no broadcast unless granted). Every owner route is authorized against a role, with tests for the denies. Invites can be revoked.

### A-3  Passkeys  · [later]

**Depends on:** A-1.
**Unlocks:** nothing (the web/mobile sign-in screens grow a passkey control as part of this slice).
**Done when:** An owner can register and sign in with a passkey (WebAuthn) on the web PWA, and email OTP remains available as a fallback. Lost-passkey recovery does not weaken A-1 session rules.
