# AGENT.md — Tableback

Coding agents: start here.

**Read the [charter](./maintainer/agents/charter.md) first** — the product idea, principles and decisions that must not drift. For work, open [`maintainer/phases/focus.md`](./maintainer/phases/focus.md) next.

## Layout

| Path               | Role                                                         |
| ------------------ | ------------------------------------------------------------ |
| `apps/worker`      | The single backend (Hono on Cloudflare Workers, D1).         |
| `apps/web`         | Vite + React app for Cloudflare Pages.                       |
| `apps/landing`     | Static Vite site (HTML + CSS, no React) for tableback.dev.   |
| `packages/*`       | `@tableback/contract`, `@tableback/db`, `@tableback/mailer`. |
| `docs/`            | End-user docs: self-hosting, privacy.                        |
| `maintainer/`      | Control plane: agents, phases, shipped.                      |
| `maintainer/temp/` | Scratch, **gitignored**.                                     |

## Rules

1. Touch only the apps and packages that exist. Do not invent others. Adding one means updating [`maintainer/agents/architecture.md`](./maintainer/agents/architecture.md) first.
2. `maintainer/*` is the control plane, not product code.
3. Read the [charter](./maintainer/agents/charter.md), then [`architecture.md`](./maintainer/agents/architecture.md), [`rules.md`](./maintainer/agents/rules.md) and [`git.md`](./maintainer/agents/git.md).
4. Work starts at [`maintainer/phases/focus.md`](./maintainer/phases/focus.md) (Now, Next, and every phase). Build order and the old-ID map: [`roadmap.md`](./maintainer/phases/roadmap.md).
5. **Do not commit or push unless the user explicitly asks.**

## Commands

```bash
pnpm install
pnpm verify        # typecheck, lint, test, build
pnpm lint:fix      # Biome check with fixes
```

pnpm on a box where Corepack's default cache is read-only: `export COREPACK_HOME=<writable dir>`.
