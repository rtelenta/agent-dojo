# media-query-api Specification

## Purpose

Read-only HTTP API for querying seeded AniList media records (by genre and by title search) in the shape expected by the frontend.

## Requirements

### Requirement: Fetch media by genre
The system SHALL expose `GET /media` accepting a required `genre` query parameter and an optional `limit` query parameter (default 15), returning a JSON array of media records whose `genres` include the requested genre, sorted by `popularity` descending, capped at `limit` results.

#### Scenario: Fetching a genre with matches
- **WHEN** a client requests `GET /media?genre=Action`
- **THEN** the response is a 200 JSON array of up to 15 media records that each include "Action" in their `genres`, ordered by `popularity` descending

#### Scenario: Fetching a genre with no matches
- **WHEN** a client requests `GET /media?genre=Nonexistent`
- **THEN** the response is a 200 JSON array that is empty

### Requirement: Search media by title
The system SHALL expose `GET /media/search` accepting a required `q` query parameter, returning the first case-insensitive title match as a single JSON media record, or a 404 error if no title contains `q`.

#### Scenario: Searching a title that matches
- **WHEN** a client requests `GET /media/search?q=attack%20on%20titan`
- **THEN** the response is a 200 JSON object for the matching media record, matched case-insensitively against the title

#### Scenario: Searching a title with no match
- **WHEN** a client requests `GET /media/search?q=not-a-real-title`
- **THEN** the response is a 404 with a JSON body containing a `detail` message naming the unmatched query

### Requirement: Media record shape
Every media record returned by this API SHALL be shaped `{ id, title, genres, averageScore, popularity, description }`, with `averageScore` and `popularity` nullable integers and `description` a nullable string, matching the frontend's existing mock media shape field-for-field (including camelCase `averageScore`).

#### Scenario: Record field names are camelCase
- **WHEN** a client requests either `/media` or `/media/search`
- **THEN** each returned record uses the keys `id`, `title`, `genres`, `averageScore`, `popularity`, `description` (not `average_score`)
