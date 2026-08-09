## 1. Settings

- [x] 1.1 Add `anilist_min_season_year: int = 1940` to `Settings` (`app/core/config.py`); update `.env.example`

## 2. Checkpoint schema

- [x] 2.1 Add `next_year: Mapped[int]` to `IngestProgress` (`app/db/models.py`)
- [x] 2.2 Generate an Alembic revision (`down_revision` = `bcc5ed265f8a`) adding `next_year` (default `anilist_min_season_year`) and resetting any existing row's `next_page` to `1`; verify `alembic upgrade head` runs cleanly

## 3. AniList client: season year filter

- [x] 3.1 Add a `season_year: int` parameter to `fetch_popular_anime` (`app/ingestion/anilist_client.py`), passed as the `seasonYear` GraphQL variable/filter

## 4. Seed script: year-partitioned crawl

- [x] 4.1 Update `_get_or_create_progress` to initialize/reset `next_year` (to `anilist_min_season_year`) alongside `next_page` (to `1`) for both the fresh-row and `--force` cases
- [x] 4.2 Replace the single page loop with an outer loop over `year` from `progress.next_year` through `current_year + 2`, and an inner loop calling `fetch_popular_anime` with `start_page=progress.next_page, season_year=year, max_pages=settings.anilist_max_pages`
- [x] 4.3 When a year's inner loop reaches `has_next_page=False` (or is exhausted), advance `progress.next_year += 1` and reset `progress.next_page = 1`, committing the checkpoint
- [x] 4.4 When the outer year loop completes the full range, set `progress.completed = True`
- [x] 4.5 Update the `AniListRateLimitExceeded` handler to save `next_year`/`next_page` (already current at time of failure) and mention the year in the resume message

## 5. Verification

- [x] 5.1 Run a real crawl through a year boundary (e.g. a low-volume year) with `ANILIST_MAX_PAGES` set small, and confirm the checkpoint advances `next_year` and resets `next_page` to 1 when a year completes
- [x] 5.2 Confirm a resumed run picks up from the saved `next_year`/`next_page` rather than restarting the year range
- [x] 5.3 Confirm the existing `media` rows (previously ingested under the old global-page scheme) are skipped, not re-embedded, once the new year-based crawl reaches their season year
- [x] 5.4 Confirm the crawl no longer crashes past the old ~page-100/5000-entry boundary (i.e. run far enough into a high-volume year, or simulate via a small per-year page cap across several years, to confirm no "Page depth exceeded" error surfaces)
