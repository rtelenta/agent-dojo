## Context

Empirical investigation (reproduced directly against `https://graphql.anilist.co`) confirmed AniList's `Page` query refuses any request where `page × perPage > 5000`, regardless of filters, sort, or the real size of the filtered result set — `pageInfo.total` reports a flat `5000` for every filter combination tried. Requesting `perPage` above 50 is silently clamped back to 50 (no error), so the ceiling can't be raised that way either. This is a platform-wide pagination-depth limit, not a rate limit (it's a 400, not a 429) and not specific to the popularity sort the seeder uses.

## Goals / Non-Goals

**Goals:**
- Let the seeder reach AniList's true full anime catalog, not just the first 5,000 popularity-ranked entries
- Keep every individual `Page` request comfortably under the 5,000-depth ceiling
- Preserve the skip-existing / resume / fast-no-op / `--force` behavior already built — only the pagination cursor's shape changes

**Non-Goals:**
- Perfectly capturing anime with no `seasonYear` set — accepted gap
- Concurrent/parallel partition crawling

## Decisions

**Partition by `seasonYear`, looping the whole plausible range.**
`seasonYear` is a real, exact-match filter on AniList's `media` query. No single year is remotely close to 5,000 anime (even the busiest modern years are in the hundreds), so paginating `page 1 → hasNextPage: false` within one year never approaches the depth cap. The script loops `year` from `Settings.anilist_min_season_year` (default `1940` — anime predates this, but pre-1940 entries are vanishingly rare and cheap to skip past with one empty-page request each) through `datetime.now().year + 2` (covers already-announced future-season titles), computed fresh each run rather than stored, so a script run next year doesn't need a settings change.

**Checkpoint gains `next_year`; `next_page` is now per-year.**
`anilist_ingest_progress` adds a `next_year: int` column. `next_page` keeps its name but now means "the next page to fetch *within `next_year`*," not a global cursor. When a year's crawl reaches `hasNextPage: false`, the script sets `next_year += 1, next_page = 1`. When `next_year` exceeds the computed upper bound, `completed = True`.

**Migration resets the existing checkpoint, not `media`.**
The prior change's checkpoint row (a global `next_page`) has no valid meaning under per-year pagination. The migration adds `next_year` (defaulted to `anilist_min_season_year`) and resets any existing row's `next_page` to `1` via a data `UPDATE`. This does **not** touch `media` — the crawl simply restarts from year 1940/page 1, and the already-built skip-existing-id check means every previously-ingested record is fast-skipped (no re-embedding) until the crawl reaches genuinely new ground.

**Client takes a `season_year` filter; `max_pages` now bounds pages *per year*.**
`fetch_popular_anime` gains a `season_year: int` parameter, passed straight through as a `media(seasonYear: $seasonYear, ...)` filter. `Settings.anilist_max_pages`'s meaning shifts from "cap on total pages this run" to "cap on pages fetched per year" — still useful for a quick local test (e.g. `ANILIST_MAX_PAGES=1` touches every year briefly rather than draining one year fully), and it happens to make the existing setting more useful for testing the new year-advance logic specifically.

**Sort stays `POPULARITY_DESC`, now scoped per year.**
Within each year, the most popular titles of that year are still fetched first — preserves the "valuable data lands early" property from the original design, just re-scoped to a per-year ranking instead of a global one.

## Risks / Trade-offs

- [Looping ~90 years (1940–current+2), most with far fewer than 100 pages, still means dozens of "this year has few/no anime" requests for early decades] → Cheap (one request per empty/near-empty year, `hasNextPage: false` immediately) — a few dozen extra requests is negligible against a catalog-sized crawl.
- [Anime with no `seasonYear` are never visited by any partition] → Accepted; a small, known gap rather than a blocker.
- [If AniList ever changes the depth cap or `seasonYear` distribution shifts un-expectedly for some year past 5,000] → Not specifically guarded against; would surface the same "page depth exceeded" error the client already raises and the seed script already checkpoints/exits on cleanly (from `anilist-seeder-resume`) rather than crashing uncaught.

## Migration Plan

One new Alembic revision, `down_revision` = `bcc5ed265f8a` (the `anilist_ingest_progress` table revision), that:
1. Adds `next_year: Integer NOT NULL DEFAULT <anilist_min_season_year>` to `anilist_ingest_progress`
2. Resets `next_page = 1` for any existing row (its old global-cursor value is meaningless under the new scheme)

No changes to `media`. Downgrade drops the `next_year` column.
