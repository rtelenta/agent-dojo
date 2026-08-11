## MODIFIED Requirements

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
