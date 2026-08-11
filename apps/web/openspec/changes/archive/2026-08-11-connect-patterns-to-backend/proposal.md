## Why

The `/demo` canvas currently drives all 4 agent patterns off mocked AniList-shaped data and a mocked language model, per the `pattern-demo-canvas` spec. A real backend now exists at `http://127.0.0.1:8000` (FastAPI) with a seeded media table and one streaming `/patterns/<pattern>/run` endpoint per pattern (Pipeline, Router, Reflection, Orchestrator), plus `/media` and `/media/search` for lookups. The demo should call this real backend so visitors see the patterns actually run against live data and a live LLM instead of canned responses.

## What Changes

- **BREAKING**: Replace the mocked data/completion path (`mockFetchByGenre`, `mockSearchMedia`, `/api/mock-completion`, `createMockLanguageModel`) with real HTTP calls to the FastAPI backend for all 4 pattern hooks.
- Add a typed backend API client (base URL from an env var, defaulting to `http://127.0.0.1:8000`) with functions for `GET /media`, `GET /media/search`, and `POST /patterns/{pattern}/run` (streaming plain-text response).
- Rework each pattern hook (`usePipelineRun`, `useRouterRun`, `useReflectionRun`, `useOrchestratorRun`) to:
  - Fetch/search media via the real `/media` endpoints instead of mock async functions.
  - Stream the pattern's AI-generated output by reading the `POST /patterns/{pattern}/run` streaming response body directly (replacing `useCompletion`/`/api/mock-completion`), while preserving the existing node-status (queued → running/streaming → done) and trace-log UX.
  - Surface response headers the backend sends per pattern (e.g. `X-Router-Lane`, `X-Orchestrator-Genres`, `X-Reflection-Iterations`, `X-Pipeline-Ranked-Count`) where the UI currently derives that same info client-side (lane classification, genre/score display, ranked count).
  - Treat backend error responses (404 "no match found", network failure) as the existing `ERROR →` trace-log + reset-to-idle path.
- Update/remove the "mocked data, no real network calls" requirement in `pattern-demo-canvas` and its live-status indicator copy ("LIVE · MOCK DATA + AI") to reflect a real backend connection.
- Remove now-unused mock utilities (`utils/mockAniList.ts`, `utils/mockCompletions.ts`, `utils/mockLanguageModel.ts`) and the `app/api/mock-completion/route.ts` route once no hook references them.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `pattern-demo-canvas`: The "Mocked data and mocked AI, no real network calls" requirement changes to require real calls to the FastAPI backend (data + streamed LLM output), including updated live-status copy and updated error-handling/scenario wording (e.g. "no request to a mock" → "backend request fails/404s"). Trace-log copy requirements about not naming AniList/GraphQL still apply, since the backend abstracts the AniList-sourced media table behind its own API.

## Impact

- Frontend: `features/pipeline/hooks/usePipelineRun.ts`, `features/router/hooks/useRouterRun.ts`, `features/reflection/hooks/useReflectionRun.ts`, `features/orchestrator/hooks/useOrchestratorRun.ts`, plus their tab/diagram components that read status/media/lane.
- New: a backend API client module (e.g. `utils/backendApi.ts` or `lib/api.ts`) and an env var for the backend base URL (e.g. `NEXT_PUBLIC_BACKEND_URL`).
- Removed: `utils/mockAniList.ts`, `utils/mockCompletions.ts`, `utils/mockLanguageModel.ts`, `app/api/mock-completion/route.ts` (pending confirmation nothing else depends on them).
- Spec: `openspec/specs/pattern-demo-canvas/spec.md` (delta in this change).
- External dependency: requires the FastAPI backend (`apps/backend`) running and reachable at the configured URL; CORS must allow the web app's origin (verify during implementation — not yet confirmed on the backend).
- No changes to the backend itself; this change only wires the frontend to the existing `/patterns/*/run` and `/media*` endpoints.
