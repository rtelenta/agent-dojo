# Agent Dojo — Dev Handoff (Next.js)

Single-file prototype: `Agent Dojo Landing Page.dc.html`. Suggested component split for Next.js/React:

## Components
- `Hero` — title, subtitle, AniList note, hanging-scrolls row (`PatternScroll` x4, links to section anchors)
- `HowItWorks` — 3-column explainer (Data / Patterns / This Page)
- `PatternSection` — shared shell (kicker, title, description, 2-col meta+diagram grid) used by all 4 sections
- `PipelineDiagram` — linear step chain, auto-cycles active→done
- `RouterDemo` — interactive: title chips → classifier → specialist lanes, client state machine (idle/classifying/routing/done)
- `ReflectionDiagram` — draft/critique/revise loop with iteration counter
- `OrchestratorDiagram` — hub + parallel workers, converge/done phases
- `Footer`

## State / animation
- Pipeline, Reflection, Orchestrator auto-cycle via `setInterval` ticks (900/1300/1100ms), phase = `tick % cycleLength`. Port to `useEffect` + `useState`.
- Router is user-triggered: click → `setTimeout` chain (classifying → routing → done). Port to `useState` + `useEffect` cleanup on unmount/reselect.

## Data
- `ROUTER_TITLES` / `ROUTER_LANES` and per-pattern step copy are hardcoded sample AniList-style records. For production, swap in a real AniList GraphQL query (`https://graphql.anilist.co`, public, no auth, CORS-enabled) — e.g. search by title for the router demo, or a seasonal-anime query for the pipeline demo.

## Design tokens
- ink `#151311`, paper `#EFE9DC`, hanko red `#C1442C` (completion only), teal `#4FC9B0` (active-state only)
- Display type: Bebas Neue (condensed poster). Body: IBM Plex Sans. Mono accents: IBM Plex Mono.
- No border-radius anywhere. Section dividers are 1px hairlines (manga gutter), not cards/shadows.

## Tweaks exposed
- `demoSpeed` (0.5–2x auto-animation speed)
- `showApiNote` (toggle AniList attribution line in hero)
