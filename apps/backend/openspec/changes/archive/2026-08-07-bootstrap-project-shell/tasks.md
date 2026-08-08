## 1. Project & dependency setup

- [x] 1.1 Add `pyproject.toml` (Python 3.12+, project metadata) and initialize `uv` (`uv sync` produces `uv.lock`)
- [x] 1.2 Add runtime dependencies: `fastapi`, `uvicorn[standard]`, `langgraph`, `langchain`, `langchain-ollama`, `sqlalchemy[asyncio]`, `asyncpg`, `pgvector`, `alembic`, `pydantic-settings`
- [x] 1.3 Add `ruff` as a dev dependency and configure it in `pyproject.toml`
- [x] 1.4 Add a root `.gitignore` for Python/`uv`/`.env`

## 2. Settings

- [x] 2.1 Implement `app/core/config.py` with a `pydantic-settings` `Settings` class: `database_url`, `cors_origins`, `ollama_base_url`, each with a local-dev default and env override
- [x] 2.2 Add `.env.example` documenting `DATABASE_URL`, `CORS_ORIGINS`, `OLLAMA_BASE_URL`

## 3. Database & migrations

- [x] 3.1 Add `docker-compose.yml` at project root running `pgvector/pgvector:pg16` with a named volume and healthcheck
- [x] 3.2 Implement `app/db/session.py`: async engine + `async_sessionmaker` built from `Settings.database_url`, plus a `get_db()` FastAPI dependency
- [x] 3.3 Initialize Alembic (`alembic.ini`, `migrations/env.py` wired to the async engine and `Settings.database_url`)
- [x] 3.4 Add initial Alembic revision enabling `CREATE EXTENSION IF NOT EXISTS vector`

## 4. FastAPI app

- [x] 4.1 Implement `app/core/app.py` with `create_app()`: constructs `FastAPI()`, wires `CORSMiddleware` from `Settings.cors_origins`, registers the health route
- [x] 4.2 Implement `GET /health` returning `{"status": "ok"}` with a 200 status
- [x] 4.3 Add `app/main.py` as the uvicorn entrypoint calling `create_app()`

## 5. Documentation

- [x] 5.1 Add `README.md` covering local setup: `uv sync`, `docker compose up -d`, `ollama pull qwen2.5:14b-instruct` / `ollama pull nomic-embed-text`, `uv run alembic upgrade head`, `uv run uvicorn app.main:app --reload`
- [x] 5.2 Note in the README that Ollama runs on the host and is not provisioned by `docker-compose.yml`
