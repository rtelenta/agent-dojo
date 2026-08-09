## 1. Settings

- [x] 1.1 Replace `anilist_seed_size` with `anilist_max_pages: int | None = None` in `Settings` (`app/core/config.py`); update `.env.example`

## 2. Checkpoint table

- [x] 2.1 Add an `IngestProgress` model (`app/db/models.py`) for `anilist_ingest_progress` (`source` PK, `next_page`, `completed`, `total_ingested`, `last_error`, `started_at`, `updated_at`)
- [x] 2.2 Generate an Alembic revision (`down_revision` = `df555082a430`) creating `anilist_ingest_progress`; verify `alembic upgrade head` runs cleanly

## 3. AniList client: bounded retry & open-ended pagination

- [x] 3.1 Update `app/ingestion/anilist_client.py` to cap 429 retries at 5 attempts with exponential backoff, raising an error to the caller when exhausted instead of retrying forever
- [x] 3.2 Change the client to paginate by `max_pages: int | None` (stopping at `hasNextPage: false` when unset) instead of a fixed total-record `limit`

## 4. Seed script refactor

- [x] 4.1 On startup, read (or create) the `anilist_ingest_progress` row for `source="anilist:anime"`; if `completed` and no `--force`, print a message and exit immediately without any AniList request
- [x] 4.2 Add a `--force` CLI flag / `ANILIST_FORCE_RESEED` env var that resets the checkpoint (`next_page=1`, `completed=false`) before starting
- [x] 4.3 Start pagination from the checkpoint's `next_page`; on each fetched page, query existing `media` ids and skip records already present (no embedding, no upsert) before embedding/upserting the rest
- [x] 4.4 After each page succeeds, update `anilist_ingest_progress` (`next_page`, `total_ingested`, `updated_at`); when AniList reports no further pages (or `anilist_max_pages` is reached), set `completed=true`
- [x] 4.5 Catch the AniList client's exhausted-retry error: save the current page and error message to the checkpoint row, print a resume instruction, and exit non-zero instead of crashing or blocking

## 5. Verification

- [x] 5.1 Run `make seed` with `ANILIST_MAX_PAGES` set small against the already-seeded database from the prior change; confirm already-present records are skipped (no re-embedding) and new ones are added, and the checkpoint advances
- [x] 5.2 Verify resume: run with a small `ANILIST_MAX_PAGES`, note the saved `next_page`, then rerun (with a higher/unset cap) and confirm it starts from that saved page rather than page 1
- [x] 5.3 Verify the fast no-op path: after a run completes (`completed=true`), rerun `make seed` and confirm it exits immediately with no AniList requests; verify `--force` resets and restarts the crawl
