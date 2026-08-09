# media-catalog Specification

## Purpose
The `media` table: a Postgres-backed SQLAlchemy model storing AniList anime catalog fields plus an optional `pgvector` embedding column, keyed by AniList's numeric media id so every pattern demo (Pipeline, Router, Reflection, Orchestrator) can query real, idempotently-seeded anime data.

## Requirements

### Requirement: Media table schema
The system SHALL define a `media` SQLAlchemy model, backed by a Postgres `media` table, with columns `id` (AniList media id, integer primary key), `title` (string), `genres` (string array), `average_score` (integer, nullable), `popularity` (integer, nullable), `description` (text, nullable), `embedding` (`pgvector` `Vector(768)`, nullable), `created_at` and `updated_at` (timestamptz).

#### Scenario: Migration creates the table
- **WHEN** `alembic upgrade head` runs against a database with the `vector` extension already enabled
- **THEN** the `media` table exists with all specified columns, including a `vector(768)` `embedding` column

### Requirement: Media rows keyed by AniList id
The system SHALL use the AniList numeric media id as the `media.id` primary key rather than a generated surrogate key, so a given AniList title always maps to exactly one row.

#### Scenario: Re-inserting the same AniList id
- **WHEN** a row with a given `id` already exists and an insert for the same `id` is attempted again
- **THEN** the primary key constraint prevents a duplicate row (the caller is expected to upsert, not plain-insert, on conflict)

### Requirement: Embedding column is optional
The `embedding` column SHALL allow `NULL`, so a `media` row can exist without a vector (e.g. embedding generation failed for that record or hasn't run yet) without violating the schema.

#### Scenario: Inserting a row without an embedding
- **WHEN** a `media` row is inserted with `embedding` omitted
- **THEN** the insert succeeds and `embedding` reads as `NULL`
