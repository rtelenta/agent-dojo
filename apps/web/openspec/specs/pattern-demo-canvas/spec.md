# pattern-demo-canvas

## Purpose

The `pattern-demo-canvas` capability covers the `/demo` route: a tabbed canvas with one tab per agent pattern (Pipeline, Router, Reflection, Orchestrator) that visitors run themselves. Each tab lets a visitor supply input and trigger a run, which drives that pattern's step nodes through a queued/running/done sequence and appends timestamped entries to a shared execution trace log, with AI-generated output streamed in via a typewriter effect. All data is backed by mocked AniList-shaped async functions and a mocked language model served through the Vercel AI SDK — no run makes a real network call to AniList or an LLM provider. This capability was created by the `implement-landing-and-demo-screens` change.

## Requirements

### Requirement: Tabbed canvas shell
The `/demo` route SHALL render a sticky header with a back link to `/`, 4 tab buttons (kanji + label, one per pattern), and a live-status indicator with a blinking dot, and SHALL show exactly one pattern's tab panel at a time below the header. The status indicator's label SHALL accurately reflect that data and AI output are mocked (e.g. "LIVE · MOCK DATA + AI"), not claim a live connection to a real AniList or LLM provider.

#### Scenario: Selecting a tab shows only that pattern's panel
- **WHEN** a visitor clicks the "ROUTER" tab
- **THEN** the Router tab panel is shown and the other 3 panels are hidden, and the Router tab shows the active-tab styling (teal underline)

### Requirement: Tab selectable via URL on load
The initial active tab SHALL be determined by the `tab` query parameter (`pipeline` | `router` | `reflection` | `orchestrator`) when present and valid on page load, defaulting to `pipeline` otherwise.

#### Scenario: Loading with a tab query param opens that tab
- **WHEN** a visitor requests `/demo?tab=orchestrator`
- **THEN** the Orchestrator tab panel is shown on first paint

### Requirement: User-triggered run flow
Each pattern's tab SHALL provide its input control(s) (a genre select for Pipeline, a text input for Router/Reflection/Orchestrator, Enter key also triggers), and a RUN button that is disabled while a run is in progress; clicking RUN (or pressing Enter in the input) SHALL start that pattern's run, transitioning its step nodes from QUEUED through RUNNING/STREAMING to DONE in the order defined for that pattern.

#### Scenario: Running the Pipeline demo transitions all 4 steps to done
- **WHEN** a visitor selects a genre and clicks "RUN PIPELINE"
- **THEN** the FETCH, FILTER, RANK, and SUMMARIZE nodes each move from QUEUED to RUNNING/STREAMING to DONE with a hanko stamp, and the RUN button is disabled until the run finishes

#### Scenario: RUN is disabled during an in-progress run
- **WHEN** a run is already in progress for a pattern
- **THEN** that pattern's RUN button is disabled and shows the running label until the run completes or errors

### Requirement: Mocked data and mocked AI, no real network calls
All media data used by the demos SHALL come from mock async functions (via TanStack Query), and all AI-generated text SHALL come from a mock language model streamed through the Vercel AI SDK; no demo run SHALL make a request to a real external media API or LLM endpoint. No visitor-facing text (labels, panel copy, or execution trace log lines) SHALL name AniList or GraphQL.

#### Scenario: Running a demo makes no external network request
- **WHEN** a visitor runs any of the 4 pattern demos
- **THEN** no request is made to any real external media API or LLM provider — all data and generated text come from the app's own mock functions/route

#### Scenario: Trace log copy does not name the upstream data source
- **WHEN** a visitor runs the Pipeline, Router, or Reflection demo
- **THEN** the timestamped entries appended to the execution trace log describe the action generically (e.g. "querying sample data for ...") without naming AniList or GraphQL

### Requirement: Execution trace log
Each tab panel SHALL show an execution-trace log of timestamped transition entries for that pattern's tag, with AI-generated output revealed into its log entry incrementally (a typewriter effect, via the mock model's streamed response) rather than appearing all at once.

#### Scenario: Trace log records transitions in order
- **WHEN** a visitor runs the Router demo
- **THEN** the trace log shows, in order, a SEARCH entry, a CLASSIFY entry, and an AGENT entry whose text streams in progressively rather than appearing instantly

### Requirement: Run errors reset to idle
If a run's mocked data lookup fails (e.g. no matching sample title), the pattern's trace log SHALL show an `ERROR →` entry with a message, and that pattern's state SHALL reset to idle so the visitor can retry.

#### Scenario: Searching an unmatched title shows an error and resets
- **WHEN** a visitor runs the Router demo with a title that doesn't match any sample record
- **THEN** an `ERROR →` entry appears in the trace log and the RUN button becomes enabled again for another attempt

### Requirement: Tab heading agent avatars
Each of the 4 demo tabs' heading rows SHALL render the same 64×64 agent avatar as its landing-page counterpart, immediately before the tab's title: Eris for Pipeline, Nina for Router, Eris for Reflection, Nina for Orchestrator.

#### Scenario: Reflection tab shows Eris
- **WHEN** a visitor requests `/demo?tab=reflection`
- **THEN** the Reflection tab's heading row shows the Eris avatar to the left of the "REFLECTION" title

#### Scenario: Orchestrator tab shows Nina
- **WHEN** a visitor requests `/demo?tab=orchestrator`
- **THEN** the Orchestrator tab's heading row shows the Nina avatar to the left of the "ORCHESTRATOR–WORKERS" title
