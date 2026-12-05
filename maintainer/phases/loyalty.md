# Loyalty

Points, stamps, and referrals — the "why come back" layer on top of a redeemed code. The redeem _API_ stays in [`worker.md`](./worker.md); this phase owns what a redemption is worth and how friends are rewarded.

**Goal.** A visit turns into points, and a referred friend turns into a reward for both sides, without opening the door to self-referral abuse. Tiers that unlock offers are later, and only after the charter question on thresholds is settled.

**Scope.** Points ledger, referral codes, later tiers and a deeper referral programme. UI shells live in [`web.md`](./web.md).

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md).

Prefixes are `LR-`. Tags: **[v1]**, **[later]**, **[maybe]**.

---

## v1

### LR-1  Points ledger  · [v1]

W-3 still marks the code redeemed and writes the visit; this slice is the worth of that visit.

**Depends on:** W-3.
**Unlocks:** LR-2, LR-3 (later), W-5 (stats can include a truthful points picture, but do not have to wait).
**Done when:** Every successful redemption writes a `points_ledger` row and the customer's `points` balance matches the ledger. A configured amount is awarded (a safe default is fine). The ledger cannot be edited from the public API. A failed or repeated redeem does not award points twice.

### LR-2  Referrals  · [v1]

The matching UI is WEB-7.

**Depends on:** LR-1, W-1.
**Unlocks:** WEB-7, LR-4 (later).
**Done when:** Each customer has a referral code, accepted on signup via `referralCode`. A referred signup rewards both sides once the friend redeems their first code, with abuse limits (one reward per referred email; a customer cannot refer themselves). The owner can read a customer's referral activity through the API (their code, referred signups, and rewards issued). The exact reward (code, points, or both) is an open question in the charter; this slice must pick one only after the owner decides, or land a conservative default documented in the charter decisions log.

---

## Later

### LR-3  Loyalty tiers  · [later]

The video's "points unlock offers." Thresholds and rewards need a charter decision if they are still open.

**Depends on:** LR-1.
**Unlocks:** WEB-15.
**Done when:** Configurable point thresholds unlock offers; redemption and the customer view reflect the current tier. A customer cannot skip the ledger or grant themselves a tier.

### LR-4  Deeper referrals  · [later]

Anything beyond the v1 "one reward per referred email" rule (multi-step chains, caps, time windows, staff-specific links). Do not silently expand LR-2.

**Depends on:** LR-2.
**Unlocks:** nothing (WEB-7 grows as needed).
**Done when:** The extra rules are specified in the charter decisions log and covered by tests, including the abuse cases they exist to stop.
