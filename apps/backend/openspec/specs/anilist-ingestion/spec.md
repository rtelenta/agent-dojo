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
The client SHALL wait `Settings.anilist_request_delay_seconds` between successive requests and, on an HTTP 429 response, retry with backoff (honoring a `Retry-After` header if AniList provides one) rather than failing immediately.

#### Scenario: Receiving a 429 response
- **WHEN** AniList responds to a request with HTTP 429
- **THEN** the client waits before retrying instead of raising an error to the caller

### Requirement: Ingestion settings
`Settings` SHALL expose `anilist_api_url` (default `https://graphql.anilist.co`), `anilist_seed_size` (default `500`), and `anilist_request_delay_seconds` (default `0.7`), each overridable via environment variables.

#### Scenario: Defaults with no environment overrides
- **WHEN** the application starts with no AniList-related environment variables set
- **THEN** `Settings` resolves `anilist_api_url`, `anilist_seed_size`, and `anilist_request_delay_seconds` to their documented defaults

### Requirement: One-time AniList seed script
The system SHALL provide a seed script at `app/ingestion/seed_anilist.py`, runnable via `uv run python -m app.ingestion.seed_anilist`, that fetches up to `Settings.anilist_seed_size` anime from AniList via the client, generates an embedding per record using `OllamaEmbeddings` (`nomic-embed-text`, `langchain-ollama`) over the record's title and description, and upserts every record into the `media` table.

#### Scenario: Running the seed script against an empty database
- **WHEN** the script runs against a freshly migrated, empty database with Ollama and Postgres available
- **THEN** the `media` table contains up to `anilist_seed_size` rows, each with a populated `embedding` column

#### Scenario: Re-running the seed script
- **WHEN** the script runs again after the `media` table has already been seeded
- **THEN** existing rows are updated in place (title, genres, scores, embedding) rather than erroring or creating duplicates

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
