# Agent Dojo

An interactive showcase of 4 canonical AI agent architectures — **Pipeline**,
**Router**, **Reflection**, and **Orchestrator-Workers** — each running for
real against a local LLM and a Postgres/pgvector-backed dataset of anime
metadata. No mocked responses: every demo run hits a live FastAPI backend
that drives an actual LangGraph agent graph against Ollama.

## Screenshots

|                                                                     |                                                     |
| ------------------------------------------------------------------- | --------------------------------------------------- |
| ![Landing page](docs/screenshots/landing-page.png)                  | ![Pipeline](docs/screenshots/demo-pipeline.png)     |
| **Landing** — the 4 patterns at a glance                            | **Pipeline** — fetch → filter → rank → summarize    |
| ![Router](docs/screenshots/demo-router.png)                         | ![Reflection](docs/screenshots/demo-reflection.png) |
| **Router** — classify a title, dispatch to a specialist agent       | **Reflection** — draft → critique → revise loop     |
| ![Orchestrator-Workers](docs/screenshots/demo-orchestrator.png)     |                                                     |
| **Orchestrator-Workers** — parallel workers fanned in to one report |                                                     |

## How it works

```
apps/web (Next.js)  →  apps/backend (FastAPI)  →  LangGraph pattern graphs  →  Ollama (local LLM)
                                               ↘  Postgres + pgvector (seeded from AniList)
```

Each pattern is a small LangGraph graph exposed as a streaming HTTP endpoint:

- **Pipeline** — a fixed linear chain: fetch titles by genre, filter by score, rank, then an LLM writes a digest.
- **Router** — classifies a matched title by genre, then dispatches to a genre-specific specialist agent for a recommendation.
- **Reflection** — an LLM drafts a blurb, critiques its own draft, then revises it, bounded to a fixed number of iterations.
- **Orchestrator-Workers** — genre, score, and synopsis workers run concurrently against a matched title, then their outputs are compiled into one report.

## Tech stack

**Backend** (`apps/backend`) — FastAPI, LangGraph + LangChain (via
`langchain-ollama`), SQLAlchemy (async) over Postgres with pgvector,
Alembic migrations, [`uv`](https://docs.astral.sh/uv/) for dependency
management.

**Web** (`apps/web`) — Next.js 16 (App Router), React 19, Tailwind CSS v4,
next-intl (English/Spanish), TanStack Query, Motion, react-markdown, served
with [Bun](https://bun.sh).

**Infra** — Postgres/pgvector and Ollama run via Docker Compose;
Ollama serves `qwen2.5:14b-instruct` (chat) and `nomic-embed-text`
(embeddings) locally.

## Quick start

Two apps, two terminals. Full details, configuration, and troubleshooting
live in each app's own README — this is just the shortest path to running
both.

**Backend** — [`apps/backend/README.md`](apps/backend/README.md)

```bash
cd apps/backend
make install && cp .env.example .env
make up && make migrate
make dev   # → http://localhost:8000
```

**Web** — [`apps/web/README.md`](apps/web/README.md)

```bash
cd apps/web
cp .env.example .env
bun install
bun dev    # → http://localhost:3000
```

The web app has no fallback data — start the backend (with Postgres and
Ollama up, and the media table seeded via `make seed`) before running demos
at [http://localhost:3000/demo](http://localhost:3000/demo).

## Project layout

- `apps/backend/` — the FastAPI service and agent pattern graphs. See [`apps/backend/README.md`](apps/backend/README.md).
- `apps/web/` — the Next.js landing page and demo canvas. See [`apps/web/README.md`](apps/web/README.md).

## Further reading

- [`apps/backend/README.md`](apps/backend/README.md) — backend setup, commands, and configuration.
- [`apps/web/README.md`](apps/web/README.md) — web setup, project structure, and environment variables.
