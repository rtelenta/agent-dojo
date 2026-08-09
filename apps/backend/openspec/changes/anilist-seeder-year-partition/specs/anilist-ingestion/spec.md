## MODIFIED Requirements

### Requirement: AniList GraphQL client
The system SHALL provide an AniList GraphQL client at `app/ingestion/anilist_client.py` that queries `media(type: ANIME, sort: POPULARITY_DESC, seasonYear: $seasonYear)` through AniList's `Page(page, perPage)` pagination against the configured `Settings.anilist_api_url` endpoint, returning each record's id, title, genres, average score, popularity, and description for the given season year.

#### Scenario: Fetching a page of results for a given year
- **WHEN** the client requests a page with `perPage: 50` and a `season_year`
- **THEN** it returns up to 50 anime media records from that year with `id`, `title`, `genres`, `averageScore`, `popularity`, and `description` populated

### Requirement: Ingestion settings
`Settings` SHALL expose `anilist_api_url` (default `https://graphql.anilist.co`), `anilist_min_season_year` (default `1940`), `anilist_max_pages` (optional integer, default unset/unlimited — caps pages fetched *per year* when set), and `anilist_request_delay_seconds` (default `0.7`), each overridable via environment variables.

#### Scenario: Defaults with no environment overrides
- **WHEN** the application starts with no AniList-related environment variables set
- **THEN** `Settings` resolves `anilist_api_url`, `anilist_min_season_year`, and `anilist_request_delay_seconds` to their documented defaults, and `anilist_max_pages` resolves to unset (unlimited)

#### Scenario: Capping pages per year for a local test run
- **WHEN** `ANILIST_MAX_PAGES` is set (e.g. to `1`)
- **THEN** the seed script fetches at most that many pages for each season year before advancing to the next year, even if AniList reports more pages are available for that year

### Requirement: One-time AniList seed script
The system SHALL provide a seed script at `app/ingestion/seed_anilist.py`, runnable via `uv run python -m app.ingestion.seed_anilist`, that loops season years from `Settings.anilist_min_season_year` through the current year plus two, paginating each year to completion (or to `Settings.anilist_max_pages` pages, if set), generates an embedding per new record using `OllamaEmbeddings` (`nomic-embed-text`, `langchain-ollama`) over the record's title and description, and upserts new records into the `media` table.

#### Scenario: Running the seed script against an empty database
- **WHEN** the script runs against a freshly migrated, empty database with Ollama and Postgres available, and no `anilist_max_pages` cap is set
- **THEN** it paginates every season year in range to completion, and `media` contains every fetched anime record, each with a populated `embedding` column

#### Scenario: Re-running the seed script skips already-ingested records
- **WHEN** the script runs again and encounters an AniList record whose id is already present in `media`
- **THEN** it skips generating a new embedding or upserting for that record, leaving the existing row unchanged, and moves on

### Requirement: Ingestion checkpoint table
The system SHALL define an `anilist_ingest_progress` table (via `app/db/models.py` and an Alembic migration) with columns `source` (string primary key), `next_year` (integer), `next_page` (integer, meaning the next page within `next_year`), `completed` (boolean), `total_ingested` (integer), `last_error` (string, nullable), `started_at`, and `updated_at` (timestamptz), used to persist the seed script's year-and-page cursor across runs.

#### Scenario: Migration adds the year column
- **WHEN** `alembic upgrade head` runs
- **THEN** the `anilist_ingest_progress` table has a `next_year` column defaulted to `anilist_min_season_year`, and any pre-existing row's `next_page` is reset to `1`

### Requirement: Seed script resumes from a saved checkpoint
On startup, the seed script SHALL read the `anilist_ingest_progress` row for `source="anilist:anime"` (creating it with `next_year=anilist_min_season_year, next_page=1` if absent) and begin paginating from `next_year`/`next_page` rather than the start of the year range.

#### Scenario: Resuming after a previous partial run
- **WHEN** a prior run left `anilist_ingest_progress` at `next_year=1998, next_page=4` and `completed=false`
- **THEN** the next `make seed` run begins fetching from page 4 of season year 1998 instead of restarting the year range

### Requirement: Rate-limit exhaustion checkpoints and exits
When the AniList client's retries are exhausted while fetching a page, the seed script SHALL save the current year and page number to `anilist_ingest_progress` (`next_year`, `next_page`), record the failure reason in `last_error`, print a message instructing the developer to rerun `make seed` later, and exit with a non-zero status instead of blocking indefinitely.

#### Scenario: Persistent rate limiting
- **WHEN** the AniList client exhausts its retry budget while fetching a page for the current year
- **THEN** the script updates the checkpoint row with that year and page, prints a resume instruction, and exits without crashing uncleanly

### Requirement: Completed crawl is a fast no-op
When `anilist_ingest_progress.completed` is `true` for `source="anilist:anime"`, the seed script SHALL print that the catalog is already fully seeded and exit immediately without making any AniList request, unless invoked with `--force` (or `ANILIST_FORCE_RESEED=1`), which resets the checkpoint (`next_year=anilist_min_season_year`, `next_page=1`, `completed=false`) before starting.

#### Scenario: Running make seed after a completed crawl
- **WHEN** `make seed` runs and the progress row for `anilist:anime` has `completed=true`
- **THEN** the script exits immediately with a message, making no AniList requests

#### Scenario: Forcing a full re-crawl
- **WHEN** the script is invoked with `--force` after a completed crawl
- **THEN** it resets the checkpoint to the start of the year range and begins paginating again, still skipping any record already present in `media`
