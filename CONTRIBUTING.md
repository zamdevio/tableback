# Contributing to Tableback

Thanks for stopping by! Tableback is a free, self-hostable customer-retention tool for restaurants and cafes. A guest scans a table QR code, joins with a short form and gets a reward, and the owner can bring them back with friendly, opt-in messages. Self-hosting on Cloudflare's free tier is the primary path, and every restaurant owns its own data. An optional later cloud-managed tier is planned in [`maintainer/phases/cloud/`](./maintainer/phases/cloud/).

## Run it locally

You need Node 22+ and pnpm (Corepack is the easiest way: `corepack enable`).

```bash
git clone https://github.com/zamdevio/tableback.git
cd tableback
pnpm install

# Worker env (never commit real values)
cp apps/worker/.dev.vars.example apps/worker/.dev.vars
# set OWNER_API_TOKEN (openssl rand -hex 32); keep MAIL_PROVIDER=console to log mail instead of sending

pnpm db:migrate:local   # create the local D1 database
pnpm worker:dev         # API via wrangler dev
pnpm web:dev            # web app via Vite, in a second terminal
pnpm landing:dev        # project site via Vite, http://localhost:5174
```

Before you open a pull request, run `pnpm verify`. It runs typecheck, lint, tests and build, which is the same as CI.

## Where the plan lives

All the work is planned in `maintainer/phases/`. Start with **`focus.md`**. It shows what's being built now, what's next, and every phase with its current state. Each phase doc, such as `worker.md`, `web.md` or `channels.md`, is split into small slices, and every slice has _Depends on_, _Unlocks_ and _Done when_. `maintainer/agents/charter.md` explains what Tableback is (and isn't), so read it before proposing a new feature.

## Picking up a slice

1. Choose a slice whose dependencies are done, and comment on (or open) an issue so nobody doubles up.
2. Branch from `main`, named after the slice, for example `w-1-signup-offers` or `web-1-qr-form`.
3. Keep pull requests small, one slice or less, and meet that slice's _Done when_.
4. Match the existing style. Biome formats and lints (`pnpm lint:fix`), the API contract lives in `packages/contract`, and tests sit next to the code.
5. Use conventional commits: `feat(worker): ...`, `fix(web): ...`, `docs: ...`.
6. Never commit secrets, `.dev.vars` or your own D1 database ID.

## Talk to us

Questions, ideas and bug reports all go in **GitHub Issues**. If you're unsure whether something fits, open an issue first. It's quicker than a pull request that has to change direction.

By contributing you agree your work is licensed under the project's [AGPL-3.0](./LICENSE) licence.
