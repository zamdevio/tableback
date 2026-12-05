# Agent rules — Tableback

1. Touch only **authorized** surfaces listed in [`architecture.md`](./architecture.md).
2. `maintainer/*` is the control plane, not product code. `maintainer/temp/` is scratch and gitignored.
3. Keep [`../phases/focus.md`](../phases/focus.md) at **max 3** active slices.
4. Prefer small verified steps: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` (or `pnpm verify`).
5. **Tests first for product code.** Colocate `<logic>.test.ts` next to `<logic>.ts`.
6. **Do not commit or push unless the user explicitly asks.** See [`git.md`](./git.md).
7. Secrets never go in git, logs, docs or client bundles. Only `.dev.vars.example` with placeholders is tracked.
8. **Consent is not optional.** No marketing send without recorded opt-in, no message without an unsubscribe link, no review gating.
9. Every tenant-owned table and query carries `business_id`.
10. Standing docs (`agents/`, `docs/`, `AGENT.md`) describe how things are, not what is active or next. Status lives in [`../phases/focus.md`](../phases/focus.md) and [`../phases/roadmap.md`](../phases/roadmap.md); landed work in [`../shipped/`](../shipped/README.md).
