# Agent rules — Tableback

1. Read [`charter.md`](./charter.md) before proposing features. Anything that breaks a charter invariant needs the owner's explicit OK and a new dated entry in the charter's decisions log.
2. Touch only **authorized** surfaces listed in [`architecture.md`](./architecture.md).
3. `maintainer/*` is the control plane, not product code. `maintainer/temp/` is scratch and gitignored.
4. Keep [`../phases/focus.md`](../phases/focus.md) at **max 3** active slices.
5. Prefer small verified steps: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` (or `pnpm verify`).
6. **Tests first for product code.** Colocate `<logic>.test.ts` next to `<logic>.ts`.
7. **Do not commit or push unless the user explicitly asks.** See [`git.md`](./git.md).
8. Secrets never go in git, logs, docs or client bundles. Only `.dev.vars.example` with placeholders is tracked.
9. **Consent is not optional.** No marketing send without recorded opt-in, no message without an unsubscribe link, no review gating.
10. Every tenant-owned table and query carries `business_id`.
11. Standing docs (`agents/`, `docs/`, `AGENT.md`) describe how things are, not what is active or next. Status and the phase list live in [`../phases/focus.md`](../phases/focus.md); the critical path and old-ID map in [`../phases/roadmap.md`](../phases/roadmap.md); landed work in [`../shipped/`](../shipped/README.md).
