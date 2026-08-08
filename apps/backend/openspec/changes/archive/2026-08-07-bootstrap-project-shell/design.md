## Context

The backend has no code yet — only `openspec/` planning artifacts. This is the first change in the project, so it fixes several project-wide conventions (settings, app factory shape, DB session pattern, migration setup) that every later pattern change will build on. No pattern graphs, ingestion, or media endpoints exist yet, so this design covers only infra: app bootstrap, config, DB connectivity, and local Docker/Alembic wiring.

## Goals / Non-Goals

**Goals:**
- A `uv run uvicorn app.core.app:app` startable service with CORS and a `/health` endpoint
- A settings object (`pydantic-settings`) that reads Ollama URL, DB URL, and CORS origins from env, with sane local defaults
- An async SQLAlchemy engine/session and an Alembic setup that can enable `pgvector` and run future model migrations
- A `docker-compose.yml` that brings up Postgres with `pgvector` in one command
- `app/core/` and `app/db/` established with their real implementation modules — the only folders this change creates, since they're the only ones with actual content

**Non-Goals:**
- No pattern graph implementations (Pipeline/Router/Reflection/Orchestrator) — `app/patterns/*/` isn't created until each pattern's own first change
- No AniList ingestion client or seed script — `app/ingestion/` isn't created until that change
- No media/catalog endpoint or repository — `app/media/` isn't created until that change
- No SQLAlchemy models beyond what's needed to prove the pgvector extension migration works (no domain tables yet)
- No streaming endpoint or AI SDK protocol decision — `/health` is plain JSON, not a stream
- No automated test suite — this project doesn't maintain one (see `config.yaml`)

## Decisions

**App factory pattern (`app/core/app.py: create_app()`)** — a factory function rather than a module-level `app` instance, so tests can construct isolated app instances with overridden settings. `app/main.py` (or equivalent uvicorn entrypoint) calls `create_app()` for the ASGI app uvicorn serves.

**CORS via settings, not hardcoded** — `Settings.cors_origins: list[str]` (env `CORS_ORIGINS`, comma-separated), defaulting to `["http://localhost:3000"]` for local Next.js dev. Wired into `CORSMiddleware` inside `create_app()`. Rationale: the frontend origin will differ between local dev and any future deploy; hardcoding it would break the moment that changes, and this project explicitly defers the deployment-target decision.

**DB session as async dependency, not global** — `app/db/session.py` exposes an async engine built from `Settings.database_url` and an `async_sessionmaker`; a `get_db()` FastAPI dependency yields a session per-request. Chosen over a module-level session to keep tests able to swap in a test DB/engine.

**Alembic over `Base.metadata.create_all()`** — `config.yaml` calls out Alembic explicitly for schema changes (pattern tables, embeddings columns are coming). Setting it up now, with a single revision that just runs `CREATE EXTENSION IF NOT EXISTS vector`, means every later change adds a normal incremental revision instead of retrofitting migrations onto a schema that grew ad hoc.

**`docker-compose.yml` scoped to Postgres only** — Ollama is assumed to already run on the host (per `config.yaml`, it's the user's own GPU/Ollama install, not something this project provisions). Only `pgvector/pgvector:pg16` goes in compose, with a named volume for persistence and a healthcheck so `docker compose up` is enough to get a ready DB.

**No pre-created empty folders, no placeholder `__init__.py`** — `app/ingestion/`, `app/media/`, and `app/patterns/<pattern>/` are left for whichever future change first adds real content to them, rather than scaffolded empty here. Two reasons: an empty directory can't be committed to git without a placeholder file, and Python 3.3+ implicit namespace packages mean `__init__.py` isn't required for a directory to be importable anyway — so there's nothing that actually needs creating ahead of real code. `app/core/` and `app/db/` are the exception: they get real modules (`config.py`, `app.py`, `session.py`) in this change, so they exist naturally, no placeholder needed.

## Risks / Trade-offs

- [Alembic set up before any real model exists risks the first "real" migration being awkward if the tooling choice needs revisiting] → Keep the initial revision minimal (extension only); revisiting Alembic config later is cheap since no data/history depends on it yet.
- [`docker-compose.yml` doesn't include Ollama, so a new contributor might expect `docker compose up` to be fully sufficient] → README states explicitly that Ollama runs on the host and must be started/pulled separately.
- [No automated test suite means regressions in `create_app()`/settings/DB wiring are only caught by running the service manually] → Accepted trade-off for a solo portfolio project (per `config.yaml`); the `/health` endpoint gives a fast manual smoke check.

## Migration Plan

Net-new project — no existing deployment or data to migrate. First run: `uv sync` → `docker compose up -d` → `ollama pull qwen2.5:14b-instruct && ollama pull nomic-embed-text` → `uv run alembic upgrade head` → `uv run uvicorn app.core.app:create_app --factory --reload`. No rollback concerns beyond `docker compose down` / `alembic downgrade`.

## Open Questions

- Exact `Settings` field list beyond `database_url`, `cors_origins`, `ollama_base_url` — left minimal here; later changes add fields as they need them (e.g. model names) rather than pre-guessing.
- Whether `/health` should also check DB/Ollama reachability or just confirm the process is up — this design keeps it a trivial liveness check; a deeper readiness check can be added later without breaking the contract.
