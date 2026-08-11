## Why

The 4 agent-pattern demos (Pipeline, Router, Reflection, Orchestrator) on the frontend currently run entirely on hand-authored mock data and a mock language model — no real backend exists yet to back them. This change stands up that backend: a media query endpoint over the seeded AniList catalog plus one LangGraph-backed FastAPI endpoint per pattern, streaming real Ollama-generated text, so the demos can eventually run against a real service instead of mocks.

## What Changes

- Add a shared media query capability: `GET` endpoints to fetch media by genre (paginated, sorted) and search media by title, backed by the existing `media` table.
- Add a Pipeline endpoint: linear LangGraph (fetch by genre → filter by score → rank → LLM-written digest), streaming the digest as plain text.
- Add a Router endpoint: LangGraph classifier node (genre/pgvector-based) with a conditional edge to one of several specialist-agent nodes, streaming that agent's LLM recommendation as plain text.
- Add a Reflection endpoint: LangGraph draft → critique → conditional revise loop (bounded by a max-iteration cap), streaming the final revised text.
- Add an Orchestrator endpoint: LangGraph orchestrator node fanning out to parallel worker nodes (genre, score, LLM synopsis) converging into a compile node, streaming the compiled report.
- All 4 pattern endpoints stream plain text, compatible with the Vercel AI SDK's text-stream protocol (no data-stream/tool protocol upgrade in this change).
- Add `langchain-ollama`-based `ChatOllama`/`OllamaEmbeddings` clients under `app/core/` for reuse across patterns.

This change fixes the frontend-facing contract (routes, payload shapes, streaming protocol) for all 4 patterns. The frontend itself is a separate project and needs its own follow-up change(s) to actually call these endpoints instead of its mocks — not assumed here.

## Capabilities

### New Capabilities
- `media-query-api`: HTTP endpoints (fetch-by-genre, search-by-title) over the `media` table, shared by multiple patterns.
- `pipeline-pattern`: linear fetch → filter → rank → summarize LangGraph endpoint.
- `router-pattern`: classifier → specialist-agent LangGraph endpoint.
- `reflection-pattern`: draft → critique → revise-loop LangGraph endpoint.
- `orchestrator-pattern`: fan-out/fan-in parallel-workers LangGraph endpoint.

### Modified Capabilities
(none — `media-catalog` covers table schema only; querying it is new, not a change to that spec's requirements)

## Impact

- New code: `app/media/` (repository + router), `app/patterns/{pipeline,router,reflection,orchestrator}/` (`graph.py`, `router.py`, `schemas.py` each), Ollama client setup in `app/core/`.
- Modified: `app/core/app.py` (mount new routers), `app/core/config.py` (any new settings, e.g. model names, iteration caps).
- New dependency usage (already in `pyproject.toml`): `langgraph`, `langchain`, `langchain-ollama`.
- Requires local Ollama serving `qwen2.5:14b-instruct` and `nomic-embed-text`, and a seeded `media` table (existing `make seed`).
