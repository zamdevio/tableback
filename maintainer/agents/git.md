# Git — Tableback

## 1. Never surprise the user

- **Do not commit** unless the user explicitly asks.
- **Do not push** unless the user explicitly asks.
- **Do not** create tags, open PRs or publish unless asked.

## 2. Gates before commit

1. Inspect `git status` and `git diff`.
2. Exclude secrets and `maintainer/temp/`.
3. Run `pnpm verify` when the change warrants it.
4. One logical change set per commit.

Before a push: confirm branch and remote. Never force-push `main`.

## 3. Conventional commits

Author on this repo: `zamdevio <me@zamdev.io>`.

```text
<type>(optional-scope): <short imperative summary>
```

**Types:** `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `build`.
**Scopes:** `worker`, `web`, `landing`, `contract`, `db`, `mailer`, `docs`, `maintainer`, `ci`.
