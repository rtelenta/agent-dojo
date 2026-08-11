# pipeline-pattern Specification

## Purpose

Streaming HTTP API demonstrating the fixed-stage pipeline agent pattern: fetch, filter, rank, then LLM-generate a digest, over seeded media for a requested genre.

## Requirements

### Requirement: Pipeline run endpoint
The system SHALL expose `POST /patterns/pipeline/run` accepting a JSON body `{ "genre": string }` and returning a `text/plain` streaming response of an LLM-generated digest for that genre's top titles.

#### Scenario: Running the pipeline for a known genre
- **WHEN** a client posts `{"genre": "Action"}` to `/patterns/pipeline/run`
- **THEN** the response streams `text/plain` chunks that concatenate into a non-empty digest mentioning titles from the ranked results

### Requirement: Pipeline graph stages run in fixed order
The pipeline SHALL execute exactly 4 stages every run, in order: fetch media for the requested genre, filter to media with `averageScore` at or above a configured threshold, rank the filtered media by `averageScore` descending and keep the top N, then generate a digest of the ranked titles via the LLM. The stage order SHALL NOT branch or retry.

#### Scenario: Low-scoring titles are excluded from the digest
- **WHEN** the pipeline runs for a genre whose fetched titles include some with `averageScore` below the configured threshold
- **THEN** the ranked set used to generate the digest excludes those below-threshold titles

### Requirement: Pipeline surfaces ranked count via response header
The system SHALL set an `X-Pipeline-Ranked-Count` response header, before the stream body begins, equal to the number of titles included in the ranked set passed to the digest step.

#### Scenario: Header reflects the ranked set size
- **WHEN** the pipeline's rank stage keeps 5 titles
- **THEN** the response's `X-Pipeline-Ranked-Count` header value is `5`
