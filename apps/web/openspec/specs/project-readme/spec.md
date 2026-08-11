# project-readme

## Purpose

The `project-readme` capability covers `apps/web/README.md`: it must describe the actual app (a landing page plus a `/demo` canvas demonstrating 4 AI agent patterns run against a real backend), document setup/run commands using the project's actual tooling (`bun`), state the backend dependency, and link out to deeper docs instead of duplicating them. This capability was created by the `update-web-readme` change.

## Requirements

### Requirement: README describes the project
`apps/web/README.md` SHALL describe what the app is (a landing page plus a `/demo` canvas demonstrating 4 AI agent patterns — Pipeline, Router, Reflection, Orchestrator — run against a real backend) rather than generic `create-next-app` boilerplate.

#### Scenario: Reader understands the app's purpose from the README alone
- **WHEN** a new contributor reads `apps/web/README.md` without opening any other file
- **THEN** they can state what the app does and which 4 patterns it demonstrates

### Requirement: README documents setup and run commands using the project's actual tooling
`apps/web/README.md` SHALL document install/dev/build/lint commands using `bun` (matching `package.json`'s pinned `packageManager`), not generic npm/yarn/pnpm/bun alternatives.

#### Scenario: Following the README's commands runs the app
- **WHEN** a contributor runs the install and dev commands shown in the README
- **THEN** the commands are `bun`-based and match the scripts defined in `package.json`

### Requirement: README documents the backend dependency
`apps/web/README.md` SHALL state that the app requires the FastAPI backend (`apps/backend`) to be running and reachable, name the `NEXT_PUBLIC_BACKEND_URL` environment variable and its default value, and note that pattern demos will fail without a reachable backend.

#### Scenario: Reader knows why the demo doesn't work without extra setup
- **WHEN** a contributor reads the README before running `/demo` for the first time
- **THEN** they learn they need the backend running and which env var controls its URL

### Requirement: README points to deeper docs instead of duplicating them
`apps/web/README.md` SHALL link to `apps/backend/README.md` (backend setup), `design/HANDOFF.md` (design reference), and the `openspec/` change workflow, rather than duplicating their content inline.

#### Scenario: Reader finds backend setup instructions via a link, not a copy
- **WHEN** a contributor needs to set up the backend
- **THEN** the web README links to `apps/backend/README.md` rather than re-explaining backend setup
