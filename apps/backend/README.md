# Agent Dojo Backend

Standalone Python service powering the Pipeline, Router, Reflection, and
Orchestrator-Workers agent pattern demos on the Agent Dojo site. Runs
entirely on local infrastructure — no hosted LLM or database provider.

## Prerequisites

- Python 3.12+ and [`uv`](https://docs.astral.sh/uv/)
- Docker with Compose v2 — provisions Postgres + pgvector **and** Ollama
  (see `docker-compose.yml`)
- An NVIDIA GPU with the host driver installed, for Ollama to run the
  chat model at a usable speed (optional — falls back to CPU)

## Setup

### First time only

```bash
make install              # install Python dependencies
cp .env.example .env      # create your local env file
make up                   # start Postgres + Ollama (pulls models on first run)
make migrate              # apply database migrations
```

`make up` pulls the two models this project needs the first time it
runs Ollama:

- `qwen2.5:14b-instruct` — chat/generation, tool-calling support for the
  Router pattern (~9-10GB VRAM at Q4_K_M)
- `nomic-embed-text` — embeddings (768-dim), used for pgvector
  similarity search (~275MB, CPU-friendly)

### Every time you want to run the app

```bash
make up    # start Postgres + Ollama, if not already running
make dev   # run the API with hot reload
```

The service starts at `http://localhost:8000`; check `GET /health` to
confirm it's up. `make down` stops the containers when you're done.

> Re-run `make migrate` whenever you pull new migrations, not just on
> first setup.

## Commands

| Command | Description |
| --- | --- |
| `make install` | Install Python dependencies |
| `make up` / `make down` | Start / stop Postgres + Ollama |
| `make migrate` | Apply database migrations |
| `make dev` | Run the API with hot reload |

## Configuration

`.env` (copied from `.env.example` during first-time setup):

- `DATABASE_URL` — Postgres connection string (defaults to the
  `docker-compose.yml` service)
- `CORS_ORIGINS` — comma-separated list of allowed frontend origins
- `OLLAMA_BASE_URL` — where Ollama is listening (defaults to
  `http://localhost:11434`, the `docker-compose.yml` service's
  published port)

## Project status

This is the project's bootstrap shell — settings, the FastAPI app
factory, database connectivity, and local infra only. No agent
patterns, ingestion, or media endpoints exist yet; each is added by its
own future change.
