# router-pattern Specification

## Purpose

Streaming HTTP API demonstrating the router agent pattern: deterministically classify a matched title into a genre lane, then dispatch to that lane's vector-similarity-backed specialist agent for a recommendation.

## Requirements

### Requirement: Router run endpoint
The system SHALL expose `POST /patterns/router/run` accepting a JSON body `{ "query": string }` and returning a `text/plain` streaming response of an LLM-generated recommendation from the classified lane's specialist agent.

#### Scenario: Running the router for a known title
- **WHEN** a client posts `{"query": "Attack on Titan"}` to `/patterns/router/run`
- **THEN** the response streams `text/plain` chunks that concatenate into a non-empty recommendation

#### Scenario: Running the router for an unknown title
- **WHEN** a client posts `{"query": "not-a-real-title"}` to `/patterns/router/run`
- **THEN** the response is a 404 with a JSON body containing a `detail` message naming the unmatched query, and no LLM call is made

### Requirement: Deterministic genre-to-lane classification
The router SHALL classify the matched media into exactly one of the lanes `action`, `adventure`, `romance`, `thriller` using a fixed genre-to-lane mapping (not an LLM call), defaulting to `action` when none of the media's genres map to a lane.

#### Scenario: A media with no mapped genres defaults to action
- **WHEN** the matched media's `genres` contain no genre present in the genre-to-lane mapping
- **THEN** the router classifies it into the `action` lane

### Requirement: Lane specialist agent uses vector-similarity candidates
The classified lane's specialist agent node SHALL retrieve candidate titles via pgvector cosine-similarity search against the matched media's embedding, restricted to media whose genres overlap the lane, before generating the recommendation text. If no embedded candidates exist for the lane, the agent SHALL fall back to a genre-only (non-vector) candidate query rather than failing.

#### Scenario: Vector candidates exist for the lane
- **WHEN** the classified lane has at least one media row with a non-null `embedding` and an overlapping genre
- **THEN** the specialist agent's candidates are drawn via cosine-similarity ranking against those rows

#### Scenario: No embedded candidates exist for the lane
- **WHEN** the classified lane has zero media rows with a non-null `embedding`
- **THEN** the specialist agent falls back to a genre-only candidate query instead of returning an error

### Requirement: Router surfaces classification via response headers
The system SHALL set `X-Router-Lane` (the classified lane) and `X-Router-Media-Id` (the matched media's id) response headers before the stream body begins.

#### Scenario: Headers reflect the classification
- **WHEN** the router classifies a matched media into the `thriller` lane
- **THEN** the response's `X-Router-Lane` header value is `thriller`
