## Context

`apps/web/README.md` is unedited `create-next-app` output. The project has since grown into: a landing page + `/demo` canvas (4 agent-pattern tabs), a real FastAPI backend dependency (`apps/backend`, its own README) reached via `NEXT_PUBLIC_BACKEND_URL` (default `http://127.0.0.1:8000`), `bun` as the package manager (`package.json`'s `packageManager` field), `next-intl` i18n (`messages/en.json`, `messages/es.json`), and an `openspec/`-driven change workflow. None of this shows up in the README. This is a documentation-only change — no design decisions with real trade-offs, but the schema requires this artifact before `tasks`.

## Goals / Non-Goals

**Goals:**
- README accurately reflects how to actually run this app today (bun, backend dependency, env var).
- README orients a new contributor/agent to the project's shape (what it is, where things live) without becoming exhaustive documentation.
- Link out to existing deeper docs (`apps/backend/README.md`, `design/HANDOFF.md`, `openspec/`) rather than duplicating their content.

**Non-Goals:**
- No new documentation files, no CONTRIBUTING.md, no API docs.
- No change to `.env.example` or actual env handling — just document what already exists in `utils/backendApi.ts`.
- No restructuring of the codebase to match the doc — doc follows code, not the reverse.

## Decisions

**1. Single README rewrite, not a docs/ directory.** The project is small enough (one Next.js app) that a single README covering purpose, setup, structure, and pointers is sufficient — matches the existing pattern (`apps/backend/README.md` is also a single file).

**2. Document `bun` as the primary/only run path, not multi-package-manager instructions.** `package.json` pins `"packageManager": "bun@1.3.3"` and the repo's `bun.lock` is the committed lockfile — showing npm/yarn/pnpm alternatives (as create-next-app's template does) would be misleading since those aren't actually supported/tested here.

**3. State the backend dependency explicitly with the env var and its default**, since running `/demo` without a reachable backend now fails at runtime (no mock fallback exists after `connect-patterns-to-backend`) — this is the single most important non-obvious fact for someone trying to run the app.

## Risks / Trade-offs

- [README could drift from reality again as the app evolves] → Out of scope to prevent structurally in this change; keeping it concise (pointers over duplicated detail) reduces how much of it can go stale.
