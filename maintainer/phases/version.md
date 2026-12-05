# Versioning

How Tableback is versioned, tagged, and released. Operators deploy a self-hosted copy that real restaurant owners and their customers will rely on, so bumps must be deliberate and in place before the first public release.

**Goal.** A single, consistent product version across the monorepo, a changelog an operator can follow, and a documented way to tag a GitHub release — without silent breaking changes.

**Scope.** Semver rules, which workspaces are private versus published, one bump script, git tags and GitHub releases, and how the apps expose the product version. Upgrade runbooks live in [`setup.md`](./setup.md) S-4. The public changelog on tableback.dev is [`site.md`](./site.md) SITE-3. This phase does not publish to npm and does not auto-deploy.

Entry: [`focus.md`](./focus.md). Build order: [`roadmap.md`](./roadmap.md). Product: [`../agents/charter.md`](../agents/charter.md). Tags and publishes are owner-asked only: [`../agents/git.md`](../agents/git.md).

Prefixes are `V-`. Tags: **[v1]**, **[later]**, **[maybe]**.

**Before the first public release.** Versioning, upgrade notes, and migration safety have to exist before operators are invited to run Tableback in a real shop. No silent breaking changes. After `1.0.0`, public interfaces get a deprecation window before removal.

---

## Current state

The root package `tableback` and every workspace package are `"private": true` at `0.0.0`:

| Package               | Role                                 | Published?                     |
| --------------------- | ------------------------------------ | ------------------------------ |
| `tableback` (root)    | Product version source               | No                             |
| `@tableback/contract` | Shared API schemas and client        | No — private workspace package |
| `@tableback/db`       | Drizzle schema and D1 migrations     | No — private workspace package |
| `@tableback/mailer`   | Mailer / TextSender adapters         | No — private workspace package |
| `@tableback/worker`   | Deployable Worker                    | No — not an npm package        |
| `@tableback/web`      | Deployable Pages app (operator shop) | No — not an npm package        |
| `@tableback/landing`  | Deployable Pages app (project site)  | No — not an npm package        |

There is no Changesets config, no release-please / semantic-release tooling, no `CHANGELOG.md`, no `scripts/` directory, and no git tags. CI (`.github/workflows/ci.yml`) only runs `pnpm verify` on `main` and pull requests, with `contents: read`. Packages are consumed as TypeScript source ([`architecture.md`](../agents/architecture.md)). Operators clone the monorepo and deploy it as a unit. D1 migrations are numbered SQL files in `packages/db/drizzle`, applied with `pnpm db:migrate:local` / `pnpm db:migrate:remote`.

---

## Policy

### What is versioned

- **Product version.** One lockstep `X.Y.Z` on the root `package.json` and every `apps/*` and `packages/*` `package.json`. Git tags it as `vX.Y.Z`. This is the number operators see.
- **Apps** (`worker`, `web`, `landing`) are deployables, not npm packages. They carry the same product version. The worker reports it at runtime (V-3); web and landing may show it. A Pages or Workers deployment is not itself a semver artifact.
- **Libraries** (`contract`, `db`, `mailer`) stay private under the `@tableback` npm scope and are versioned in lockstep so the tree has one number. Do not `npm publish` them unless the owner later decides a package should be a public library (V-4).
- **D1 migrations** stay drizzle-numbered SQL. They are not independently semver'd. A release that ships a migration must say so in the changelog. If the operator must act (apply, back up first) or a previous worker cannot keep running against the new schema, that release follows the breaking-change rule below.

### When to bump

**Major** — after `1.0.0`. During `0.x`, the same changes bump the _minor_ and must still carry a BREAKING changelog section and upgrade notes (see Pre-1.0):

- Breaking `@tableback/contract` or HTTP API changes (`/api/v1/…`).
- D1 schema migrations that need operator action, or that are not backward-compatible with a still-running previous worker.
- Env or config changes self-hosters must make (new required vars, renamed secrets, wrangler shape).
- Breaking changes to the mailer provider interface.
- Changes to customer-data or consent behaviour (collection, wording-version handling, unsubscribe, deletion).

**Minor.** Backward-compatible features.

**Patch.** Backward-compatible fixes.

### Pre-1.0 and `1.0.0`

The tree is at `0.0.0`. Stay on `0.y.z` until the first public release. During `0.x`, minor and patch work as above; breaking changes bump minor, never silently. **`1.0.0` is the first public stable release:** the shippable v1 (including [`setup.md`](./setup.md) S-1–S-3 and this phase) is done, and the owner is ready to invite operators to run it in production. After `1.0.0`, breaking changes bump major, and a public interface is deprecated for at least one minor release (or a stated period) before it is removed.

### Tooling

**Proposal. The next agent should sharpen this.**

Recommended: a lockstep bump via a small `scripts/version.ts`. Not Changesets, and not a bare `pnpm -r exec npm version`.

```bash
pnpm version:bump -- <major|minor|patch|x.y.z>
```

The script updates, and only these:

- the `version` field in the root `package.json` and every workspace `package.json` (same value)
- `CHANGELOG.md` at the repo root (Keep a Changelog: Added / Changed / Fixed / Breaking, plus an Upgrade section when the operator must do something — migrate, set a var, back up first)

It does not commit, tag, push, publish to npm, or deploy. Those happen only when the owner explicitly asks ([`git.md`](../agents/git.md)).

After a reviewed bump, the release sequence is: commit (for example `chore: release vX.Y.Z`), annotated tag `git tag -a vX.Y.Z -m "vX.Y.Z"`, push the commit and the tag, then `gh release create vX.Y.Z` with notes taken from that changelog entry. A CI workflow on tag push `v*` may create the GitHub release; it must not npm-publish or deploy. Self-hosters upgrade by following [`docs/self-hosting.md`](../../docs/self-hosting.md) and, once it exists, S-4. SITE-3 publishes the same changelog at a stable URL on tableback.dev.

Rationale: operators deploy one monorepo, every package is already private, and there is no release toolchain to extend. Changesets is aimed at independent npm publishes. `pnpm -r exec npm version` can skip a workspace and does not write a changelog.

---

## v1

### V-1  Bump script and changelog  · [v1]

**Depends on:** nothing (can proceed in parallel with product slices). A first public release should not be called done without V-1, V-2, and V-3.
**Unlocks:** V-2, V-3, V-4 (maybe).
**Done when:** `pnpm version:bump -- <major|minor|patch|x.y.z>` writes the same version to the root and every workspace `package.json`, and prepends a `CHANGELOG.md` entry. A dry run (or a test) proves the versions stay equal and that the script does not commit, tag, or push. The command is documented for maintainers. Existing packages remain `"private": true`.

### V-2  Tags and GitHub releases  · [v1]

**Depends on:** V-1.
**Unlocks:** nothing in v1 (SITE-3 can link to the GitHub release and the changelog).
**Done when:** The maintainer path is documented end to end: commit the bump, create an annotated tag `vX.Y.Z`, push only when the owner asks, and open a GitHub release whose notes come from that changelog entry (`gh release create` and/or a CI workflow on tag push `v*`). The workflow, if added, has no npm publish and no deploy step. [`git.md`](../agents/git.md) still holds: no tags, releases, or publishes unless asked.

### V-3  Product version surface  · [v1]

**Depends on:** V-1.
**Unlocks:** nothing (S-3 / O-2 may show the version in smoke or health output).
**Done when:** The running worker reports the product version without leaking secrets — preferably a `version` field on the existing `GET /health` payload (see [`observability.md`](./observability.md) O-2), or a sibling such as `GET /version` if health should stay minimal. The value is the bumped package version, not a hand-edited string. `apps/web` and `apps/landing` can show the same version (for example in a footer) from that same source.

---

## Maybe

### V-4  Publish a workspace package to npm  · [maybe]

**Depends on:** V-1, V-2, and an explicit owner decision that a library (most likely `@tableback/contract`) should be consumed outside this repo.
**Unlocks:** nothing.
**Done when:** The publish path is documented, packages that stay private cannot be published by accident, and self-host remains install-from-the-repo, not install-from-npm, as the primary path. Independent per-package versions (Changesets or similar) are only reconsidered if a published library must actually move on its own.
