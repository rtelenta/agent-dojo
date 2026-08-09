# anilist-ingestion Specification

## Purpose
A one-time, re-runnable ingestion pipeline that fetches anime from the AniList GraphQL API, embeds each record via Ollama, and upserts the results into the `media-catalog` table — so the app's pattern demos have real data without depending on a live AniList call at request time.

## Requirements

### Requirement: AniList GraphQL client
The system SHALL provide an AniList GraphQL client at `app/ingestion/anilist_client.py` that queries `media(type: ANIME, sort: POPULARITY_DESC)` through AniList's `Page(page, perPage)` pagination against the configured `Settings.anilist_api_url` endpoint, returning each record's id, title, genres, average score, popularity, and description.

#### Scenario: Fetching a page of results
- **WHEN** the client requests a page with `perPage: 50`
- **THEN** it returns up to 50 anime media records with `id`, `title`, `genres`, `averageScore`, `popularity`, and `description` populated

### Requirement: AniList rate-limit handling
The client SHALL wait `Settings.anilist_request_delay_seconds` between successive requests and, on an HTTP 429 response, retry with exponential backoff (honoring a `Retry-After` header if AniList provides one) up to a bounded number of attempts (5). If retries are exhausted, the client SHALL raise an error to the caller instead of continuing to retry indefinitely.

#### Scenario: Receiving a 429 response
- **WHEN** AniList responds to a request with HTTP 429
- **THEN** the client waits before retrying instead of raising an error immediately

#### Scenario: Retries exhausted
- **WHEN** AniList responds with HTTP 429 on 5 consecutive attempts for the same request
- **THEN** the client raises an error to the caller instead of retrying further

### Requirement: Ingestion settings
`Settings` SHALL expose `anilist_api_url` (default `https://graphql.anilist.co`), `anilist_max_pages` (optional integer, default unset/unlimited), and `anilist_request_delay_seconds` (default `0.7`), each overridable via environment variables.

#### Scenario: Defaults with no environment overrides
- **WHEN** the application starts with no AniList-related environment variables set
- **THEN** `Settings` resolves `anilist_api_url` and `anilist_request_delay_seconds` to their documented defaults, and `anilist_max_pages` resolves to unset (unlimited)

#### Scenario: Capping pages for a local test run
- **WHEN** `ANILIST_MAX_PAGES` is set (e.g. to `2`)
- **THEN** the seed script stops paginating once it has fetched that many pages, even if AniList reports more are available

### Requirement: One-time AniList seed script
The system SHALL provide a seed script at `app/ingestion/seed_anilist.py`, runnable via `uv run python -m app.ingestion.seed_anilist`, that paginates AniList's anime catalog to completion (or to `Settings.anilist_max_pages`, if set), generates an embedding per new record using `OllamaEmbeddings` (`nomic-embed-text`, `langchain-ollama`) over the record's title and description, and upserts new records into the `media` table.

#### Scenario: Running the seed script against an empty database
- **WHEN** the script runs against a freshly migrated, empty database with Ollama and Postgres available, and no `anilist_max_pages` cap is set
- **THEN** it paginates until AniList reports no further pages, and `media` contains every fetched anime record, each with a populated `embedding` column

#### Scenario: Re-running the seed script skips already-ingested records
- **WHEN** the script runs again and encounters an AniList record whose id is already present in `media`
- **THEN** it skips generating a new embedding or upserting for that record, leaving the existing row unchanged, and moves on

### Requirement: Preflight check for Ollama availability
The seed script SHALL verify that Ollama is reachable at `Settings.ollama_base_url` and that the `nomic-embed-text` model is available before making any AniList requests, exiting with a clear error message if either check fails.

#### Scenario: Ollama unreachable
- **WHEN** Ollama is not reachable at the configured `ollama_base_url`
- **THEN** the script exits with an error message before fetching any data from AniList

#### Scenario: Required embedding model not pulled
- **WHEN** Ollama is reachable but `nomic-embed-text` is not in its list of pulled models
- **THEN** the script exits with a message instructing the developer to run `ollama pull nomic-embed-text`

### Requirement: Makefile seed target
The system SHALL provide a `make seed` target that runs the AniList seed script via `uv run`.

#### Scenario: Running make seed
- **WHEN** a developer runs `make seed` with Postgres and Ollama already up
- **THEN** the seed script executes and populates the `media` table

### Requirement: Ingestion checkpoint table
The system SHALL define an `anilist_ingest_progress` table (via `app/db/models.py` and an Alembic migration) with columns `source` (string primary key), `next_page` (integer), `completed` (boolean), `total_ingested` (integer), `last_error` (string, nullable), `started_at`, and `updated_at` (timestamptz), used to persist the seed script's pagination cursor across runs.

#### Scenario: Migration creates the table
- **WHEN** `alembic upgrade head` runs
- **THEN** the `anilist_ingest_progress` table exists with the columns above

### Requirement: Seed script resumes from a saved checkpoint
On startup, the seed script SHALL read the `anilist_ingest_progress` row for `source="anilist:anime"` (creating it with `next_page=1` if absent) and begin paginating from `next_page` rather than page 1.

#### Scenario: Resuming after a previous partial run
- **WHEN** a prior run left `anilist_ingest_progress.next_page` at page 12 and `completed=false`
- **THEN** the next `make seed` run begins fetching from page 12 instead of page 1

### Requirement: Rate-limit exhaustion checkpoints and exits
When the AniList client's retries are exhausted while fetching a page, the seed script SHALL save that page number to `anilist_ingest_progress.next_page`, record the failure reason in `last_error`, print a message instructing the developer to rerun `make seed` later, and exit with a non-zero status instead of blocking indefinitely.

#### Scenario: Persistent rate limiting
- **WHEN** the AniList client exhausts its retry budget while fetching a page
- **THEN** the script updates the checkpoint row with that page as `next_page`, prints a resume instruction, and exits without crashing uncleanly

### Requirement: Completed crawl is a fast no-op
When `anilist_ingest_progress.completed` is `true` for `source="anilist:anime"`, the seed script SHALL print that the catalog is already fully seeded and exit immediately without making any AniList request, unless invoked with `--force` (or `ANILIST_FORCE_RESEED=1`), which resets the checkpoint (`next_page=1`, `completed=false`) before starting.

#### Scenario: Running make seed after a completed crawl
- **WHEN** `make seed` runs and the progress row for `anilist:anime` has `completed=true`
- **THEN** the script exits immediately with a message, making no AniList requests

#### Scenario: Forcing a full re-crawl
- **WHEN** the script is invoked with `--force` after a completed crawl
- **THEN** it resets the checkpoint and begins paginating from page 1 again, still skipping any record already present in `media`
