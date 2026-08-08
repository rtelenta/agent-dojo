## Why

The backend currently has no runnable code — only `openspec/` planning scaffolding. Every pattern change (Pipeline, Router, Reflection, Orchestrator) needs a working FastAPI service, settings, DB connectivity, and local infra to build on. This change lays down that shell so the first pattern change can start from a runnable project instead of an empty one.

## What Changes

- Add `pyproject.toml` + `uv.lock` (Python 3.12+, managed via `uv`) with the stack from `config.yaml`: FastAPI, Uvicorn, LangGraph, LangChain (`langchain-ollama`), SQLAlchemy 2.0 async + `asyncpg`, `pgvector`, Alembic, `pydantic-settings`, `ruff`
- Create `app/core/` and `app/db/` with their real implementation modules (no empty `__init__.py` placeholders — Python 3.3+ implicit namespace packages make them unnecessary). `app/ingestion/`, `app/media/`, and `app/patterns/{pipeline,router,reflection,orchestrator}/` are **not** pre-created here — they're empty until their own first change adds real content, per `config.yaml`
- `app/core/config.py`: `pydantic-settings` for Ollama URL, DB URL, CORS origins, all overridable via env
- `app/core/app.py`: FastAPI app factory wiring CORS middleware (origins from settings) and a `/health` endpoint
- `app/db/session.py`: async SQLAlchemy engine/session setup; Alembic scaffolding (`alembic.ini`, `migrations/env.py`) with an initial revision that enables the `vector` extension
- `docker-compose.yml` at the project root running `pgvector/pgvector:pg16`
- `.env.example`, `ruff` config, and a README covering local setup (`uv sync`, `docker compose up`, `ollama pull ...`, `uv run uvicorn ...`)

## Capabilities

### New Capabilities
- `core-infra`: app bootstrap — settings, CORS, `/health` endpoint, async DB engine/session, Alembic + pgvector extension setup, local Docker Postgres infra

### Modified Capabilities
(none — no existing specs yet)

## Impact

New files only, under `app/core/`, `app/db/`, and project root (`pyproject.toml`, `docker-compose.yml`, `.env.example`, `README.md`). No frontend-facing contract is touched — no pattern or media endpoints exist yet, only `/health`. No breaking changes; this is the foundation every subsequent change builds on.

## Non-goals

- No pattern graphs (Pipeline/Router/Reflection/Orchestrator) — those folders aren't created until their own first change
- No AniList ingestion or seed script — `app/ingestion/` isn't created until that change
- No media/catalog endpoint — `app/media/` isn't created until that change
- No automated test suite — this project doesn't maintain one (see `config.yaml`)
- No empty `__init__.py` placeholders — not needed with Python 3.3+ namespace packages
- No authentication (out of scope for this whole project)
- No deployment/hosting target (open question per `config.yaml`)
- No decision on plain-text vs full AI SDK data-stream protocol (nothing streams yet)
