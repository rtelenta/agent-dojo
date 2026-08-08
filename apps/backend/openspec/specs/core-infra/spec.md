# core-infra Specification

## Purpose
App bootstrap: settings, CORS, `/health` endpoint, async DB engine/session, Alembic + pgvector extension setup, and local Docker Postgres infra. This is the foundation every subsequent backend change (Pipeline, Router, Reflection, Orchestrator patterns; ingestion; media) builds on.

## Requirements

### Requirement: Application factory
The system SHALL expose a `create_app()` factory in `app/core/app.py` that builds and returns a configured FastAPI application instance, rather than a module-level singleton.

#### Scenario: Creating an app instance
- **WHEN** `create_app()` is called
- **THEN** it returns a FastAPI application with CORS middleware and the health route registered

### Requirement: Configurable settings
The system SHALL provide a `pydantic-settings`-based `Settings` class exposing at minimum a database URL, CORS origins, and the Ollama base URL, each overridable via environment variables with local-development defaults.

#### Scenario: Defaults with no environment overrides
- **WHEN** the application starts with no relevant environment variables set
- **THEN** `Settings` resolves to local defaults (Ollama at `http://localhost:11434`, CORS origins including `http://localhost:3000`)

#### Scenario: Environment override
- **WHEN** `CORS_ORIGINS`, `DATABASE_URL`, or the Ollama URL env var is set
- **THEN** `Settings` reflects the overridden value instead of the default

### Requirement: CORS enabled for the frontend origin
The system SHALL enable CORS on the FastAPI app for the origins configured in `Settings.cors_origins`, since the separate Next.js frontend calls this API directly from the browser with no server-side proxy.

#### Scenario: Request from an allowed origin
- **WHEN** a browser sends a request with `Origin: http://localhost:3000` (the default configured origin)
- **THEN** the response includes CORS headers permitting that origin

### Requirement: Health endpoint
The system SHALL expose a `GET /health` endpoint that returns a 200 response confirming the process is running.

#### Scenario: Health check
- **WHEN** a client sends `GET /health`
- **THEN** the response has status 200 and a JSON body indicating the service is up

### Requirement: Async database connectivity
The system SHALL provide an async SQLAlchemy engine and session factory in `app/db/session.py`, built from `Settings.database_url`, with a FastAPI dependency that yields one session per request.

#### Scenario: Dependency yields a session
- **WHEN** an endpoint declares the DB dependency
- **THEN** it receives an open `AsyncSession` for the duration of the request and the session is closed afterward

### Requirement: Alembic migrations with pgvector enabled
The system SHALL include an Alembic setup whose initial revision enables the Postgres `vector` extension, so subsequent changes can add pgvector-backed columns via normal incremental revisions.

#### Scenario: Running migrations against a fresh database
- **WHEN** `alembic upgrade head` runs against a fresh Postgres instance from `docker-compose.yml`
- **THEN** the `vector` extension is enabled and the migration completes without error

### Requirement: Local Postgres via Docker Compose
The system SHALL provide a `docker-compose.yml` at the project root that starts a `pgvector/pgvector:pg16` container with a persistent named volume and a healthcheck, requiring no hosted database provider.

#### Scenario: Bringing up local infra
- **WHEN** a developer runs `docker compose up -d`
- **THEN** a Postgres instance with the `vector` extension available becomes healthy and reachable at the configured `DATABASE_URL`

### Requirement: Core infra folders hold only real code
The system SHALL create `app/core/` and `app/db/` populated with their real implementation modules per `openspec/config.yaml`'s folder-structure convention, without empty placeholder files (Python 3.3+ implicit namespace packages make `__init__.py` unnecessary for a directory to be importable). `app/ingestion/`, `app/media/`, and `app/patterns/{pipeline,router,reflection,orchestrator}/` SHALL NOT be created by this change — each is created by whichever future change first adds real content to it.

#### Scenario: Structure present with no pattern logic
- **WHEN** the project is inspected after this change
- **THEN** `app/core/` and `app/db/` exist and are importable via their real modules, and `app/ingestion/`, `app/media/`, `app/patterns/pipeline/`, `app/patterns/router/`, `app/patterns/reflection/`, `app/patterns/orchestrator/` do not exist yet
