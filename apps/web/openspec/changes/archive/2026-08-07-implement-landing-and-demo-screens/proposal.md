## Why

The app currently has only a placeholder home page. `design/` holds a high-fidelity, final spec (colors, type, spacing, animation timings, copy) for the two real screens — the landing page and the interactive demo canvas — that this portfolio piece needs to actually show anything. Building them now turns the design-system tokens into the product.

## What Changes

- Add the **landing page** (`/`) content: Hero with the 4 hanging-scroll pattern links, How-it-works strip, 4 `PatternSection`s (Pipeline/Router/Reflection/Orchestrator) each with a decorative auto-cycling diagram, an interactive Router teaser, and a Footer — replacing the current placeholder body.
- Add a new **demo canvas** route (`/demo`, mirroring `Canvas.dc.html`'s `?tab=` param) with a sticky tab header and 4 fully interactive pattern demos (Pipeline, Router, Reflection, Orchestrator), each with real input controls, a run flow, node-state diagrams, a typewriter-revealed execution trace log, and error handling.
- Add shared design-system primitives (`components/`): the cream `Node` card (queued/running/streaming/done states with teal pulse / hanko stamp), `SectionDivider`, kanji watermark, mono `Kicker`/`EyebrowLabel`, trace-log list.
- Wire all "backend" data (AniList-shaped records) through TanStack Query hooks calling **mock async functions** (no real network calls) per pattern, per the project's hook convention (`features/<pattern>/hooks/`).
- Wire all AI-generated text (digest/recommendation/draft/critique/revise/synopsis) through the **Vercel AI SDK** (`ai` / `@ai-sdk/react`) backed by a fake/mock model — real streaming UX, no external API key or network call.
- Visual fidelity is the priority: recreate the `.dc.html` layouts, states, tokens, and copy as closely as idiomatic React/Tailwind allows.

## Capabilities

### New Capabilities
- `landing-page`: the `/` route's hero, how-it-works, 4 pattern sections (decorative diagrams + interactive router teaser), and footer.
- `pattern-demo-canvas`: the `/demo` route's tabbed, user-triggered Pipeline/Router/Reflection/Orchestrator demos, their mocked data + mocked AI streaming, and the shared trace log.

### Modified Capabilities
(none — `design-system` and `i18n` specs already cover the tokens and locale mechanism this change consumes; no requirement changes needed there)

## Impact

- New routes: `app/page.tsx` (rewritten), `app/demo/page.tsx` (new).
- New deps: `@tanstack/react-query`, `motion` (Framer Motion), `ai`, `@ai-sdk/react`.
- New `features/{landing,pipeline,router,reflection,orchestrator}/` domains and shared `components/` primitives per `openspec/config.yaml`'s folder convention.
- English copy only for now; Spanish strings are added via the existing `next-intl` messages files in the same tasks (i18n mechanism is already wired up).
- No backend contract or real AniList/Claude calls — everything is mocked client-side, consistent with the backend contract being unfinalized.
