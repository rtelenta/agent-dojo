## 1. Shared setup

- [x] 1.1 Add a client `app/providers.tsx` wrapping children in a TanStack Query `QueryClientProvider` (one `QueryClient` instance via `useState`), and render it inside `app/layout.tsx` around `{children}`
- [x] 1.2 Add the `tealPulse` and `hankoPop` `@keyframes` plus a `animate-teal-pulse` utility to `app/globals.css`, matching the timings/values in `design/Agent Dojo Landing Page.dc.html`
- [x] 1.3 Add `hooks/useReducedMotion.ts` (reads `prefers-reduced-motion` via `matchMedia`, returns a boolean)
- [x] 1.4 Add `hooks/useIntervalTick.ts` (generic `setInterval`-driven numeric tick, cleaned up on unmount, paused when reduced motion is on)

## 2. Shared design-system primitives

- [x] 2.1 Add `components/PatternNode.tsx` — cream card taking `status: "queued" | "running" | "streaming" | "done"`, `label`, `sub`; renders the hanko stamp + status label per state per `design/README.md`'s "Node states" section
- [x] 2.2 Add `components/KanjiWatermark.tsx` — absolutely-positioned oversized kanji glyph per pattern section
- [x] 2.3 Add `components/EyebrowLabel.tsx` — mono kicker/eyebrow text primitive (used for both the hero kicker and pattern-section eyebrows)

## 3. Mock data layer

- [x] 3.1 Add `utils/mockAniList.ts` — `MockMedia` type and a small sample catalog (titles/genres/scores/synopses) covering the Pipeline genres and the Router/Reflection/Orchestrator sample titles named in the design files
- [x] 3.2 Add `mockSearchMedia(query)` and `mockFetchByGenre(genre)` async functions to `utils/mockAniList.ts`, resolving off an artificial 400–700ms delay, rejecting when no sample matches

## 4. Mock AI layer

- [x] 4.1 Add `utils/mockCompletions.ts` — response text templates for the 6 prompt kinds (`pipeline-digest`, `router-recommendation`, `reflection-draft`, `reflection-critique`, `reflection-revise`, `orchestrator-synopsis`), each a function of the matched mock media
- [x] 4.2 Add `utils/mockLanguageModel.ts` — builds an `ai/test` `MockLanguageModelV4` whose `doStream` streams the resolved template text via `simulateReadableStream`
- [x] 4.3 Add `app/api/mock-completion/route.ts` — `POST` handler reading `{ kind, ...params }`, resolving the response text from `utils/mockCompletions.ts`, and returning `streamText({ model, prompt }).toTextStreamResponse()`

## 5. Landing page — static sections

- [x] 5.1 Add `messages/en.json` / `messages/es.json` `landing` namespace: hero kicker/subtitle, how-it-works copy, footer labels
- [x] 5.2 Add `features/landing/components/Hero.tsx` — kicker, "AGENT DOJO" heading, subtitle, cream rule (no hanging-scroll links yet)
- [x] 5.3 Add `features/landing/components/HowItWorks.tsx` — 3-column strip
- [x] 5.4 Add `features/landing/components/Footer.tsx`
- [x] 5.5 Add `features/landing/pages/HomePage.tsx` composing Hero/HowItWorks/Footer, and rewrite `app/page.tsx` as a thin shell rendering it

## 6. Landing page — hanging-scroll links + pattern sections shell

- [x] 6.1 Add `components/PatternSection.tsx` — shared shell (kanji watermark, eyebrow, title, description, "OPEN [X] DEMO →" link to `/demo?tab=<pattern>`, 2-col meta rows + diagram-panel grid), taking pattern copy and a `diagram` slot as props
- [x] 6.2 Add the 4 hanging-scroll pattern-link cards to `Hero.tsx`, linking to each section's anchor id
- [x] 6.3 Add `messages/en.json` / `messages/es.json` `landing` entries for each pattern section's title/description/meta rows (BEST FOR / EXAMPLE / LATENCY)

## 7. Landing page — decorative diagrams (Pipeline, Reflection, Orchestrator)

- [x] 7.1 Add `features/pipeline/hooks/usePipelineCycle.ts` — ports the prototype's tick-modulo phase derivation (cycle length 6) using `useIntervalTick`
- [x] 7.2 Add `features/pipeline/components/PipelineDiagram.tsx` — renders the FETCH→FILTER→RANK→SUMMARIZE `PatternNode` row from `usePipelineCycle`'s phase
- [x] 7.3 Add `features/reflection/hooks/useReflectionCycle.ts` (cycle length 5) and `features/reflection/components/ReflectionDiagram.tsx` (DRAFT→CRITIQUE→REVISE row + iteration counter line)
- [x] 7.4 Add `features/orchestrator/hooks/useOrchestratorCycle.ts` (cycle length 5) and `features/orchestrator/components/OrchestratorDiagram.tsx` (hub + 3 worker nodes with connector lines)

## 8. Landing page — interactive Router teaser

- [x] 8.1 Add `features/router/hooks/useRouterDemo.ts` — click-to-select state machine (`idle → classifying → routing → done`) over the static `ROUTER_TITLES`/`ROUTER_LANES` sample data, ported from the prototype's `selectRouterTitle`
- [x] 8.2 Add `features/router/components/RouterDemo.tsx` — title chips, classifier node, specialist-lane grid, wired to `useRouterDemo`

## 9. Landing page — assembly

- [x] 9.1 Wire `PipelineDiagram`, `RouterDemo`, `ReflectionDiagram`, `OrchestratorDiagram` into 4 `PatternSection` instances inside `HomePage.tsx`, in the order Pipeline → Router → Reflection → Orchestrator with matching section ids

## 10. Demo canvas — shell

- [x] 10.1 Add `messages/en.json` / `messages/es.json` `demo` namespace: tab labels, back link, live-status text, per-tab intro copy, input placeholders, run-button labels
- [x] 10.2 Add `features/demo/context/TraceLogContext.tsx` — `TraceEntry[]` state + `addLog(tag, msg)` / `updateLog(id, msg)`, provided once per canvas page
- [x] 10.3 Add `features/demo/components/DemoTabs.tsx` — sticky header: back link, 4 tab buttons (kanji + label, active-tab teal underline/glow), LIVE status indicator with blinking dot
- [x] 10.4 Add `features/demo/pages/DemoPage.tsx` — accepts `initialTab`, wraps content in `TraceLogProvider`, renders `DemoTabs` + the active tab's panel (panels stubbed as placeholders for now)
- [x] 10.5 Add `app/demo/page.tsx` — thin shell reading `searchParams.tab` and rendering `DemoPage`

## 11. Demo canvas — Pipeline tab

- [x] 11.1 Add `features/pipeline/hooks/usePipelineRun.ts` — `useMutation` chaining `mockFetchByGenre` → filter/rank (client-side) → `useCompletion` call with `kind: "pipeline-digest"`, logging each transition via `TraceLogContext`
- [x] 11.2 Add `features/pipeline/components/PipelineTab.tsx` — genre `<select>`, RUN button, `PatternNode` row bound to `usePipelineRun`'s step statuses, trace log list filtered to the `pipeline` tag
- [x] 11.3 Render `PipelineTab` from `DemoPage` when the active tab is `pipeline`

## 12. Demo canvas — Router tab

- [x] 12.1 Add `features/router/hooks/useRouterRun.ts` — `useMutation` chaining `mockSearchMedia` → genre→lane classification → `useCompletion` with `kind: "router-recommendation"`, with error handling per the design's error-reset rule
- [x] 12.2 Add `features/router/components/RouterTab.tsx` — text input (Enter-to-run), RUN button, matched-media line, classifier node, specialist-lane grid, trace log
- [x] 12.3 Render `RouterTab` from `DemoPage` when the active tab is `router`

## 13. Demo canvas — Reflection tab

- [x] 13.1 Add `features/reflection/hooks/useReflectionRun.ts` — `useMutation` chaining `mockSearchMedia` → 3 sequential `useCompletion` calls (`reflection-draft` → `reflection-critique` → `reflection-revise`), each awaiting the previous stream's completion before starting the next
- [x] 13.2 Add `features/reflection/components/ReflectionTab.tsx` — text input, RUN button, DRAFT→CRITIQUE→REVISE `PatternNode` row, trace log
- [x] 13.3 Render `ReflectionTab` from `DemoPage` when the active tab is `reflection`

## 14. Demo canvas — Orchestrator tab

- [x] 14.1 Add `features/orchestrator/hooks/useOrchestratorRun.ts` — `useMutation` fetching the base record via `mockSearchMedia`, then genre/score workers resolving on fixed timeouts (500ms/700ms) and a `useCompletion` call (`kind: "orchestrator-synopsis"`) for the synopsis worker, compiling a final trace line once all three finish
- [x] 14.2 Add `features/orchestrator/components/OrchestratorTab.tsx` — text input, RUN button, hub + 3-worker diagram, trace log
- [x] 14.3 Render `OrchestratorTab` from `DemoPage` when the active tab is `orchestrator`

## 15. Verification

- [x] 15.1 Run `bun run build` and confirm both `/` and `/demo` compile with no errors
- [x] 15.2 Run `bun run dev` and manually compare `/` against `design/screenshots/landing-page.png` and `/demo?tab=pipeline` against `design/screenshots/demo-pipeline-tab.png` for visual fidelity
- [x] 15.3 Manually run all 4 canvas demos end-to-end (including an unmatched-title error case) and confirm no request is made to any external host (check the Network tab)
- [x] 15.4 Run `bun run lint` and fix any reported issues
