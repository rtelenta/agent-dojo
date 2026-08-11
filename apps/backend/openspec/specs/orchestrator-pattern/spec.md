# orchestrator-pattern Specification

## Purpose

Streaming HTTP API demonstrating the orchestrator agent pattern: concurrent worker fan-out (genre, score, synopsis) over a matched title, compiled into a single report.

## Requirements

### Requirement: Orchestrator run endpoint
The system SHALL expose `POST /patterns/orchestrator/run` accepting a JSON body `{ "title": string }` and returning a `text/plain` streaming response of the compiled report merging all worker outputs.

#### Scenario: Running the orchestrator for a known title
- **WHEN** a client posts `{"title": "One Piece"}` to `/patterns/orchestrator/run`
- **THEN** the response streams `text/plain` chunks that concatenate into a non-empty compiled report referencing the matched media

#### Scenario: Running the orchestrator for an unknown title
- **WHEN** a client posts `{"title": "not-a-real-title"}` to `/patterns/orchestrator/run`
- **THEN** the response is a 404 with a JSON body containing a `detail` message naming the unmatched title, and no worker is dispatched

### Requirement: Three workers run concurrently after dispatch
After matching the requested title, the orchestrator SHALL fan out to 3 worker nodes (genre, score, synopsis) that execute concurrently rather than sequentially, and SHALL wait for all 3 to complete before compiling the final report.

#### Scenario: Compile waits on every worker
- **WHEN** the synopsis worker's LLM call takes longer than the genre and score workers
- **THEN** the compile step does not run until the synopsis worker's output is also available

### Requirement: Orchestrator surfaces worker outputs via response headers
The system SHALL set `X-Orchestrator-Genres`, `X-Orchestrator-Average-Score`, and `X-Orchestrator-Popularity` response headers, before the stream body begins, reflecting the genre and score workers' outputs.

#### Scenario: Headers reflect worker outputs
- **WHEN** the matched media has genres `["Adventure", "Comedy"]` and `averageScore` 88
- **THEN** the response's `X-Orchestrator-Genres` header value is `Adventure,Comedy` and `X-Orchestrator-Average-Score` is `88`
