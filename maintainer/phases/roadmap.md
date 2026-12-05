# Roadmap

Cross-phase build order and the old-ID map. **Not** the agent entry point and not a status board — that is [`focus.md`](./focus.md). Slice details and "Done when" lines live in the phase docs listed there.

Product: [`../agents/charter.md`](../agents/charter.md). Landed work: [`../shipped/README.md`](../shipped/README.md).

## Critical path (v1)

```text
W-0 ──► CH-1 mailer wired ──► W-1 signup / offers / welcome ──► WEB-1 QR form
         │                         │
         ├─► CH-3 templates        ├─► W-2 customer directory ──► WEB-2
         ├─► CH-2 DNS / SPF / DKIM │         │                     (also D-1, D-3)
         └─► CH-4 rate limits      │         ├─► D-1 unsub ──► D-2 suppression
                                   │         │                      │
                                   │         │                      ├─► W-4 broadcast ──► WEB-5
                                   │         │                      │    (also A-1, CH-1, CH-4)
                                   │         │                      └─► AU-1 scheduler ──► AU-2 (W-1 signup visit), AU-3, AU-4
                                   │         └─► D-3 deletion ──► WEB-2
                                   │
                                   ├─► W-3 redeem ──► WEB-3
                                   │         ├─► LR-1 points ──► LR-2 referrals ──► WEB-7
                                   │         └─► W-5 stats ──► WEB-6   (also needs WEB-4)
                                   │
                                   └─► A-1 email OTP ──► WEB-4 ──► WEB-5, WEB-6, WEB-8 shop QR

O-1 logs and O-2 deep health — parallel after W-0 (O-2 also needs CH-1).
S-1 → S-2 → S-3 (smoke uses O-2) — parallel; required before v1 is shippable.
V-1 → V-2 (bump script, changelog, tags) and V-3 (runtime version) — parallel; required before the first public release.
SITE-1 landing — done (live at tableback.dev).
```

Suggested sequence if one person is building: **CH-1 → W-1 → WEB-1 → W-2 → D-1 → D-2 → D-3 → WEB-2 → W-3 → WEB-3 → LR-1 → A-1 → WEB-4 → CH-3 → CH-4 → W-4 → WEB-5 → W-5 → WEB-6 → AU-1 → AU-2 → AU-3 → AU-4 → LR-2 → WEB-7 → WEB-8 → CH-2 → O-1 → O-2 → S-1 → S-2 → S-3 → V-1 → V-2 → V-3**.

## Later (after v1)

```text
W-6 locations ──► WEB-10, M-4
AU-2 ──► W-7 review insight ──► WEB-11
AU-2..4 ──► AU-5 settings ──► WEB-14
CH-5 SES
CH-6 SMS / CH-7 WhatsApp ──► WEB-12, AU-6
D-4 export ──► WEB-13
D-5 retention  [maybe]
LR-3 tiers ──► WEB-15
LR-4 deeper referrals
A-2 staff ──► WEB-17
A-3 passkeys
CH-8 owner-push send path ──► M-5, WEB-16 [maybe]
M-0 ──► M-1 (A-1) ──► M-2 (W-3) ──► M-3 ──► M-4, M-5
S-4 upgrade, S-5 backup, S-6 secrets rotation
O-3 error hook, O-4 delivery metrics, O-5 audit log
LOC-1 messages  ∥  LOC-2 web UI  ──► LOC-3 mobile UI
SITE-1 (done) ──► SITE-2 docs site ──► SITE-3 changelog
V-4 npm publish  [maybe]
CL-1 org model ──► CL-2 hosted entry ──► CL-3 tenant provisioning ──► CL-4 usage and exit
CL-11 single codebase ──► CL-10 cloud runtime ──► CL-2, CL-3, CL-7
CL-5 BYO mail/SMS  ∥  CL-6 self-host stays first  ∥  CL-7 abuse  ∥  CL-8 terms  ∥  CL-9 support
```

## Old IDs

Nothing was dropped. The first roadmap used `T-` / `L-`. The second used a smaller set of `W-` / `WEB-` / `M-` / `S-` numbers; several of those IDs were then moved or compacted.

| Oldest | Intermediate (if any) | Now                                                                     |
| ------ | --------------------- | ----------------------------------------------------------------------- |
| T-0    | W-0, WEB-0            | W-0, WEB-0                                                              |
| T-1    | W-1, WEB-1            | W-1, WEB-1                                                              |
| T-2    | W-2, WEB-2            | W-2 (list), D-1 (unsubscribe), D-2 (suppression), D-3 (deletion), WEB-2 |
| T-3    | W-3, WEB-3            | W-3, WEB-3, LR-1 (points ledger)                                        |
| T-4    | W-4, WEB-4            | A-1, WEB-4                                                              |
| T-5    | W-5, WEB-5            | W-4 (broadcast API), WEB-5, CH-1 / CH-4 (headers, rate limits)          |
| T-6    | W-6, WEB-6            | W-5, WEB-6                                                              |
| T-7    | W-7                   | AU-1 (scheduler), AU-2 (review), AU-3 (birthday), AU-4 (expiry)         |
| T-8    | W-8, WEB-7            | LR-2, WEB-7                                                             |
| T-9    | S-1                   | S-1 (script), S-2 (Deploy button), S-3 (smoke)                          |
| L-1    | M-0..M-3              | M-0, M-1, M-2, M-3                                                      |
| L-2    | W-11, WEB-12          | CH-6, CH-7, WEB-12, AU-6                                                |
| L-3    | W-9, WEB-10, M-4      | W-6, WEB-10, M-4                                                        |
| L-4    | W-10, WEB-11          | W-7, WEB-11                                                             |
| L-5    | W-12, WEB-13, S-2     | D-4, WEB-13, S-4, S-5                                                   |
| —      | W-13, WEB-14          | AU-5, WEB-14                                                            |
| —      | W-14, WEB-15          | LR-3, WEB-15                                                            |
| —      | W-15, WEB-9           | LOC-1, LOC-2 (LOC-3 is new, mobile)                                     |
| —      | WEB-8                 | WEB-8 (shop setup and QR)                                               |
| —      | WEB-16, M-5           | CH-8, WEB-16, M-5                                                       |
| —      | —                     | A-2 / A-3 / WEB-17 (staff, passkeys)                                    |
| —      | —                     | O-1..O-5, SITE-1..SITE-3, D-5, LR-4, CH-2, CH-3, CH-5, S-6              |
| —      | —                     | V-1..V-3 (V-4 is maybe: npm publish)                                    |
