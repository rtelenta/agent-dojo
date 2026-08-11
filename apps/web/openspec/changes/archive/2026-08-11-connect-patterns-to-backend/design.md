## Context

The `/demo` canvas (`pattern-demo-canvas`) has 4 tabs, each backed by a hook (`use<Pattern>Run`) that today:
1. Reads media via `mockFetchByGenre` / `mockSearchMedia` (`utils/mockAniList.ts`, in-memory sample data).
2. Streams AI text via the Vercel AI SDK's `useCompletion` pointed at `POST /api/mock-completion`, a Next.js route handler that runs `streamText` over a fake `LanguageModel` (`utils/mockLanguageModel.ts`) whose output is canned per "kind" (`utils/mockCompletions.ts`).

A FastAPI backend now exists (`apps/backend`) with:
- `GET /media?genre=&limit=` → `MediaOut[]`
- `GET /media/search?q=` → `MediaOut` (single match; presumably 404s on no match — unconfirmed, must verify during implementation)
- `POST /patterns/pipeline/run` `{genre}` → streams `text/plain`, header `X-Pipeline-Ranked-Count`
- `POST /patterns/router/run` `{query}` → streams `text/plain`, headers `X-Router-Lane`, `X-Router-Media-Id`; 404 on no match
- `POST /patterns/reflection/run` `{title}` → streams `text/plain`, header `X-Reflection-Iterations`; 404 on no match
- `POST /patterns/orchestrator/run` `{title}` → streams `text/plain`, headers `X-Orchestrator-Genres`, `X-Orchestrator-Average-Score`, `X-Orchestrator-Popularity`; 404 on no match

All 4 `/patterns/*/run` endpoints do the "fetch/search + classify/rank" work server-side and stream back only the final LLM prose — the intermediate per-step detail the UI currently narrates into the trace log (ranked titles, matched lane, worker outputs) has to come from response headers or a pre-fetch, not from the stream body itself.

The backend is assumed to run locally at `http://127.0.0.1:8000` for this change (per the user-supplied URL); CORS configuration on the backend to allow the web app's origin is a dependency of this change but is backend-side, out of this change's implementation scope — must be verified working before/while wiring the frontend.

## Goals / Non-Goals

**Goals:**
- Replace all mock data + mock completion plumbing in the 4 pattern hooks with real calls to the FastAPI backend, preserving the existing node-status/trace-log UX (queued → running/streaming → done).
- Centralize backend access behind one small typed client so the base URL and fetch/stream mechanics aren't duplicated 4 times.
- Keep each hook's public interface (returned state/setters) stable enough that tab/diagram components need no restructuring beyond what the removed mock fields force.
- Update `pattern-demo-canvas` spec + live-status copy to stop claiming "mock data".

**Non-Goals:**
- No changes to the backend (`apps/backend`) itself.
- No new pattern types or UI redesign — same 4 tabs, same step nodes, same trace log.
- No auth/session handling for the backend calls (none exists on the backend today).
- No offline/mock fallback mode — if the backend is unreachable, the run errors like any other backend failure (existing `ERROR →` + reset-to-idle path).

## Decisions

**1. `fetch` + `ReadableStream` reader instead of `useCompletion`/Vercel AI SDK for streaming.**
The backend streams raw `text/plain` chunks, not the Vercel AI SDK's data-stream protocol. `useCompletion` already supports `streamProtocol: "text"` (as used today against the mock route), so the simplest change is to point `useCompletion`'s `api` at the backend's absolute URL and keep using it — *if* it supports plain `fetch` to a cross-origin absolute URL and POST body shape matching what the backend expects (`{genre}` / `{query}` / `{title}`, not `{prompt}`). Since the backend's request schema differs per pattern and doesn't take a free-form `prompt`, `useCompletion`'s fixed `{prompt, ...body}` payload doesn't map cleanly. Decision: drop `useCompletion` for these calls and stream manually via `fetch(...).body.getReader()`, decoding chunks with `TextDecoder` and appending to the trace log — same incremental-reveal effect, full control over the request body and response headers.
  - Alternative considered: keep `useCompletion` and adapt the backend request shape client-side. Rejected — fights the library for no benefit once the payload shape can't match its `{prompt}` assumption, and we still need to read custom response headers (`useCompletion` doesn't expose them).

**2. One shared `streamPatternRun` helper in a new backend API client, not 4 bespoke fetch calls.**
Add `utils/backendApi.ts` (or `lib/backendApi.ts`, matching existing `utils/` convention) exporting:
- `getMediaByGenre(genre, limit?)`, `searchMedia(query)` — thin wrappers over `GET /media`, `GET /media/search`.
- `runPattern(pattern, body): { headers: Headers; textStream: AsyncIterable<string> }` (or similar) — wraps `fetch(POST /patterns/{pattern}/run)`, returns response headers synchronously (after the fetch resolves, before the body finishes) plus an async generator over decoded chunks, so callers can read headers immediately and stream the body into the trace log.
  Rejected alternative: duplicate the fetch+decode logic in each hook — more surface area for the same bug across 4 files.

**3. Backend base URL via `NEXT_PUBLIC_BACKEND_URL`, default `http://127.0.0.1:8000`.**
Client components (hooks are `"use client"`) call the backend directly from the browser, so the URL must be a `NEXT_PUBLIC_*` env var. Default to the URL the user supplied so the demo works out of the box in local dev without requiring `.env` setup; document the var in README/`.env.example` if one exists.

**4. Use response headers to recover the "narrated step" details the mocks currently fabricate client-side.**
- Router: `X-Router-Lane` replaces the client-side `GENRE_LANE_MAP` guess — trace log's CLASSIFY entry uses the real lane from the backend.
- Orchestrator: `X-Orchestrator-Genres`, `X-Orchestrator-Average-Score`, `X-Orchestrator-Popularity` replace the client-computed "GENRE WORKER"/"SCORE WORKER" log lines — since the backend runs those workers server-side and only exposes the result via headers, the trace log's GENRE/SCORE entries fire together once headers are available (not staggered with separate `sleep()`s as today), landing before/alongside the streamed synopsis+compile text.
- Pipeline: `X-Pipeline-Ranked-Count` gives the FILTER/RANK step a real count to narrate; the actual ranked title list isn't returned (backend only streams the digest text), so the RANK trace-log line narrates the count, not per-title scores as it does today with mock data.
- Reflection: `X-Reflection-Iterations` tells the trace log how many draft/critique/revise cycles ran; the backend returns only the *final* draft in one stream, not separate draft/critique/revise text per stage. The 3-step (draft/critique/revise) node UI collapses to: DRAFT+CRITIQUE run server-side (their node states move straight to "done" once the stream starts, since there's no separate client-visible output for them), REVISE is the streamed final text.
  - This is a real UX shift from today's mock (which streams 3 separate completions). Flagged as an accepted trade-off in Risks below, since the backend only exposes one combined endpoint.

**5. Media list/search calls stay separate `fetch`s to `/media` and `/media/search`, run before the pattern's `/run` call where the hook needs the record for display (e.g. Router's `media`/`lane` state, Orchestrator's `media` state).**
The `/patterns/*/run` endpoints already do their own server-side lookup, but the hooks currently show the matched title/genres/score in the UI *before* the AI text starts streaming (e.g. Router's "SEARCH → found X" log line, `media` state passed to `RouterTab`). To keep that UX, call `GET /media/search?q=` from the hook first for display purposes, then call `POST /patterns/router/run` for the actual run — accepting a minor duplicate lookup server-side. Pipeline instead uses `GET /media?genre=` directly since that's the FETCH step's real source list.
  - Alternative: rely solely on `/run`'s response headers for display data post-hoc. Rejected for Router/Orchestrator/Reflection because the SEARCH/DISPATCH/FETCH node needs to reach "done" with the found title *before* the run call, matching current UX; headers only arrive once `/run`'s response starts.

## Risks / Trade-offs

- [Reflection's 3-node UI (draft/critique/revise) no longer maps 1:1 to 3 distinct AI calls, since the backend does the whole loop server-side and streams only the final draft] → Show DRAFT and CRITIQUE nodes transitioning to "done" without their own streamed text (just an trace-log line noting the step happened), and stream only the final REVISE text; note `X-Reflection-Iterations` in that log line so visitors still see loop count.
- [Orchestrator's GENRE/SCORE "workers" are no longer separately timed client-side (`sleep(500)`/`sleep(700)`) since the backend runs them server-side and only surfaces results via headers after the whole request resolves] → Both nodes flip to "done" together once headers are readable (which happens as soon as the streaming response starts), losing the staggered-completion visual but keeping correctness.
- [CORS] Confirmed already allowed for `http://localhost:3000` (verified via live preflight against the running backend) — no mitigation needed, no proxy route required.
- [`/media/search` 404 on no match] Confirmed via live request (`404 {"detail": "no match found for ..."}`) — maps directly onto the existing `ERROR →` trace-log path.
- [Losing `mockFetchByGenre`'s guaranteed-shape sample data means real backend data quality (nulls in `averageScore`/`popularity`/`description` per `MediaOut`'s `anyOf null` fields) can surface edge cases (e.g. `null` averageScore breaking a `≥ 70` filter narration)] → Handle nulls defensively in any client-side narration; the pattern's own filtering/ranking logic is now entirely server-side anyway, so this mostly affects display strings.

## Migration Plan

1. Add `utils/backendApi.ts` with the media + streaming-run helpers, and `NEXT_PUBLIC_BACKEND_URL`.
2. Migrate one hook at a time (suggest Pipeline first, simplest), verifying manually against the running backend before moving to the next.
3. Once all 4 hooks are migrated and manually verified, remove `utils/mockAniList.ts`, `utils/mockCompletions.ts`, `utils/mockLanguageModel.ts`, `app/api/mock-completion/route.ts`.
4. Update `pattern-demo-canvas` spec (delta in this change) and the live-status indicator copy.
5. Rollback: since this is local demo-only code with no persisted data or deployed users, rollback is a plain `git revert` of the change's commit(s) — no data migration involved.

## Open Questions

- ~~Does `GET /media/search` 404 on no match?~~ Confirmed: yes, `404 {"detail": "no match found for \"...\""}`. Treat as the `ERROR →` path.
- ~~Is backend CORS configured for `http://localhost:3000`?~~ Confirmed: yes, `access-control-allow-origin: http://localhost:3000` on a live preflight check. No backend change needed.
- Should `NEXT_PUBLIC_BACKEND_URL` have a checked-in `.env.example` entry, or just a code-level default? (Defaulting in code per Decision 3 unless the project already has an `.env.example` convention.)
