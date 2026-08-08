# landing-page

## Purpose

The `landing-page` capability covers the root route (`/`), which presents Agent Dojo's marketing/orientation landing page: a hero section introducing the site, a how-it-works strip explaining the data/patterns/page model, and four pattern sections (Pipeline, Router, Reflection, Orchestrator) each with a decorative auto-cycling diagram — plus an interactive Router teaser that lets a visitor try a sample classification — and a footer with attribution. Each pattern section links out to its corresponding tab in the `/demo` pattern-demo-canvas. This capability was created by the `implement-landing-and-demo-screens` change.

## Requirements

### Requirement: Hero section
The root route (`/`) SHALL render a hero section with the kicker line, "AGENT DOJO" display heading, subtitle paragraph, and a cream horizontal rule, matching `design/Agent Dojo Landing Page.dc.html`'s copy and layout.

#### Scenario: Hero renders on first paint
- **WHEN** a visitor requests `/`
- **THEN** the response includes the "AGENT DOJO" heading and the kicker/subtitle copy from the design file, server-rendered without a client-side flash

### Requirement: Hanging-scroll pattern links
The hero SHALL render 4 hanging-scroll cards (Pipeline/Router/Reflection/Orchestrator), each linking to its corresponding pattern section's anchor (`#pipeline`, `#router`, `#reflection`, `#orchestrator`), with the hover glow treatment from the design.

#### Scenario: Clicking a hanging-scroll card scrolls to its section
- **WHEN** a visitor clicks the "PIPELINE" hanging-scroll card
- **THEN** the page scrolls to the section with id `pipeline`

### Requirement: How-it-works strip
The page SHALL render a 3-column strip (DATA / PATTERNS / THIS PAGE) with hairline dividers between columns, using the copy from the design file.

#### Scenario: Strip renders all three columns
- **WHEN** a visitor requests `/`
- **THEN** all three column headings and body copy are present with hairline dividers between them

### Requirement: Pattern sections shared shell
Each of the 4 pattern sections (Pipeline, Router, Reflection, Orchestrator) SHALL render the shared shell: kanji watermark, mono eyebrow label, agent title, description, an "OPEN [PATTERN] DEMO →" link to `/demo?tab=<pattern>`, and a 2-column meta (BEST FOR / EXAMPLE / LATENCY) + diagram-panel grid, per the design's copy for each pattern.

#### Scenario: Demo link targets the matching canvas tab
- **WHEN** a visitor clicks "OPEN ROUTER DEMO →" in the Router section
- **THEN** they are navigated to `/demo?tab=router`

### Requirement: Decorative auto-cycling diagrams
The Pipeline, Reflection, and Orchestrator sections' diagram panels SHALL auto-cycle their node states (queued → running → done, looping) on a fixed interval per pattern (Pipeline 900ms, Reflection 1300ms, Orchestrator 1100ms), purely decoratively, with no real data fetch or network call.

#### Scenario: Pipeline diagram cycles without user interaction
- **WHEN** a visitor views the Pipeline section for several seconds without interacting
- **THEN** the FETCH → FILTER → RANK → SUMMARIZE nodes progress through running/done states and loop, without any network request being made

#### Scenario: Reduced motion holds the cycle
- **WHEN** a visitor has `prefers-reduced-motion: reduce` set
- **THEN** the decorative diagrams render in a static done state instead of continuously cycling

### Requirement: Interactive Router teaser
The Router section's diagram panel SHALL let a visitor pick one of 4 sample titles and, on selection, animate a classifying → routing → done sequence (client-side, timed, no network call) that highlights the matched specialist-agent lane and reveals its sample output text.

#### Scenario: Selecting a title routes it to the matching lane
- **WHEN** a visitor clicks the "Death Note" title chip
- **THEN** the classifier and the THRILLER AGENT lane animate through running to done, and the lane's sample output text becomes visible

### Requirement: Footer
The page SHALL render a footer with a hairline top border and the two mono attribution labels from the design.

#### Scenario: Footer renders attribution labels
- **WHEN** a visitor scrolls to the bottom of `/`
- **THEN** both "AGENT DOJO — PATTERN DEMOS" and a generic data-attribution label that does not name AniList or GraphQL (e.g. "SAMPLE DATA · NO LIVE NETWORK CALLS") are visible

### Requirement: Hero character art
The hero section SHALL render two character-art images flanking its centered content on viewports wide enough to fit them: Eris on the left and Nina on the right, each with descriptive alt text.

#### Scenario: Character art renders on wide viewports
- **WHEN** a visitor requests `/` on a viewport at least as wide as the `lg` breakpoint
- **THEN** the Eris image renders to the left of the hero content and the Nina image renders to the right

#### Scenario: Character art is hidden on narrow viewports
- **WHEN** a visitor requests `/` on a viewport narrower than the `lg` breakpoint
- **THEN** neither character-art image is rendered, and the hero's centered content is unaffected

### Requirement: Pattern section agent avatars
Each of the 4 pattern sections' heading rows SHALL render a 64×64 agent avatar immediately before the pattern title, assigned as: Eris for Pipeline, Nina for Router, Eris for Reflection, Nina for Orchestrator, with translated alt text.

#### Scenario: Pipeline section shows Eris
- **WHEN** a visitor requests `/`
- **THEN** the Pipeline section's heading row shows the Eris avatar to the left of the "PIPELINE" title

#### Scenario: Router section shows Nina
- **WHEN** a visitor requests `/`
- **THEN** the Router section's heading row shows the Nina avatar to the left of the "ROUTER" title
