# reflection-pattern Specification

## Purpose

Streaming HTTP API demonstrating the reflection agent pattern: a bounded draft-critique-revise loop that produces a final revised blurb for a matched title.

## Requirements

### Requirement: Reflection run endpoint
The system SHALL expose `POST /patterns/reflection/run` accepting a JSON body `{ "title": string }` and returning a `text/plain` streaming response of the final revised blurb.

#### Scenario: Running reflection for a known title
- **WHEN** a client posts `{"title": "Frieren"}` to `/patterns/reflection/run`
- **THEN** the response streams `text/plain` chunks that concatenate into a non-empty blurb

#### Scenario: Running reflection for an unknown title
- **WHEN** a client posts `{"title": "not-a-real-title"}` to `/patterns/reflection/run`
- **THEN** the response is a 404 with a JSON body containing a `detail` message naming the unmatched title, and no LLM call is made

### Requirement: Draft-critique-revise loop with bounded iterations
The reflection graph SHALL generate an initial draft, then critique it and determine whether it needs revision; while revision is needed and the iteration count is below a configured maximum, the graph SHALL revise the draft and re-critique it. The graph SHALL always terminate within the configured maximum iterations regardless of critique outcome.

#### Scenario: Critique approves the first draft
- **WHEN** the first critique determines no revision is needed
- **THEN** the graph terminates after one draft and one critique, streaming that draft as the final text

#### Scenario: Critique requests revision up to the iteration cap
- **WHEN** every critique up through the configured maximum iterations determines revision is needed
- **THEN** the graph terminates at the maximum iteration count and streams the last revised draft, without looping further

### Requirement: Reflection surfaces iteration count via response header
The system SHALL set an `X-Reflection-Iterations` response header, before the stream body begins, equal to the number of revise steps actually performed.

#### Scenario: Header reflects zero revisions
- **WHEN** the first critique approves the initial draft with no revision
- **THEN** the response's `X-Reflection-Iterations` header value is `0`
