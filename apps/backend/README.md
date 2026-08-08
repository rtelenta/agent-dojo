# Agent Dojo Backend

Standalone Python service powering the Pipeline, Router, Reflection, and
Orchestrator-Workers agent pattern demos on the Agent Dojo site. Runs
entirely on local infrastructure — no hosted LLM or database provider.

## Prerequisites

- Python 3.12+ and [`uv`](https://docs.astral.sh/uv/)
- Docker (for local Postgres + pgvector)
- [Ollama](https://ollama.com), installed and running **on the host** —
  it is not provisioned by `docker-compose.yml`

## Local setup

```bash
# 1. Install dependencies
uv sync

# 2. Start Postgres + pgvector
docker compose up -d

# 3. Pull the local models Ollama serves (one-time)
ollama pull qwen2.5:14b-instruct
ollama pull nomic-embed-text

# 4. Apply database migrations
uv run alembic upgrade head

# 5. Run the API with hot reload
uv run uvicorn app.main:app --reload
```

The service starts at `http://localhost:8000`; check `GET /health` to
confirm it's up.

## Configuration

Copy `.env.example` to `.env` and adjust as needed:

- `DATABASE_URL` — Postgres connection string (defaults to the
  `docker-compose.yml` service)
- `CORS_ORIGINS` — comma-separated list of allowed frontend origins
- `OLLAMA_BASE_URL` — where Ollama is listening (defaults to
  `http://localhost:11434`)

## Project status

This is the project's bootstrap shell — settings, the FastAPI app
factory, database connectivity, and local infra only. No agent
patterns, ingestion, or media endpoints exist yet; each is added by its
own future change.
