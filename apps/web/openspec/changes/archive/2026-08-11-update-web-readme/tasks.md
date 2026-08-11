## 1. Rewrite README

- [x] 1.1 Write an intro section describing the app: Agent Dojo — landing page + `/demo` canvas demonstrating 4 AI agent patterns (Pipeline, Router, Reflection, Orchestrator) run against a real backend
- [x] 1.2 Write a "Prerequisites" section noting the FastAPI backend (`apps/backend`) must be running, linking to `apps/backend/README.md`
- [x] 1.3 Write a "Getting Started" section with `bun install` / `bun dev` (and `bun run build` / `bun run lint`), matching `package.json`'s scripts and pinned `packageManager`, removing the npm/yarn/pnpm alternatives
- [x] 1.4 Document the `NEXT_PUBLIC_BACKEND_URL` env var (purpose, default `http://127.0.0.1:8000`)
- [x] 1.5 Add a brief "Project Structure" pointer section (`app/`, `features/<pattern>/`, `components/`, `utils/`, `messages/`)
- [x] 1.6 Add links to `design/HANDOFF.md` and the `openspec/` workflow (`openspec status`, `/opsx:propose` etc.) for further context
- [x] 1.7 Remove the generic create-next-app boilerplate (Vercel deploy button, "Learn More" links, multi-package-manager instructions) that no longer applies

## 2. Verification

- [x] 2.1 Re-read the rewritten README end to end and confirm every command shown (`bun install`, `bun dev`, etc.) matches `package.json`'s actual scripts
- [x] 2.2 Confirm the linked paths (`apps/backend/README.md`, `design/HANDOFF.md`) exist
