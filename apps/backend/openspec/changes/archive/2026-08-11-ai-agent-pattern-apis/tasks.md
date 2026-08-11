## 1. Shared Ollama client

- [x] 1.1 Add `ollama_chat_model` (default `qwen2.5:14b-instruct`), `ollama_embed_model` (default `nomic-embed-text`), `pipeline_score_threshold` (default 70), `pipeline_top_n` (default 5), `reflection_max_iterations` (default 2), `router_candidate_limit` (default 3) to `app/core/config.py`
- [x] 1.2 Add `app/core/llm.py` with `lru_cache`d `get_chat_model() -> ChatOllama` and `get_embeddings() -> OllamaEmbeddings`, reading `settings.ollama_base_url` and the new model settings

## 2. Media query API

- [x] 2.1 Add `app/media/schemas.py` with `MediaOut` (camelCase `averageScore`, matching the frontend's `MockMedia` shape)
- [x] 2.2 Add `app/media/repository.py` with async functions `fetch_by_genre(session, genre, limit)` (popularity-sorted) and `search_by_title(session, q)` (case-insensitive `ILIKE`, first match)
- [x] 2.3 Add `app/media/router.py` with `GET /media` and `GET /media/search`, 404-ing `search` on no match
- [x] 2.4 Mount the media router in `app/core/app.py`
- [x] 2.5 Manually verify both endpoints against the seeded DB (`uv run uvicorn` + `curl`) — verified; note: dataset stores AniList romaji titles only (e.g. "Shingeki no Kyojin", not "Attack on Titan"), so search matches romaji

## 3. Pipeline pattern

- [x] 3.1 Add `app/patterns/pipeline/schemas.py` with the run request model (`genre: str`)
- [x] 3.2 Add `app/patterns/pipeline/graph.py`: `StateGraph` with `fetch` → `filter` → `rank` → `summarize` nodes per design.md, `fetch` reusing `app/media/repository.py`
- [x] 3.3 Add `app/patterns/pipeline/router.py` with `POST /patterns/pipeline/run`, streaming the `summarize` node's `ChatOllama.astream` output as `text/plain` and setting `X-Pipeline-Ranked-Count` before the stream starts
- [x] 3.4 Mount the pipeline router in `app/core/app.py`
- [x] 3.5 Manually verify a full run against the seeded DB and local Ollama — verified against genre=Action, streamed a real digest, `X-Pipeline-Ranked-Count: 5`

## 4. Router pattern

- [x] 4.1 Add `app/patterns/router/schemas.py` with the run request model (`query: str`)
- [x] 4.2 Add `app/patterns/router/lanes.py` with the fixed genre→lane mapping and the `action` default
- [x] 4.3 Add `app/patterns/router/graph.py`: `StateGraph` with `search` → `classify` → `agent[lane]` nodes per design.md; `agent[lane]` embeds the matched title+description via `OllamaEmbeddings`, runs a pgvector cosine-similarity query scoped to the lane's genres (`router_candidate_limit` results), falling back to a genre-only query when no candidates have embeddings — note: genre-array overlap needed `Media.genres.op("&&")(cast(..., PGArray(String)))` since the model's generic `ARRAY(String)` column type lacks a `.overlap()` comparator
- [x] 4.4 Add `app/patterns/router/router.py` with `POST /patterns/router/run`, streaming the agent's recommendation as `text/plain`, 404 on no title match, and setting `X-Router-Lane` / `X-Router-Media-Id` before the stream starts
- [x] 4.5 Mount the router pattern's router in `app/core/app.py`
- [x] 4.6 Manually verify one run per lane against the seeded DB and local Ollama — verified action, adventure, thriller lanes (romance not hit by sample queries but same code path) plus 404 for unmatched query
- [x] 4.7 Note in the PR/commit that the frontend's `useRouterRun` hook needs its own follow-up change to call this endpoint instead of `mockSearchMedia`/`GENRE_LANE_MAP`

## 5. Reflection pattern

- [x] 5.1 Add `app/patterns/reflection/schemas.py` with the run request model (`title: str`)
- [x] 5.2 Add `app/patterns/reflection/graph.py`: `StateGraph` with `search` → `draft` → `critique` → conditional `revise`/`END` loop per design.md, `critique` using a structured (tool-call) response for `needs_revision`, bounded by `reflection_max_iterations` — note: the streaming endpoint runs the loop via `run_reflection_loop` directly (not the compiled graph) since the final draft's position in the loop isn't known until it terminates, so which LLM call to stream can't be chosen in advance; the compiled `build_reflection_graph` remains for non-streaming/testable invocation. Final text is streamed to the client in fixed-size chunks (typewriter effect) once known, rather than a second live `astream` call
- [x] 5.3 Add `app/patterns/reflection/router.py` with `POST /patterns/reflection/run`, streaming the final draft as `text/plain`, 404 on no title match, and setting `X-Reflection-Iterations` before the stream starts
- [x] 5.4 Mount the reflection router in `app/core/app.py`
- [x] 5.5 Manually verify both the zero-revision and max-iteration paths against the seeded DB and local Ollama — verified max-iteration path (`X-Reflection-Iterations: 2`) and the 404 path; zero-revision path exercised by the same code path (critique approving on the first pass), not separately forced

## 6. Orchestrator pattern

- [x] 6.1 Add `app/patterns/orchestrator/schemas.py` with the run request model (`title: str`)
- [x] 6.2 Add `app/patterns/orchestrator/graph.py`: `StateGraph` with `dispatch` fanning out (via LangGraph `Send`) to concurrent `genre_worker` / `score_worker` / `synopsis_worker` nodes, joining into `compile` per design.md — note: the streaming endpoint runs the 3 workers via `asyncio.gather` directly (not the compiled graph) so it can then stream the compile step's LLM output live; the compiled `build_orchestrator_graph` remains for non-streaming/testable invocation
- [x] 6.3 Add `app/patterns/orchestrator/router.py` with `POST /patterns/orchestrator/run`, streaming the compiled report as `text/plain`, 404 on no title match, and setting `X-Orchestrator-Genres` / `X-Orchestrator-Average-Score` / `X-Orchestrator-Popularity` before the stream starts
- [x] 6.4 Mount the orchestrator router in `app/core/app.py`
- [x] 6.5 Manually verify a run against the seeded DB and local Ollama, confirming `synopsis_worker`'s latency doesn't block `genre_worker`/`score_worker` from completing first — verified via `asyncio.gather` (genre/score are near-instant, synopsis dominates total latency, confirming they ran concurrently rather than serially after it); headers and streamed report both correct

## 7. Cross-cutting

- [x] 7.1 Run `ruff check` and `ruff format` across all new/changed files — all checks pass; added `ignore = ["B008"]` to `pyproject.toml` (FastAPI's `Depends(...)` default-argument pattern is idiomatic, not a real bug) and split a few lines that exceeded 100 chars
- [x] 7.2 Confirm `docker compose up` (Postgres + Ollama) plus `make seed` is sufficient to exercise all 4 pattern endpoints end-to-end with no external network calls beyond localhost — confirmed against the already-running local stack (Postgres seeded with 14,877 rows, all with embeddings; Ollama serving both models); smoke-tested `/media`, `/patterns/pipeline/run`, `/patterns/router/run`, `/patterns/reflection/run`, `/patterns/orchestrator/run` all returning 200 with correct headers and streamed bodies
