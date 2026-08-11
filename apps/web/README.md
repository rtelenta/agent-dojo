# Agent Dojo — Web

A landing page and interactive `/demo` canvas that showcase 4 canonical AI agent architectures — **Pipeline**, **Router**, **Reflection**, and **Orchestrator-Workers** — each run live against a real backend and a real language model, using anime metadata as the sample domain.

## Prerequisites

This app has no built-in fallback data — it calls a real backend for every demo run. Before starting the dev server, get the FastAPI backend (`apps/backend`) running; see [`apps/backend/README.md`](../backend/README.md) for setup.

## Getting Started

This project uses [Bun](https://bun.sh) as its package manager (pinned via `packageManager` in `package.json`).

```bash
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page, and [http://localhost:3000/demo](http://localhost:3000/demo) for the pattern canvas.

Other scripts:

```bash
bun run build   # production build
bun run start   # run a production build
bun run lint    # eslint
```

### Backend URL

The web app talks to the backend over `NEXT_PUBLIC_BACKEND_URL`, defaulting to `http://127.0.0.1:8000` if unset (see `utils/backendApi.ts`). Copy `.env.example` to `.env` (or use an `.env.local` file) and adjust it if the backend runs elsewhere:

```bash
cp .env.example .env
```

## Project Structure

- `app/` — Next.js App Router routes (`/`, `/demo`) and layout.
- `features/<pattern>/` — per-pattern UI: `components/` (tab + diagram) and `hooks/` (the `use<Pattern>Run` hook driving that pattern's backend calls and trace log), plus `features/landing/` and `features/demo/` for the shared shell.
- `components/` — shared, pattern-agnostic UI (pattern nodes, avatars, Markdown rendering, etc.).
- `utils/` — shared helpers, including `backendApi.ts` (the typed client for the FastAPI backend).
- `messages/` — i18n strings (`en.json`, `es.json`) consumed via `next-intl`.

## Further Reading

- [`design/HANDOFF.md`](./design/HANDOFF.md) — the original design handoff (visual/interaction spec for the landing page and demo canvas).
- [`apps/backend/README.md`](../backend/README.md) — backend setup and API reference.
- [`openspec/`](./openspec) — this project's change-planning workflow. Run `openspec status` to see active changes, or use the `/opsx:propose`, `/opsx:apply`, and `/opsx:archive` commands to plan and implement new changes.
