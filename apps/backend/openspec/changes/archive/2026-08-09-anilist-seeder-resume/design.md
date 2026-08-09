## Context

The current `seed_anilist.py` (from the `ingest-anilist-anime` change) fetches a fixed `anilist_seed_size` (default 500) popular titles per run and upserts (re-fetches + re-embeds) all of them every time, including ones already stored. Growing to AniList's full anime catalog (tens of thousands of titles) means the script will realistically run across many invocations, separated by AniList rate-limit blocks, so it needs durable resume state and cheap re-runs.

## Goals / Non-Goals

**Goals:**
- Paginate to the end of AniList's anime catalog, not a fixed count
- Make a resumed run cheap: skip AniList records already in `media`, no re-embedding
- Survive a rate-limit block by checkpointing progress and exiting cleanly, rather than blocking the process indefinitely
- Make `make seed` safe to run repeatedly — a completed crawl is a fast no-op; an interrupted one resumes automatically

**Non-Goals:**
- Concurrent/parallel fetching — still one sequential paginated crawl per invocation
- Manga ingestion — out of scope; the checkpoint table's `source` column is only shaped for it
- A scheduler/cron to drive resumption automatically — the developer still runs `make seed` by hand, as many times as needed

## Decisions

**Pagination runs to `hasNextPage: false`, not a fixed count.**
`anilist_seed_size` is replaced by `anilist_max_pages: int | None` (default `None` = unlimited), kept only so a developer can cap a local test run (e.g. `ANILIST_MAX_PAGES=2`) without waiting on a full crawl.

**New `anilist_ingest_progress` table, keyed by `source`.**
```
source: str (PK, e.g. "anilist:anime")
next_page: int (page to fetch next; starts at 1)
completed: bool (default false)
total_ingested: int (running count, for progress reporting)
last_error: str | None (most recent failure reason, if paused by one)
started_at, updated_at: timestamptz
```
A `source` primary key (rather than a singleton row) costs nothing today and means a later manga-ingestion change doesn't have to touch this table's shape — it just inserts a new row with `source="anilist:manga"`.

**Skip already-ingested records by id, not by page.**
Before embedding a fetched page, the script queries which of that page's AniList ids already exist in `media` and drops them from the batch — no re-embed, no re-upsert. This is the main cost saver on a resumed run, and it also makes the crawl self-healing: because skip-if-present is checked per record rather than trusted from the page cursor alone, a page reprocessed after an interruption doesn't duplicate work, and it doesn't matter if AniList's popularity-sort shifts some titles across page boundaries between runs (see Risks).

**Keep `POPULARITY_DESC` sort.**
Sorting by popularity (unchanged from the prior design) means the most demo-relevant titles land in `media` first, even if a full crawl takes many resumed sessions to finish. The tradeoff — sort order isn't perfectly stable across a crawl spanning hours/days, since popularity itself can shift — is accepted; see Risks for why it's self-healing rather than corrective action being needed.

**Bounded retry, then checkpoint and exit.**
On HTTP 429, the client retries with exponential backoff (capped at 5 attempts) as today. If retries are exhausted (AniList is still blocking), the script writes the current page to `anilist_ingest_progress.next_page`, sets `last_error` to the failure reason, updates `updated_at`, prints "Rate-limited after N retries; progress saved at page P — run `make seed` again later to resume," and exits with a non-zero status. It does not sleep indefinitely.

**Fast no-op once complete; `--force` to redo.**
On startup the script reads the `anilist:anime` progress row. If `completed`, it prints that the catalog is already fully seeded and exits immediately — no AniList request is made. Passing `--force` (or `ANILIST_FORCE_RESEED=1`) resets that row (`next_page=1`, `completed=false`) before starting, for the rare case of a full re-crawl (e.g. picking up new titles AniList has added since).

**Preflight and embedding pipeline are unchanged.**
The Ollama reachability/model check, HTML stripping, and batched `OllamaEmbeddings.aembed_documents` call from the prior change are reused as-is — this change only touches pagination, skip logic, and checkpointing.

## Risks / Trade-offs

- [Popularity-sort drift across a long, multi-session crawl could shift a handful of titles across page boundaries, causing rare misses] → Not corrected explicitly; the id-based skip check means no duplicates are ever created, and any missed handful of titles is negligible against a catalog-sized crawl. A `--force` re-crawl closes any gap if it ever matters.
- [Skipping already-present records means their `average_score`/`popularity` go stale over a long crawl] → Accepted per the proposal's explicit "skip" behavior; `--force` refreshes everything if needed.
- [Process killed mid-page without reaching the checkpoint-write path (e.g. `kill -9`, machine sleep)] → Worst case is that page gets re-fetched on the next run; the id-based skip check makes that safe (no duplicate work beyond one extra AniList page request).
- [`anilist_ingest_progress` and `media` can drift out of sync if a developer manually edits one] → Acceptable for a solo dev tool; not guarded against.

## Migration Plan

One new Alembic revision, `down_revision` = `df555082a430` (the `media` table revision), creating `anilist_ingest_progress`. No data migration — existing `media` rows are unaffected; the next `make seed` run treats a missing/absent progress row as "start from page 1," which naturally re-visits already-seeded pages but skips their records via the id check, so no reseed cost is paid for existing data.
