## MODIFIED Requirements

### Requirement: Tabbed canvas shell
The `/demo` route SHALL render a sticky header with a back link to `/`, 4 tab buttons (kanji + label, one per pattern), and a live-status indicator with a blinking dot, and SHALL show exactly one pattern's tab panel at a time below the header. The status indicator's label SHALL accurately reflect that data and AI output come from the real backend (e.g. "LIVE" or "LIVE · BACKEND"), not claim the data or AI output is mocked.

#### Scenario: Selecting a tab shows only that pattern's panel
- **WHEN** a visitor clicks the "ROUTER" tab
- **THEN** the Router tab panel is shown and the other 3 panels are hidden, and the Router tab shows the active-tab styling (teal underline)

### Requirement: Real backend data and real AI, no mocked responses
All media data used by the demos SHALL come from the FastAPI backend's `GET /media` and `GET /media/search` endpoints, and all AI-generated text SHALL come from the backend's `POST /patterns/{pattern}/run` streaming endpoints; no demo run SHALL use canned/mocked data or a mocked language model. No visitor-facing text (labels, panel copy, or execution trace log lines) SHALL name AniList, GraphQL, or the backend's internal implementation details.

#### Scenario: Running a demo makes a real backend request
- **WHEN** a visitor runs any of the 4 pattern demos
- **THEN** the browser makes a request to the configured backend's `/media`, `/media/search`, and/or `/patterns/{pattern}/run` endpoints, and the trace log and streamed output reflect that backend's real response — no canned mock data or mock model output is used

#### Scenario: Trace log copy does not name the upstream data source
- **WHEN** a visitor runs the Pipeline, Router, or Reflection demo
- **THEN** the timestamped entries appended to the execution trace log describe the action generically (e.g. "querying sample data for ...") without naming AniList, GraphQL, or the backend framework

### Requirement: Run errors reset to idle
If a run's backend request fails (e.g. the backend responds 404 for "no match found", or the request errors/times out before a response), the pattern's trace log SHALL show an `ERROR →` entry with a message derived from the backend's error response (or a generic network-failure message), and that pattern's state SHALL reset to idle so the visitor can retry.

#### Scenario: Searching an unmatched title shows an error and resets
- **WHEN** a visitor runs the Router demo with a title that doesn't match any backend record (backend responds `404 {"detail": "no match found for ..."}`)
- **THEN** an `ERROR →` entry appears in the trace log and the RUN button becomes enabled again for another attempt

#### Scenario: Backend unreachable shows an error and resets
- **WHEN** a visitor runs any pattern demo while the backend is unreachable
- **THEN** an `ERROR →` entry appears in the trace log and the RUN button becomes enabled again for another attempt
