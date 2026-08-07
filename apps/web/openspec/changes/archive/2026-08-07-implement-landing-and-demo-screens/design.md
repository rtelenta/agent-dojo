## Context

`design/README.md` + `design/HANDOFF.md` + the two `.dc.html` files are a high-fidelity, final spec for two screens: the landing page (`Agent Dojo Landing Page.dc.html`) and an interactive demo canvas (`Canvas.dc.html`). The `.dc.html` markup/JS is prototyping-tool syntax, not copyable — it's read here as the visual/behavioral source of truth (colors, spacing, animation timings, copy, state machines) to recreate in idiomatic Next.js/React/Tailwind, per `openspec/config.yaml`'s conventions (already established by `design-system-foundation` and `i18n-client-locale-switching`).

`openspec/config.yaml`'s folder-structure notes (the `use<Pattern>Cycle`/`useRouterDemo` hook names) were written from `HANDOFF.md` alone, which only covers the landing page's component split. The canvas page (tabs, real run flow, trace log, mock AI) isn't named there — this design extends the same per-domain convention to cover it (see Decision 4).

`ai` (v7) and `@ai-sdk/react` (v4) are newly added and postdate most training data; the API surface used below (`streamText`, `.toTextStreamResponse()`, `useCompletion`, `MockLanguageModelV4`, `simulateReadableStream`) was confirmed by reading the installed packages' `.d.ts` files directly, not assumed.

## Goals / Non-Goals

**Goals:**
- Pixel-accurate recreation of both screens: layout, tokens, spacing, copy (verbatim), and animation timings from the design files.
- Full interactivity: the landing page's Router teaser and all 4 canvas demos behave per `README.md`'s run flow (input → run → node states → typewriter trace log → done/error).
- Zero external network calls: all AniList-shaped data comes from mock async functions; all AI-generated text comes from a mock model through the real Vercel AI SDK streaming pipeline.
- Bilingual static UI copy (English/Spanish) via the existing `next-intl` mechanism.

**Non-Goals:**
- Real AniList or Claude/LLM integration, or finalizing the backend REST contract — out of scope per `config.yaml` until a dedicated change.
- Character-art and agent-icon image assets — the design's `<image-slot>` elements are explicitly placeholders with no real art supplied; they're omitted rather than shipped as empty boxes (see Decision 10).
- Automated tests, SEO/OG metadata beyond what already exists.
- Auth, persistence — already project-wide non-goals.

## Decisions

**1. `/demo` route + tab state.** New `app/demo/page.tsx` (Server Component) reads `searchParams.tab` (per `PageProps` in the installed Next.js docs) and passes it as `initialTab` to a client `DemoTabs` shell. Tab clicks after that update local client state only — the URL isn't rewritten on every click. This satisfies README's "tab selection readable from `?tab=` on load" without the extra complexity of syncing `useSearchParams`/`router.replace` on every interaction.

**2. Shared `PatternNode` primitive.** `components/PatternNode.tsx`: cream card taking `status: "queued" | "running" | "streaming" | "done"`, rendering the hanko stamp and status label per status. The teal pulse is a plain CSS `@keyframes tealPulse` added to `globals.css` (Tailwind v4 `@theme` custom animation), not Framer Motion — it's a looping state-driven style swap, not an orchestrated multi-element transition, so it falls under config.yaml's "simple state changes get CSS" rule.

**3. Landing auto-cycle diagrams.** `hooks/useIntervalTick.ts` (generic) drives a numeric tick per pattern; `features/pipeline/hooks/usePipelineCycle.ts`, `features/reflection/hooks/useReflectionCycle.ts`, `features/orchestrator/hooks/useOrchestratorCycle.ts` (names per `config.yaml`) derive phase via the same modulo math as the prototype (`tick % cycleLength`). A new `hooks/useReducedMotion.ts` (also named in `config.yaml`) reads `prefers-reduced-motion`; when set, cycles hold on the "done" frame instead of ticking. Still CSS, not Framer Motion — same rule as Decision 2.

**4. Landing-vs-canvas hook split per pattern.** `config.yaml` names one hook per pattern for the landing page's decorative/teaser diagrams (`usePipelineCycle`, `useRouterDemo`, `useReflectionCycle`, `useOrchestratorCycle`) — these use only the static sample copy baked into the design file, no fetch. The canvas's live, user-triggered demos get a second hook per pattern — `usePipelineRun`, `useRouterRun`, `useReflectionRun`, `useOrchestratorRun` — that layer mock data fetching (Decision 5) and mock AI streaming (Decision 6) onto the same `idle → running/streaming → done` shape. This keeps the landing page's zero-dependency decorative loop separate from the canvas's real (mocked) run flow, avoiding one hook trying to serve two very different call patterns.

**5. Mock data layer.** `utils/mockAniList.ts` exports a typed `MockMedia` shape (`title`, `genres`, `averageScore`, `popularity`, `description`) mirroring AniList's fields, a small in-memory sample catalog, and async functions (`mockSearchMedia(query)`, `mockFetchByGenre(genre)`) that resolve off `setTimeout` (400–700ms, matching the design's own timings) — swappable for real fetches later without touching call sites. Each `-Run` hook calls these through TanStack Query's `useMutation` (not `useQuery`): these are one-shot, user-triggered actions, not cacheable GETs, so mutation semantics fit better than a query key strategy.

**6. Mock AI layer via Vercel AI SDK.** `utils/mockLanguageModel.ts` builds an `ai/test` `MockLanguageModelV4` whose `doStream` returns pre-authored response text (keyed by a `kind` — `pipeline-digest`, `router-recommendation`, `reflection-draft`, `reflection-critique`, `reflection-revise`, `orchestrator-synopsis`) split into chunks via `simulateReadableStream`, so the SDK's real streaming *is* the typewriter effect — no bespoke reveal helper needed. One route handler, `app/api/mock-completion/route.ts`, runs `streamText({ model, prompt }).toTextStreamResponse()`; response templates live in `utils/mockCompletions.ts`. Client-side, each `-Run` hook calls `@ai-sdk/react`'s `useCompletion({ api: "/api/mock-completion", streamProtocol: "text", body: { kind, ... } })`.

**7. Execution trace log.** `features/demo/context/TraceLogContext.tsx` — a `useState<TraceEntry[]>` created once in `features/demo/pages/DemoPage` and exposed via context, with `addLog(tag, msg)` / `updateLog(id, msg)`. Ephemeral UI log state, deliberately kept out of TanStack Query. Each tab panel filters the shared log by its own `tag`, per README.

**8. Errors.** A rejected mock fetch (e.g. no title match) appends an `ERROR → <message>` trace line and resets that pattern's `-Run` state to idle, per README's run-flow spec.

**9. i18n scope.** All static UI copy (headings, labels, buttons, meta text) goes through `next-intl` (`messages/{en,es}.json`, new `landing` and `demo` namespaces). The mock AI response text and mock AniList sample titles/genres are treated as **data**, not authored UI copy, and stay hardcoded English strings inside the mock layer — they stand in for what a real API would return, which wouldn't be translated either.

**10. No image-slot placeholders.** `design/README.md`'s own "Assets" section calls the character-art and agent-icon slots optional placeholders with no real art supplied. Rather than render empty bordered boxes (which would look unfinished, not pixel-accurate), these are omitted; flex layouts collapse cleanly without them.

## Risks / Trade-offs

- [`ai`/`@ai-sdk/react` versions are newer than most training data, so remembered APIs might not match] → Mitigated already: this design's SDK usage was verified against the installed `.d.ts` files before being written down, not assumed.
- [Large surface: 2 screens × 4 patterns × 2 contexts (landing decorative + canvas live) + trace log + mock AI] → `tasks.md` sequences work so the app stays visually coherent after each task: shared primitives → landing static sections → landing auto-cycle/teaser → canvas shell → one pattern's mock-data+mock-AI+demo at a time.
- [Mixing a `useMutation`-per-run pattern with a shared cross-tab trace log context] → Kept explicit: mutations own network/API state, context owns only the log; no shared cache keys to go stale.

## Migration Plan

Net-new UI; no data migration. Verify via `bun run build` (both routes compile) and `bun run dev` + manual check of `/` and `/demo?tab=<pattern>`.

## Open Questions

None blocking. Real character-art/agent-icon assets, if ever supplied, would be a small follow-up change swapping into the layout slots this design intentionally leaves out.
