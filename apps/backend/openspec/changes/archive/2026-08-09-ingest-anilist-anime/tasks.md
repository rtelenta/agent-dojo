## 1. Dependencies & settings

- [x] 1.1 Add `httpx` to `pyproject.toml` dependencies and run `uv sync`
- [x] 1.2 Add `anilist_api_url`, `anilist_seed_size`, `anilist_request_delay_seconds` fields (with defaults) to `Settings` in `app/core/config.py`
- [x] 1.3 Add the new settings' defaults as commented documentation in `.env.example`

## 2. Media table (media-catalog)

- [x] 2.1 Create `app/db/models.py` with the `Media` SQLAlchemy model (`id`, `title`, `genres`, `average_score`, `popularity`, `description`, `embedding: Vector(768)`, `created_at`, `updated_at`) per design.md
- [x] 2.2 Generate a new Alembic revision (`down_revision` = `7383b049f733`) creating the `media` table, and verify `alembic upgrade head` runs cleanly against a fresh `docker compose up -d` Postgres

## 3. AniList client (anilist-ingestion)

- [x] 3.1 Create `app/ingestion/anilist_client.py` with the paginated GraphQL query (`media(type: ANIME, sort: POPULARITY_DESC)`) against `Settings.anilist_api_url`, returning id/title/genres/averageScore/popularity/description
- [x] 3.2 Add the request delay (`Settings.anilist_request_delay_seconds`) and 429 backoff/retry (honoring `Retry-After`) to the client

## 4. Seed script (anilist-ingestion)

- [x] 4.1 Create `app/ingestion/seed_anilist.py` with the Ollama preflight check (reachable + `nomic-embed-text` pulled), exiting with a clear error if either fails
- [x] 4.2 Implement HTML-tag stripping for AniList's `description` field
- [x] 4.3 Wire the AniList client into the script: fetch up to `Settings.anilist_seed_size` records, batch-embed title+description via `OllamaEmbeddings` (`nomic-embed-text`), and upsert each page into `media` via `insert(...).on_conflict_do_update()` keyed on `id`
- [x] 4.4 Add a `if __name__ == "__main__"` entrypoint so the script runs via `uv run python -m app.ingestion.seed_anilist`

## 5. Makefile & verification

- [x] 5.1 Add a `seed` target to `Makefile` running the script via `uv run`
- [x] 5.2 Run `docker compose up -d`, `make migrate`, `make seed` end-to-end against a fresh database and confirm `media` is populated with embeddings; re-run `make seed` and confirm row count is unchanged (upsert, not duplication)
