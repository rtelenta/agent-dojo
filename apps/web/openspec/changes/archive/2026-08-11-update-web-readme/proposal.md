## Why

`apps/web/README.md` is still the unedited `create-next-app` boilerplate (npm/yarn/pnpm run commands, generic "Getting Started", no mention of what this app actually is). It doesn't reflect the real project: this is the Agent Dojo landing + `/demo` canvas showcasing 4 AI agent patterns against a real FastAPI backend, uses `bun` as the package manager, needs `NEXT_PUBLIC_BACKEND_URL` pointed at a running backend to work, and follows an `openspec`-driven workflow for changes. A contributor (or future agent) reading the README today gets none of that and would need to reverse-engineer it from source.

## What Changes

- Rewrite `apps/web/README.md` to describe: what the app is (Agent Dojo — landing page + `/demo` canvas for 4 AI agent patterns run against a live backend), prerequisites (the `apps/backend` FastAPI service must be running), setup and run commands using `bun` (matching `package.json`'s `packageManager`), the `NEXT_PUBLIC_BACKEND_URL` env var and its default, project structure pointers (`app/`, `features/<pattern>/`, `components/`, `utils/`, `messages/` for i18n), and a pointer to the `openspec/` workflow used for planning changes.
- Remove the generic create-next-app boilerplate content (npm/yarn/pnpm variants, Vercel deploy button, "Learn More" links) that doesn't apply to how this project is actually run.

## Capabilities

### New Capabilities
- `project-readme`: Establishes what `apps/web/README.md` must document — app purpose, setup/run instructions, backend dependency, and pointers to further docs (openspec, `design/HANDOFF.md`) — so it stays a reliable onboarding entry point.

### Modified Capabilities
(none)

## Impact

- Docs only: `apps/web/README.md`.
- No code, spec, or behavior changes to the app itself.
