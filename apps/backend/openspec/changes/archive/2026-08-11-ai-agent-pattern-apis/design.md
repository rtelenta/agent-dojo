## Context

The `media` table is seeded (see `anilist-ingestion`, `media-catalog` specs) but nothing queries it over HTTP yet, and no pattern endpoint exists. All 4 demos on the frontend currently run on hand-authored mocks. This change adds the first real backend surface: a shared media query API and one LangGraph-backed endpoint per pattern, all streaming plain text per the frontend's existing Vercel AI SDK `useCompletion` contract.

Each pattern endpoint executes its whole graph server-side in one request/response cycle. Only the final LLM-authored text streams token-by-token; intermediate step data (filtered lists, classification, critique) is not exposed step-by-step to the client in this change — surfacing structured per-node state (so the frontend's step-node UI can react live) requires the AI SDK data-stream protocol, which is explicitly out of scope here (see proposal). To not lose that data entirely, each response also carries it in `X-*` response headers set before the stream starts, for a future frontend change to opt into reading.

## Goals / Non-Goals

**Goals:**
- Fix the HTTP contract (routes, request/response schemas, streaming protocol) for the media query API and all 4 pattern endpoints.
- Each pattern implemented as a real LangGraph `StateGraph`, calling Ollama (`qwen2.5:14b-instruct` via `ChatOllama`) and Postgres (via the existing async SQLAlchemy session).
- Router's classification and candidate retrieval use the `media.embedding` column (`nomic-embed-text`, pgvector cosine distance).
- Every endpoint is async end-to-end.

**Non-Goals:**
- Frontend integration (separate follow-up change).
- AI SDK data-stream protocol / structured per-node streaming.
- Auth, rate limiting, or multi-tenant concerns.
- Persisting run history/traces server-side (frontend already keeps its own trace log client-side).

## Decisions

### Media query API (`app/media/`)
- `GET /media?genre=<str>&limit=<int=15>` → `list[MediaOut]`, sorted `popularity DESC`, mirroring the mock's `mockFetchByGenre`. 404 is not applicable (empty list is a valid result).
- `GET /media/search?q=<str>` → `MediaOut`, first case-insensitive `title ILIKE '%q%'` match. `404 {"detail": "no match found for \"<q>\""}` if none, mirroring `mockSearchMedia`'s thrown error so pattern endpoints can surface the same "not found" behavior.
- `MediaOut = { id: int, title: str, genres: list[str], averageScore: int | None, popularity: int | None, description: str | None }` — camelCase via Pydantic `alias_generator`/`populate_by_name`, matching the frontend's `MockMedia` shape exactly.
- No node here calls Ollama; pure Postgres reads via SQLAlchemy.

### Pipeline pattern (`app/patterns/pipeline/`)
`POST /patterns/pipeline/run` — request `{ genre: str }` — response: `text/plain` stream (the digest).

Graph:
```
fetch(Postgres, genre) → filter(score >= threshold) → rank(top N by score) → summarize(Ollama chat) → END
```
- `fetch`: reuses the media repository's fetch-by-genre query (limit 15, popularity-sorted).
- `filter`: in-graph, `average_score >= settings.pipeline_score_threshold` (default 70).
- `rank`: in-graph, sort by score desc, `settings.pipeline_top_n` (default 5).
- `summarize`: `ChatOllama.astream`, prompt built from the ranked titles+scores; streamed directly to the client.
- Response headers set pre-stream: `X-Pipeline-Ranked-Count`.
- No branching/retries — same sequence every run, per the proposal.

### Router pattern (`app/patterns/router/`)
`POST /patterns/router/run` — request `{ query: str }` — response: `text/plain` stream (the specialist agent's recommendation).

Graph:
```
search(Postgres, title match) → classify(genre→lane map) → agent[lane](pgvector candidates + Ollama chat) → END
```
- `search`: same lookup as `/media/search`; 404 if no match, mirroring the media API.
- `classify`: deterministic genre→lane table (`action | adventure | romance | thriller`), same mapping the frontend uses today — kept server-side and deterministic (not LLM-based) so classification is fast and reproducible for a live demo; falls back to `action` if no genre matches, matching current frontend behavior.
- `agent[lane]`: pgvector cosine-similarity query (`media.embedding <=> query_embedding`, embedding computed via `OllamaEmbeddings.aembed_query` from the matched title+description) restricted to the lane's genre set, top 3 candidates, then one `ChatOllama` call writes the recommendation sentence naming those 3 titles.
- Response headers set pre-stream: `X-Router-Lane`, `X-Router-Media-Id`.

### Reflection pattern (`app/patterns/reflection/`)
`POST /patterns/reflection/run` — request `{ title: str }` — response: `text/plain` stream (the final revised blurb).

Graph:
```
search(Postgres) → draft(Ollama) → critique(Ollama) --needs_revision?--> revise(Ollama) → critique
                                                    \--else------------> END
```
- `search`: same as Router's, 404 if no match.
- `draft`: `ChatOllama` writes an initial blurb from the description.
- `critique`: `ChatOllama` returns a critique **and** a structured `needs_revision: bool` (via a small JSON-mode/tool-call response, `qwen2.5` supports function calling) so the conditional edge is a real decision, not string-sniffing.
- Conditional edge: loop to `revise` while `needs_revision` and `iterations < settings.reflection_max_iterations` (default 2), else `END`. `revise` writes a new draft incorporating the critique, then loops back to `critique`.
- Only the last node's output (the final draft, whichever node ended the loop) streams to the client.
- Response headers: `X-Reflection-Iterations`.

### Orchestrator pattern (`app/patterns/orchestrator/`)
`POST /patterns/orchestrator/run` — request `{ title: str }` — response: `text/plain` stream (the compiled report).

Graph:
```
dispatch(Postgres) --Send--> [genre_worker(Postgres), score_worker(Postgres), synopsis_worker(Ollama)] --> compile(Ollama) → END
```
- `dispatch`: same title lookup, 404 if no match; fans out via LangGraph's `Send` API to 3 parallel worker nodes sharing the fetched record.
- `genre_worker` / `score_worker`: pure data pass-through (no LLM call — they format already-fetched fields), included as separate graph nodes to preserve the pattern's "3 parallel workers" shape even though 2 of them are cheap.
- `synopsis_worker`: `ChatOllama` call, the only worker with real latency — bounds the fan-out time.
- `compile`: waits on all 3 worker outputs (LangGraph's automatic join on shared state), then one final `ChatOllama` call merges them into the streamed report. Relies on `OLLAMA_NUM_PARALLEL` being ≥ 2 so `synopsis_worker` (this graph) and its own eventual `compile` call don't serialize behind other concurrent pattern runs unnecessarily — acceptable for a single-visitor demo.
- Response headers: `X-Orchestrator-Genres`, `X-Orchestrator-Average-Score`, `X-Orchestrator-Popularity`.

### Shared Ollama client (`app/core/llm.py`)
- `get_chat_model() -> ChatOllama` and `get_embeddings() -> OllamaEmbeddings`, both reading `base_url` from `settings.ollama_base_url`, models from new settings `ollama_chat_model` (default `qwen2.5:14b-instruct`) and `ollama_embed_model` (default `nomic-embed-text`). `lru_cache`d like `get_settings`, so each is constructed once per process.

### New settings (`app/core/config.py`)
`ollama_chat_model`, `ollama_embed_model`, `pipeline_score_threshold` (70), `pipeline_top_n` (5), `reflection_max_iterations` (2), `router_candidate_limit` (3) — all with defaults so no `.env` changes are required to run.

## Risks / Trade-offs

- [No step-by-step streaming] → Frontend follow-up change decides whether to adopt the data-stream protocol; until then, the trace-log-per-step UX cannot be driven by these endpoints as-is. Mitigated partially via response headers carrying key structured facts.
- [Single local GPU serializes concurrent chat calls] → Orchestrator's `synopsis_worker` and Router/Reflection's calls could queue behind each other under concurrent visitors; acceptable for a portfolio demo with low concurrency. `OLLAMA_NUM_PARALLEL` mitigates but doesn't eliminate this.
- [LLM-based `needs_revision` classification in Reflection could hallucinate/misparse] → Bound iterations by `reflection_max_iterations` regardless, so the graph always terminates.
- [pgvector candidate query in Router assumes every candidate row has a non-null `embedding`] → Query filters `WHERE embedding IS NOT NULL`; if a lane has zero embedded candidates, `agent[lane]` falls back to a genre-only (non-vector) query so the demo never dead-ends.

## Migration Plan

No schema changes — no new Alembic revision needed. Purely additive routers/graphs mounted onto the existing `create_app()`. Rollback is deleting the new routers from `app/core/app.py`.

## Open Questions

- Whether Router's specialist "agents" should eventually be distinct LangGraph subgraphs per lane (richer per-lane behavior) vs. the single parameterized `agent[lane]` node this design uses — deferred until a real UX need justifies the extra complexity.
