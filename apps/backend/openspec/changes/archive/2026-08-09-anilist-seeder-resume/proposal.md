## Why

The seed script currently stops after ~500 popular titles and re-fetches/re-embeds everything on every run. Growing the demo dataset to AniList's full anime catalog means hundreds of paginated requests across multiple invocations (AniList rate-limits aggressively), so the script needs to persist its place, skip work it's already done, and resume cleanly instead of restarting from page one or hanging indefinitely on a block.

## What Changes

- Refactor `app/ingestion/seed_anilist.py` to paginate through AniList's entire anime catalog instead of stopping at a fixed count
- Add a new `anilist_ingest_progress` table tracking the pagination cursor (next page to fetch) and a completion flag, keyed by a `source` label (e.g. `anilist:anime`) so a future ingestion source (e.g. manga) can track its own progress independently
- Skip records whose AniList id already exists in `media` — no re-fetch of their embedding, cutting the cost of a resumed run
- On sustained rate-limiting (429s surviving a bounded retry/backoff budget), the script saves its current page to the progress table and exits cleanly with a clear message instead of blocking indefinitely; rerunning `make seed` resumes from that page
- Once a source's crawl is marked complete, `make seed` is a fast no-op (checks the progress table, does nothing) unless a `--force` flag restarts the crawl from page 1
- Settings: replace `anilist_seed_size` with `anilist_max_pages` (optional, default unset = unlimited), kept only as a dev/testing override

## Capabilities

### Modified Capabilities
- `anilist-ingestion`: the seed script's requirements change from "fetch up to `anilist_seed_size` records in one run" to "paginate the full catalog across possibly-many runs, skipping already-ingested records and resuming from a persisted checkpoint on rate-limit exhaustion"

## Impact

- New: `anilist_ingest_progress` table (`app/db/models.py` + Alembic revision)
- Changed: `app/ingestion/seed_anilist.py` (pagination-to-completion, skip-existing, checkpoint read/write, bounded-retry-then-exit, `--force`), `app/ingestion/anilist_client.py` (drop the fixed-limit stop condition), `app/core/config.py` (`anilist_max_pages` replaces `anilist_seed_size`)
- No change to the `media` table schema or to any frontend-facing contract

## Non-goals

- No concurrent/multi-process seeding — still a single sequential script per run
- No manga ingestion — anime only; the progress table's `source` column is just future-proofed for it
- No scheduling/cron — still manual, on-demand `make seed` invocations (now just resumable across them)
- No change to `media`'s columns or the embedding model/dimensionality
