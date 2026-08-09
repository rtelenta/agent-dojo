## Why

AniList's `Page(page, perPage)` query enforces a hard, undocumented-in-schema depth cap: any request where `page × perPage > 5000` fails with `"Page depth exceeds maximum allowed for API requests (5000 entries)"` — confirmed empirically (page 100 with `perPage: 50` succeeds, page 101 fails; `perPage` values above 50 are silently clamped back to 50, so this ceiling can't be raised by tuning `perPage`). It applies regardless of sort order or filters. The current resumable seeder (`anilist-seeder-resume`) crashes the first time its single global page counter crosses that line, so it can never reach AniList's full catalog as that change intended.

## What Changes

- Partition the crawl by `seasonYear` (a real AniList `media` filter) instead of a single global page counter: loop years from `anilist_min_season_year` (default 1940) through `current_year + 2`, and for each year paginate `page 1 → hasNextPage: false` independently — no single year has anywhere near 5,000 anime, so the depth cap is never hit per-partition
- Checkpoint schema: `anilist_ingest_progress` gains a `next_year` column; `next_page` now means "page within the current year" instead of a global cursor
- AniList client: `fetch_popular_anime` accepts a `season_year` filter parameter
- Seed script: outer loop over years, inner loop over pages within a year; advances `next_year`/resets `next_page` to 1 when a year is exhausted; marks `completed=true` once the year range is exhausted
- The existing skip-already-present-id logic means resuming under the new per-year scheme costs nothing extra for anime already ingested under the old global-page scheme — they're fast-skipped, not re-embedded

## Capabilities

### Modified Capabilities
- `anilist-ingestion`: pagination strategy changes from a single global page cursor (capped at AniList's 5,000-entry depth limit) to per-year partitioned pagination that can reach the full catalog

## Impact

- Changed: `app/ingestion/anilist_client.py` (`season_year` filter param), `app/ingestion/seed_anilist.py` (year-partition loop), `app/db/models.py` (`IngestProgress.next_year`), one new Alembic migration (`ALTER TABLE anilist_ingest_progress ADD COLUMN next_year`), `app/core/config.py` (`anilist_min_season_year` setting)
- The existing checkpoint row (`next_page` under the old global scheme) is reset by the migration, since it doesn't map onto the new per-year cursor — no data loss in `media`, just a pagination-cursor reset (which resumes cheaply thanks to skip-existing)

## Non-goals

- No attempt to capture anime missing a `seasonYear` value entirely (a small, accepted gap — most AniList entries have one)
- No parallel/concurrent year crawling — still one sequential crawl
- No change to `media`'s schema, the skip-existing logic, or the embedding pipeline
