## MODIFIED Requirements

### Requirement: Mocked data and mocked AI, no real network calls
All media data used by the demos SHALL come from mock async functions (via TanStack Query), and all AI-generated text SHALL come from a mock language model streamed through the Vercel AI SDK; no demo run SHALL make a request to a real external media API or LLM endpoint. No visitor-facing text (labels, panel copy, or execution trace log lines) SHALL name AniList or GraphQL.

#### Scenario: Running a demo makes no external network request
- **WHEN** a visitor runs any of the 4 pattern demos
- **THEN** no request is made to any real external media API or LLM provider — all data and generated text come from the app's own mock functions/route

#### Scenario: Trace log copy does not name the upstream data source
- **WHEN** a visitor runs the Pipeline, Router, or Reflection demo
- **THEN** the timestamped entries appended to the execution trace log describe the action generically (e.g. "querying sample data for ...") without naming AniList or GraphQL
