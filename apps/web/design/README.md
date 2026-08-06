# Handoff: Agent Dojo — AI Agent Pattern Demos

## Overview
A landing page + interactive demo page showcasing 4 canonical AI agent architectures (Pipeline, Router, Reflection, Orchestrator-Workers), each demonstrated live against real anime data from AniList's public GraphQL API, with reasoning/generation steps powered by Claude. Built as a technical portfolio piece.

## About the Design Files
The bundled `.dc.html` files are **design references built in HTML**, not production code to copy directly. They use a proprietary templating syntax (`{{ }}`, `<sc-for>`, `<sc-if>`, inline `style="…"` objects) specific to the prototyping tool that made them — none of that syntax exists in React/Next.js and must not be copied verbatim. Treat them as a precise visual and behavioral spec: recreate the layouts, states, and interactions as idiomatic React components inside your existing Next.js app (App Router, your own styling approach — Tailwind, CSS Modules, etc.), reusing your project's existing conventions rather than introducing new ones.

## Fidelity
**High-fidelity.** Colors, typography, spacing, and animation timings below are final — recreate pixel-perfectly. Copy text is final and should be kept verbatim.

## Screens / Views

### 1. Landing Page (`Agent Dojo Landing Page.dc.html`)
Single scrolling page, full-bleed dark background: `repeating-radial-gradient(circle at 1px 1px, rgba(239,233,220,0.05) 1px, transparent 1.6px) 0 0/14px 14px` over solid `#151311` (screentone dot texture). Max content width 1160px for inner sections, centered.

**Hero** (`padding: 96px 32px 64px`, centered text)
- Two character-art slots flanking the content, 150×440px each, flex-shrink:0 (currently `<image-slot>` placeholders — swap for real character art or remove).
- Kicker: IBM Plex Mono, 12px, letter-spacing 0.28em, `rgba(239,233,220,0.55)` — "AI AGENT PATTERNS · DEMONSTRATED ON ANIME DATA"
- H1 "AGENT DOJO": Bebas Neue 400, `clamp(64px,12vw,168px)`, line-height 0.9.
- Subtitle paragraph: 17px/1.6, `rgba(239,233,220,0.75)`, max-width 560px.
- Optional API-note line (togglable): IBM Plex Mono 12px, teal `rgba(79,201,176,0.85)` — "DATA SOURCE: AniList GraphQL API".
- 5px cream horizontal rule, then 4 "hanging scroll" pattern links side by side, gap 56px: each is a 2px vertical tick (38px tall, `rgba(239,233,220,0.35)`) above a cream card (112×280px min, `#EFE9DC` bg, `#151311` text, 1px border `rgba(21,19,17,0.18)`, no radius). Card shows: mono number (01–04), vertical Bebas Neue label (writing-mode vertical-rl, 32px), tagline (11px). Hover: border-color → teal `#4FC9B0`, box-shadow glow `0 0 22px rgba(79,201,176,0.35)`, transition 0.25s.

**How-it-works strip**: 3-col grid, hairline top border, dividers between columns (`1px solid rgba(239,233,220,0.16)`). Each col: Bebas Neue 22px heading (DATA / PATTERNS / THIS PAGE) + 14px/1.65 body copy at 70% opacity.

**Pattern sections** (×4: Pipeline, Router, Reflection, Orchestrator — ids `#pipeline #router #reflection #orchestrator`)
Shared shell, each `padding: 88px 32px`, hairline top border, relative/overflow-hidden:
- Giant kanji watermark, absolute top:-40px right:-20px, `font-size: clamp(200px,26vw,360px)`, serif, cream at 4.5% opacity, pointer-events none. Kanji: Pipeline 順, Router 分, Reflection 省, Orchestrator 統.
- Mono eyebrow label (e.g. "01 · [ LINEAR CHAIN ]"), 12px, 50% opacity.
- Row: 64×64px agent-icon image-slot + H2 in Bebas Neue `clamp(40px,6vw,72px)` (Orchestrator uses `clamp(36px,6vw,66px)` — longer title).
- Description paragraph, max-width 600px, 15px/1.65 at 75% opacity.
- "OPEN [X] DEMO →" button-link to `./Canvas.dc.html?tab=<pattern>`: mono 12px, 1px border `rgba(239,233,220,0.4)`, padding 10px 18px, no fill. Hover: border-color and text color → teal.
- Below: 2-col grid `280px 1fr`.
  - Left: stacked meta rows (BEST FOR / EXAMPLE / LATENCY), each with hairline top border, 14px mono label at 50% opacity + 14px value text.
  - Right: bordered panel (`1px solid rgba(239,233,220,0.16)`, padding 32px) containing the diagram — a small "SIMULATED RUN · SAMPLE ANILIST RECORDS" mono tag top-right, then the pattern-specific node diagram (see Interactions below).

**Footer**: hairline top border, flex row justify-between, two mono labels at 50% opacity — "AGENT DOJO — PATTERN DEMOS" and "DATA VIA ANILIST GRAPHQL API".

### 2. Demo Page (`Canvas.dc.html`)
Same dark screentone background. Sticky header (`top:0`, bg `#151311`, z-index 20, bottom hairline border):
- Left: "← AGENT DOJO" link back to landing page, mono 12px, 60% opacity.
- Center: 4 tab buttons, one per pattern, each showing kanji + label (e.g. "順 PIPELINE"). Active tab: bottom border 3px teal, text full-opacity cream with a subtle teal text-shadow glow (`0 0 12px rgba(79,201,176,0.5)`). Inactive: transparent border, 50%-opacity text. Tab selection also readable from a `?tab=` URL query param on load.
- Right: "LIVE · ANILIST + CLAUDE" status, mono 11px teal, with a small blinking teal dot (`animation: blink 1.6s infinite`, keyframes opacity 1→0→1).

Below the header, one tab panel is shown at a time (max-width 1160px, padding 64px 32px):

**Pipeline tab**: genre `<select>` (cream bg, dark text, 1px border, padding 12px 14px) + "RUN PIPELINE" button, then a bordered panel (padding 40px) with 4 connected step nodes (FETCH → FILTER → RANK → SUMMARIZE) and an execution-trace log below a hairline divider.

**Router tab**: text `<input>` (placeholder "e.g. Death Note") + "RUN ROUTER" button. Panel shows: matched-media line, a centered "GENRE CLASSIFIER" node, then a responsive grid (`repeat(auto-fit,minmax(220px,1fr))`, gap 16px) of 4 specialist-agent lane nodes (ACTION / ROMANCE / ADVENTURE / THRILLER), then the execution trace.

**Reflection tab**: text `<input>` (placeholder "e.g. Frieren: Beyond Journey's End") + "RUN REFLECTION" button. Panel shows 3 connected nodes (DRAFT → CRITIQUE → REVISE), then the trace.

**Orchestrator tab**: text `<input>` (placeholder "e.g. Chainsaw Man") + "RUN ORCHESTRATOR" button. Panel shows a centered ORCHESTRATOR hub node, a vertical + horizontal connector line, then 3 parallel worker nodes (GENRE / SCORE / SYNOPSIS WORKER) each on its own vertical tick, then the trace.

## Interactions & Behavior

### Node states (shared across all diagrams)
Every node is a cream card (`#EFE9DC` bg, `#151311` text, 1px border `rgba(21,19,17,0.18)`, padding 14px 16px, min-width 150px, no border-radius, `transition: box-shadow .3s, border-color .3s`) in one of 4 states:
- **QUEUED** — default border, no glow, status label in `rgba(21,19,17,0.4)`.
- **RUNNING…** — border-color teal `#4FC9B0`, animated glow: `animation: tealPulse 1.4s ease-in-out infinite` (keyframes: box-shadow pulses between `0 0 0 1px teal, 0 0 18px rgba(79,201,176,0.35)` and `…0 0 30px rgba(79,201,176,0.6)`), status label teal.
- **STREAMING…** — same visual treatment as RUNNING (teal pulse) while text is being typed out.
- **DONE** — border-color hanko red `#C1442C`, a red hanko stamp badge (26×26px, `#C1442C` bg, cream 完 glyph, positioned `top:-10px; right:-10px`) appears top-right of the node, status label switches to hanko red.

Landing-page diagrams **auto-cycle** on `setInterval` (Pipeline 900ms/tick, Reflection 1300ms/tick, Orchestrator 1100ms/tick, all divided by a global `demoSpeed` multiplier) through queued→active→done states in a loop, purely decorative. On the demo page, states are driven by real async calls (see Data below) — no auto-cycling; each run is user-triggered.

### Demo page run flow (per pattern)
1. User fills the input (select for Pipeline, text input for the other 3; Enter key also triggers the run) and clicks the RUN button.
2. RUN button is disabled/dimmed while running (`rgba(239,233,220,0.4)` text, `rgba(239,233,220,0.25)` border, `cursor:default`); otherwise teal outline, `cursor:pointer`.
3. Each step node transitions QUEUED → RUNNING (while its network/API call is in flight) → STREAMING (once Claude's response begins "typing out") → DONE (hanko stamp appears), left to right / hub-to-workers depending on pattern.
4. Generated text is revealed with a **typewriter effect**: the full response is split into ~50 chunks and revealed one chunk every 18ms into the trace-log entry that will hold that step's output (see `revealInto` — reusable chunked-reveal helper).
5. An **execution-trace log** (monospace, 12px, teal text, max-height 220px with vertical scroll, newest entries pinned) timestamps every transition, e.g. `14:32:07 — FETCH → querying AniList for genre "Action"`. Logs are tagged per pattern and filtered/sliced to the last 10–14 entries per tab.
6. On error (no AniList match, network failure, etc.) a trace-log line `ERROR → <message>` is appended and the run resets to idle so the user can retry.

### Router-specific logic
Genre → specialist-lane mapping (client-side, mirrors what a real classifier prompt would decide): Action/Sci-Fi/Sports → Action Agent; Adventure/Comedy/Fantasy → Adventure Agent; Romance/Drama/Slice of Life → Romance Agent; Mystery/Psychological/Thriller/Horror/Supernatural → Thriller Agent. Only the matched lane animates; the other 3 stay QUEUED.

### Orchestrator-specific logic
Genre and Score "workers" resolve on fixed `setTimeout`s (500ms / 700ms) since they're derived synchronously from the one fetched record; the Synopsis worker is the one real Claude streaming call. COMPILE waits for all three, then appends a merged report line to the trace log.

## State Management
Per pattern, keep an object shaped like:
```
{ <inputs>, running: boolean, status: { <step>: 'queued'|'running'|'streaming'|'done', ... }, media?: <fetched AniList record> }
```
Router additionally tracks `media` (matched AniList record) and `lane` (resolved specialist). Orchestrator tracks `media` too. A shared `log` array (`{id, tag, t, msg}`) holds all trace entries across all 4 patterns, filtered by `tag` per tab. Recommended: one React state slice (useState or reducer) per pattern, plus the shared log array; `useEffect` cleanup must clear any pending timers/intervals on unmount or re-run.

## Design Tokens
- **Colors**: ink `#151311` (bg), paper/cream `#EFE9DC` (panels/nodes), hanko red `#C1442C` (completion state only), teal-mint `#4FC9B0` (active/running state + links), hairline-on-dark `rgba(239,233,220,0.16)` (section dividers) / various opacities of cream for secondary text (0.4–0.75), hairline-on-paper `rgba(21,19,17,0.18)` (node borders).
- **Typography**: Display — Bebas Neue (headings, node labels). Body — IBM Plex Sans (paragraphs, weights 400/500/600). Mono — IBM Plex Mono (kickers, status labels, trace log, buttons), weights 400/500. Loaded via Google Fonts.
- **Spacing**: section padding 88px 32px (pattern sections), 56px 32px (how-it-works), content max-width 1160px, node gap 14–16px, node padding 14px 16px / panel padding 32–40px.
- **Borders/shadows**: no border-radius anywhere in the design. All dividers are 1px hairlines, never card shadows. Node glow is a `box-shadow`, not a drop-shadow on a card.
- **Background texture**: repeating radial-gradient dot pattern (screentone), 14px grid, 1.6px dot radius, 5% opacity cream dots over ink.

## Assets
- Character-art and agent-icon slots are placeholder `<image-slot>` elements (drag-and-drop placeholders in the prototyping tool) — no real images included. Replace with real character illustrations/icons or remove the slots if none are planned.
- Kanji watermarks (順 分 省 統) are plain Unicode text, not images — no asset needed, just the correct font/glyph rendering (serif fallback works fine).
- Hanko stamp glyph (完) is also plain Unicode text on a colored square, not an image.

## Files
- `Agent Dojo Landing Page.dc.html` — landing page design reference (see Screens §1)
- `Canvas.dc.html` — interactive demo page design reference (see Screens §2), including all working AniList fetch + Claude-prompt logic to port
- `HANDOFF.md` — original component-breakdown notes from the design tool (component split suggestions, animation timing summary)

## Screenshots
- `screenshots/landing-page.png` — full landing page
- `screenshots/demo-pipeline-tab.png` — demo page, Pipeline tab

## Data Integration Notes
- AniList: public GraphQL endpoint `https://graphql.anilist.co`, POST, no auth required, CORS-enabled — safe to call directly from the client, but for a production Next.js app prefer routing through a server action / API route to add caching and shield the client from AniList being down.
- Claude: the prototype calls `window.claude.complete(prompt)`, a stand-in for a real API call. In Next.js, move this server-side (API route or server action) so the API key isn't exposed; the 5 prompts used (pipeline digest, router recommendation, reflection draft/critique/revise) are visible verbatim in `Canvas.dc.html`'s logic block — all explicitly instruct "plain text only, no markdown" and should stay that way since the UI renders responses as plain strings, not markdown.
- Rate limiting: prototype assumes ~15 Claude calls/min shared across all visitors; replicate with real rate-limiting middleware server-side if deploying publicly.
