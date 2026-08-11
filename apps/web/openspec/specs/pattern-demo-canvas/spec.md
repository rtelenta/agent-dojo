# pattern-demo-canvas

## Purpose

The `pattern-demo-canvas` capability covers the `/demo` route: a tabbed canvas with one tab per agent pattern (Pipeline, Router, Reflection, Orchestrator) that visitors run themselves. Each tab lets a visitor supply input and trigger a run, which drives that pattern's step nodes through a queued/running/done sequence and appends timestamped entries to a shared execution trace log, with AI-generated output streamed in via a typewriter effect. All data and AI-generated text come from the real FastAPI backend's `/media`, `/media/search`, and `/patterns/{pattern}/run` endpoints — no run uses canned/mocked data or a mocked language model. This capability was created by the `implement-landing-and-demo-screens` change and connected to the real backend by the `connect-patterns-to-backend` change.

## Requirements

### Requirement: Tabbed canvas shell
The `/demo` route SHALL render a sticky header with a back link to `/`, 4 tab buttons (kanji + label, one per pattern), and a live-status indicator with a blinking dot, and SHALL show exactly one pattern's tab panel at a time below the header. The status indicator's label SHALL accurately reflect that data and AI output come from the real backend (e.g. "LIVE" or "LIVE · BACKEND"), not claim the data or AI output is mocked.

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

### Requirement: Real backend data and real AI, no mocked responses
All media data used by the demos SHALL come from the FastAPI backend's `GET /media` and `GET /media/search` endpoints, and all AI-generated text SHALL come from the backend's `POST /patterns/{pattern}/run` streaming endpoints; no demo run SHALL use canned/mocked data or a mocked language model. No visitor-facing text (labels, panel copy, or execution trace log lines) SHALL name AniList, GraphQL, or the backend's internal implementation details.

#### Scenario: Running a demo makes a real backend request
- **WHEN** a visitor runs any of the 4 pattern demos
- **THEN** the browser makes a request to the configured backend's `/media`, `/media/search`, and/or `/patterns/{pattern}/run` endpoints, and the trace log and streamed output reflect that backend's real response — no canned mock data or mock model output is used

#### Scenario: Trace log copy does not name the upstream data source
- **WHEN** a visitor runs the Pipeline, Router, or Reflection demo
- **THEN** the timestamped entries appended to the execution trace log describe the action generically (e.g. "querying sample data for ...") without naming AniList, GraphQL, or the backend framework

### Requirement: Execution trace log
Each tab panel SHALL show an execution-trace log of timestamped transition entries for that pattern's tag. The single entry per run that carries the backend's streamed AI-generated output SHALL be revealed incrementally (a typewriter effect, as chunks arrive from the backend's streaming response) and SHALL render its content as Markdown (headings, bold text, and lists render as such, not as literal `#`/`*`/`-` characters) rather than as raw/escaped text. All other trace-log entries (transition and error lines) SHALL render as plain text.

#### Scenario: Trace log records transitions in order
- **WHEN** a visitor runs the Router demo
- **THEN** the trace log shows, in order, a SEARCH entry, a CLASSIFY entry, and an AGENT entry whose text streams in progressively rather than appearing instantly

#### Scenario: Streamed Markdown output renders formatted, not literal
- **WHEN** a visitor runs the Orchestrator demo and the backend streams a report containing a Markdown heading and bold text (e.g. `### Final Report` and `**Genres:**`)
- **THEN** the trace log's report entry renders a heading element and bold text, not the literal `###`/`**` characters

#### Scenario: Transition entries stay plain text
- **WHEN** a visitor runs any pattern demo
- **THEN** the non-AI transition entries (e.g. `FETCH → ...`, `CLASSIFY → ...`) render as plain text even if their message happens to contain characters like `-` or `*`

### Requirement: Run errors reset to idle
If a run's backend request fails (e.g. the backend responds 404 for "no match found", or the request errors/times out before a response), the pattern's trace log SHALL show an `ERROR →` entry with a message derived from the backend's error response (or a generic network-failure message), and that pattern's state SHALL reset to idle so the visitor can retry.

#### Scenario: Searching an unmatched title shows an error and resets
- **WHEN** a visitor runs the Router demo with a title that doesn't match any backend record (backend responds `404 {"detail": "no match found for ..."}`)
- **THEN** an `ERROR →` entry appears in the trace log and the RUN button becomes enabled again for another attempt

#### Scenario: Backend unreachable shows an error and resets
- **WHEN** a visitor runs any pattern demo while the backend is unreachable
- **THEN** an `ERROR →` entry appears in the trace log and the RUN button becomes enabled again for another attempt

### Requirement: Tab heading agent avatars
Each of the 4 demo tabs' heading rows SHALL render the same 64×64 agent avatar as its landing-page counterpart, immediately before the tab's title: Eris for Pipeline, Nina for Router, Eris for Reflection, Nina for Orchestrator.

#### Scenario: Reflection tab shows Eris
- **WHEN** a visitor requests `/demo?tab=reflection`
- **THEN** the Reflection tab's heading row shows the Eris avatar to the left of the "REFLECTION" title

#### Scenario: Orchestrator tab shows Nina
- **WHEN** a visitor requests `/demo?tab=orchestrator`
- **THEN** the Orchestrator tab's heading row shows the Nina avatar to the left of the "ORCHESTRATOR–WORKERS" title
