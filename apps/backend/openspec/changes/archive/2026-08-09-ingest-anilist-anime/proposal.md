## Why

No pattern demo (Pipeline, Router, Reflection, Orchestrator) has real data to run against yet — `app/ingestion/`, `app/db` models, and the `media` table don't exist. This change builds that foundation: a one-time AniList seed script and the Postgres table it populates, including embeddings, so every upcoming pattern change can query real anime data instead of blocking on ingestion work of its own.

## What Changes

- Add a `media` table (`app/db/models.py`) storing AniList anime catalog fields plus a `pgvector` `embedding` column (768-dim, `nomic-embed-text`), keyed by AniList's numeric id for idempotent re-seeding
- Add an initial Alembic migration creating the `media` table
- Add an AniList GraphQL client (`app/ingestion/anilist_client.py`) — paginated queries against `https://graphql.anilist.co`, anime only, sorted by popularity, respecting AniList's rate limit with basic backoff on `429`
- Add a one-time seed script (`app/ingestion/seed_anilist.py`) that fetches the top ~500 anime by popularity, embeds each record's description via `OllamaEmbeddings` (`langchain-ollama`, `nomic-embed-text`), and upserts into `media` (safe to re-run)
- Add a `make seed` target running the script via `uv run`
- Add ingestion-related settings (seed size, AniList request delay) to `Settings`
- Add `httpx` as an explicit dependency for the AniList client

## Capabilities

### New Capabilities
- `media-catalog`: the `media` table schema — SQLAlchemy model, Alembic migration, and the catalog + embedding columns every pattern reads from
- `anilist-ingestion`: the AniList GraphQL client and one-time seed script that populates `media-catalog`, including embedding generation

### Modified Capabilities
- none — `core-infra`'s requirements are unchanged; this change fills in `app/ingestion/` and `app/db`, which `core-infra`'s spec already anticipated as future work

## Impact

- New: `app/db/models.py`, `app/ingestion/anilist_client.py`, `app/ingestion/seed_anilist.py`, one Alembic revision
- Changed: `app/core/config.py` (new settings), `Makefile` (`seed` target), `pyproject.toml` (`httpx` dependency)
- No frontend-facing contract changes — no HTTP endpoint is added in this change; a media query endpoint is left for the change that first needs it (Pipeline or a dedicated media-catalog change)

## Non-goals

- No FastAPI endpoint to read `media` — out of scope until a pattern change needs one
- No recurring/scheduled sync — seed script is one-time/on-demand only
- No manga ingestion — anime only, per project scope for this change
- No genre normalization into a separate table — genres stored as a simple array column
