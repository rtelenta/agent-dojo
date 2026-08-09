## Context

`app/db` has no models yet (only the pgvector-extension migration) and `app/ingestion` doesn't exist. Every pattern demo needs a populated `media` table to query against, so this change has to land both the schema and the one-time script that fills it, together, in a way later changes (Router's similarity search, the eventual media endpoint) don't have to revisit.

## Goals / Non-Goals

**Goals:**
- Define the `media` table so it directly matches the frontend-facing shape already fixed in project context (`id, title, genres, averageScore, popularity, description`), plus a pgvector `embedding` column so Router's similarity search has no schema work left to do
- A seed script that is safe to re-run (upsert, not insert-only) since AniList data or the seed size may change during development
- Keep the AniList client and embedding step simple — this runs once per developer machine, not in production traffic

**Non-Goals:**
- No FastAPI endpoint over `media` in this change (see proposal Non-goals)
- No manga, no recurring sync
- No admin/CLI tooling beyond the single seed script + Makefile target

## Decisions

**Media table — natural key on AniList id.**
`media.id` is AniList's own numeric media id (not a surrogate autoincrement column). AniList ids are stable, and using them directly makes the seed script's upsert trivial (`ON CONFLICT (id) DO UPDATE`) and makes it obvious how to cross-reference a record back to AniList during debugging. Columns:
- `id: int` (PK, = AniList media id)
- `title: str` — AniList's `title.romaji` (the conventional display form for anime)
- `genres: list[str]` — Postgres `ARRAY(String)`, not a join table (small fixed vocabulary, no query patterns yet that need normalization — matches project's portfolio-scale/no-premature-complexity stance)
- `average_score: int | None`, `popularity: int | None` — AniList's own fields, nullable (some entries lack scores)
- `description: str | None` — AniList's description with HTML tags stripped (`re.sub(r"<[^>]+>", "", raw)`)
- `embedding: Vector(768) | None` — `pgvector`'s SQLAlchemy `Vector` type, nullable so a row can exist even if embedding generation fails for it
- `created_at`, `updated_at`: `TIMESTAMPTZ`, server-defaulted / updated on upsert

**Embedding: `nomic-embed-text` (768-dim) via `langchain-ollama`'s `OllamaEmbeddings`, batched.**
Embed `f"{title}\n\n{description}"` per record (title alone is too sparse for similarity search; matches how Router will later query by free-text/genre intent). Use `OllamaEmbeddings.embed_documents(texts)` in batches (e.g. 50 at a time) rather than one call per record — same total work, far fewer round trips to Ollama.

**AniList client: paginated GraphQL query, popularity-sorted, anime only.**
Single GraphQL query using AniList's `Page(page, perPage)` + `media(type: ANIME, sort: POPULARITY_DESC)` against `https://graphql.anilist.co`, `perPage: 50`, looping pages until `page.pageInfo.hasNextPage` is false or the configured seed size (~500) is reached. A fixed delay between requests (default 0.7s, configurable) plus a retry-with-backoff on HTTP 429 (honoring AniList's `Retry-After` header if present) keeps the script under AniList's rate limit without needing a general-purpose retry library.

**New settings, not hardcoded constants.**
Added to `Settings`: `anilist_api_url` (default `https://graphql.anilist.co`), `anilist_seed_size` (default `500`), `anilist_request_delay_seconds` (default `0.7`). Keeps the script tunable (e.g. a smaller seed for a quick local test) without editing code, consistent with how `ollama_base_url` is already handled.

**Upsert via SQLAlchemy Core `insert(...).on_conflict_do_update()`.**
Not the ORM session's merge — a single batched statement per page of results is simpler and faster for a seed script than per-row ORM round trips, and conflict handling (re-running the script updates scores/popularity/embeddings without duplicating rows) is exactly what `ON CONFLICT` is for.

**Preflight check before fetching anything.**
The script pings Ollama (`GET {ollama_base_url}/api/tags`) and confirms `nomic-embed-text` is in the pulled-models list before starting the AniList fetch, failing fast with a clear message ("run `ollama pull nomic-embed-text`") rather than fetching 500 records and failing on the first embed call.

## Risks / Trade-offs

- [AniList rate-limits or is briefly unavailable mid-run] → Script fetches page-by-page and upserts per page (not one giant transaction at the end), so a re-run after a failure resumes cheaply — already-seeded pages are just re-upserted, not re-fetched from scratch, but since AniList has no cursor-resume concept here the safe fallback is simply "rerun the script"; idempotent upsert makes that cheap.
- [HTML-stripped descriptions lose some formatting] → Acceptable for a demo dataset; not worth a full HTML parser dependency.
- [Sequential embedding of 500 records is slow] → Mitigated by batched `embed_documents` calls instead of one call per record; still a one-time cost paid once per developer machine, not per request.
- [`genres` as a raw array blocks future genre-level querying/indexing] → Acceptable now; if a later change needs it, normalizing is a contained follow-up migration, not a blocker today.

## Migration Plan

Single new Alembic revision, `down_revision` = the existing `7383b049f733_enable_pgvector_extension`, creating the `media` table (including the `vector(768)` column, which requires the `vector` extension already enabled by that prior revision). No data migration — the table starts empty; the seed script populates it. Downgrade drops the table.
