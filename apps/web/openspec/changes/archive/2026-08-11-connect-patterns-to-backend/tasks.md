## 1. Backend API client

- [x] 1.1 Add `NEXT_PUBLIC_BACKEND_URL` support (env var, default `http://127.0.0.1:8000`) in a single constant/util
- [x] 1.2 Create `utils/backendApi.ts` with `getMediaByGenre(genre, limit?)` and `searchMedia(query)` wrapping `GET /media` and `GET /media/search`, typed from the `MediaOut` shape (`id`, `title`, `genres`, `averageScore`, `popularity`, `description`, all nullable except `id`/`title`/`genres`)
- [x] 1.3 Add `runPattern(pattern, body)` to `utils/backendApi.ts`: POSTs to `/patterns/{pattern}/run`, returns the `Response` (or `{ headers, textStream }`) so callers can read custom headers and stream the decoded text body
- [x] 1.4 Add error handling in the client: non-2xx responses throw an `Error` with the backend's `detail` message (or a generic message if unparseable/network failure)

## 2. Pipeline hook migration

- [x] 2.1 Replace `mockFetchByGenre` in `usePipelineRun` with `getMediaByGenre` from the backend client
- [x] 2.2 Replace the `useCompletion`/`/api/mock-completion` call with `runPattern("pipeline", { genre })`, streaming the response body into the trace log via the SUMMARIZE node's log entry
- [x] 2.3 Use the `X-Pipeline-Ranked-Count` header to narrate the RANK step's trace-log line (count-based, since per-title ranked data isn't returned)
- [x] 2.4 Update error handling to catch backend client errors and drive the existing `ERROR →` + reset-to-idle path
- [x] 2.5 Manually verify the Pipeline tab end-to-end against the running backend

## 3. Router hook migration

- [x] 3.1 Replace `mockSearchMedia` in `useRouterRun` with `searchMedia` from the backend client for the SEARCH step's display data (title/genres), handling the 404 "no match" case via `ERROR →`
- [x] 3.2 Replace the client-side `GENRE_LANE_MAP` guess with `runPattern("router", { query })`'s `X-Router-Lane` response header for the CLASSIFY step
- [x] 3.3 Stream the run's response body into the AGENT step's trace-log entry
- [x] 3.4 Manually verify the Router tab end-to-end, including an unmatched-title error case

## 4. Reflection hook migration

- [x] 4.1 Replace `mockSearchMedia` in `useReflectionRun` with `searchMedia` for the initial FETCH/lookup step, handling the 404 case via `ERROR →`
- [x] 4.2 Replace the 3 separate `complete()` calls (draft/critique/revise) with a single `runPattern("reflection", { title })` call; move DRAFT and CRITIQUE nodes to "done" (with a trace-log line noting the step, no separately streamed text) once the run starts, and stream the final draft text into the REVISE node
- [x] 4.3 Use `X-Reflection-Iterations` to annotate the REVISE trace-log line with the loop count
- [x] 4.4 Manually verify the Reflection tab end-to-end
- [x] 4.5 Update `features/reflection/components/ReflectionTab.tsx`/`ReflectionDiagram.tsx` if they assumed separate draft/critique/revise streamed text

## 5. Orchestrator hook migration

- [x] 5.1 Replace `mockSearchMedia` in `useOrchestratorRun` with `searchMedia` for the DISPATCH step, handling the 404 case via `ERROR →`
- [x] 5.2 Replace the synopsis `complete()` call and the two `sleep()`-timed GENRE/SCORE log lines with a single `runPattern("orchestrator", { title })` call; move GENRE and SCORE nodes to "done" together using the `X-Orchestrator-Genres`/`X-Orchestrator-Average-Score`/`X-Orchestrator-Popularity` headers once the run starts, and stream the compiled report text into the SYNOPSIS/COMPILE nodes per current copy conventions
- [x] 5.3 Manually verify the Orchestrator tab end-to-end

## 6. Cleanup

- [x] 6.1 Remove `utils/mockAniList.ts`, `utils/mockCompletions.ts`, `utils/mockLanguageModel.ts`, `app/api/mock-completion/route.ts` once no hook references them
- [x] 6.2 Remove the now-unused `@ai-sdk/react` `useCompletion` import from all 4 hooks (or the whole dependency, if nothing else in the app uses it — check first)
- [x] 6.3 Update the `/demo` live-status indicator copy (e.g. "LIVE · MOCK DATA + AI" → "LIVE") per the updated spec
- [x] 6.4 Update Spanish copy in `messages/es.json` for any changed English strings from 6.3

## 7. Verification

- [x] 7.1 Run the full `/demo` flow for all 4 tabs against the live backend, confirming no console errors and no requests to removed mock endpoints
- [x] 7.2 Confirm CORS works as expected (already verified: `access-control-allow-origin: http://localhost:3000`) against the actual dev server port in use
- [x] 7.3 Run lint/typecheck (`bun run lint` / project equivalent) to confirm removed files leave no dangling imports
