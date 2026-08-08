## Why

The landing page and `/demo` canvas currently expose the third-party data source by name in visitor-facing copy — footer attribution, panel tags, intro paragraphs, and live trace-log lines all say "AniList" and/or "GraphQL" (in both `en` and `es`). The product should read as a generic agent-pattern demo without calling out that specific upstream API, while keeping every screen and mocked data flow working exactly as before.

## What Changes

- Rewrite all visitor-facing strings in `messages/en.json` and `messages/es.json` that mention "AniList" or "GraphQL" (hero `apiNote`, hero body copy, footer `dataVia`, pipeline/router tab `intro` copy) with generic equivalents that preserve the same meaning (mocked sample data, no real network calls).
- Update the landing page's `panelTag` props in `HomePage.tsx` (currently "SIMULATED RUN · SAMPLE ANILIST RECORDS") to a generic label.
- Update visible step/sub labels that name AniList: the Pipeline tab's static step list (`PipelineTab.tsx`) and the pipeline step-label constant (`usePipelineCycle.ts`).
- Update the live execution-trace log line templates emitted at runtime in `usePipelineRun.ts`, `useRouterRun.ts`, and `useReflectionRun.ts` (e.g. `` `SEARCH → querying AniList for "..."` ``) so the strings a visitor sees in the trace log no longer name AniList.
- **Out of scope**: internal-only identifiers, file names, imports, and code comments (e.g. `utils/mockAniList.ts` and its exports, the `mockAniList` import path, source comments referencing AniList/GraphQL) are left as-is — this change touches only text a visitor can see, not implementation naming.

## Capabilities

### New Capabilities
_None._

### Modified Capabilities
- `landing-page`: the footer attribution requirement currently pins the literal visible label to `"DATA VIA ANILIST GRAPHQL API"`; the requirement changes to pin a generic (non-AniList/GraphQL) label instead.
- `pattern-demo-canvas`: the "Mocked data and mocked AI, no real network calls" requirement (and its "no external request" scenario, which currently names `graphql.anilist.co`) is reworded to describe the data source generically; the underlying behavior (mocked data, no real network calls) is unchanged. The capability's `## Purpose` prose also names AniList — out of scope for this delta spec mechanically, but should be refreshed by whoever archives this change into the main spec.

## Impact

- **Locale content**: `messages/en.json`, `messages/es.json`
- **Landing page**: `features/landing/pages/HomePage.tsx`
- **Pipeline demo UI**: `features/pipeline/components/PipelineTab.tsx`, `features/pipeline/hooks/usePipelineCycle.ts`, `features/pipeline/hooks/usePipelineRun.ts`
- **Router demo UI**: `features/router/hooks/useRouterRun.ts`
- **Reflection demo UI**: `features/reflection/hooks/useReflectionRun.ts`
- **Specs**: `openspec/specs/landing-page/spec.md`, `openspec/specs/pattern-demo-canvas/spec.md` (delta specs in this change)
- No changes to `utils/mockAniList.ts`, its exports, other internal comments, or any orchestrator hook wiring — behavior and data shape are unaffected.
