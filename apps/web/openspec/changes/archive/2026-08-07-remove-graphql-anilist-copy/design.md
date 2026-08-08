## Context

The `/` landing page and `/demo` canvas mock an anime-database-backed multi-agent demo. The underlying mock module (`utils/mockAniList.ts`) and its consumers were deliberately shaped after AniList's real GraphQL API so the demo data looks plausible. That naming leaked into visitor-facing copy: locale strings, a landing-page panel tag, a pipeline step label, and three runtime trace-log templates all name "AniList" and/or "GraphQL" directly. Two existing specs (`landing-page`, `pattern-demo-canvas`) pin some of that wording as requirements.

This is a copy-only change: no data shapes, mock function signatures, imports, or file names move. Scope was confirmed with the user as "user-visible text only" — internal naming (`mockAniList.ts`, its exports, source comments) stays as-is.

## Goals / Non-Goals

**Goals:**
- No string a visitor can read on `/` or `/demo` (in either `en` or `es`) names AniList or GraphQL.
- Replacement copy preserves the original meaning: data is sample/mocked, no real network call is made, agent patterns behave identically.
- Existing `landing-page` and `pattern-demo-canvas` spec requirements that quote or reference AniList/GraphQL by name are updated to match the new copy.

**Non-Goals:**
- Renaming `utils/mockAniList.ts`, its exported functions, or the `@/utils/mockAniList` import path.
- Changing code comments or non-visible identifiers.
- Any behavioral, layout, or data-shape change.

## Decisions

- **Generic replacement vocabulary**: use "sample anime data" / "mocked sample data" in place of "AniList", and "public API" / drop the protocol name entirely in place of "GraphQL" (e.g. "DATA VIA ANILIST GRAPHQL API" → "SAMPLE DATA · NO LIVE NETWORK CALLS", "querying AniList for ..." → "searching sample data for ..."). Alternatives considered: inventing a fictional API brand name (e.g. "MediaDB") — rejected as unnecessary indirection; the goal is to stop naming the real third party, not to invent a new one.
- **Spec deltas describe wording generically rather than pinning new literal strings everywhere**: the `pattern-demo-canvas` purpose statement and the mocked-data requirement are reworded conceptually (no external network call, sample data) instead of re-quoting exact UI copy, since that capability's spec never pinned most of the literal strings in the first place — only the `graphql.anilist.co` scenario needs updating to keep the "no external request" assertion accurate without naming AniList. The `landing-page` footer requirement, which does pin an exact literal label, gets its literal string updated to match the new copy chosen during implementation.
- **One task per file, grouped by concern**: tasks.md groups edits by locale files, then landing page, then pipeline UI, then router/reflection UI, so each task is independently verifiable (grep for "anilist"/"graphql" case-insensitively returns nothing outside the excluded internal file).

## Risks / Trade-offs

- [Risk] Rewriting `messages/es.json` copy loses translation nuance if done by literal translation of the new English strings rather than natural Spanish phrasing → Mitigation: write the Spanish replacement copy directly (not machine-translated from the English replacement), matching the tone of the surrounding Spanish strings.
- [Risk] A trace-log template string is built dynamically (e.g. interpolated with a genre or title) and a follow-up edit could reintroduce "AniList" without being caught by a simple text search of the final template → Mitigation: after edits, grep case-insensitively for `anilist|graphql` across `messages/`, `features/`, excluding `utils/mockAniList.ts`, and confirm zero matches.
- [Risk] Spec/code drift if a delta spec quotes a literal string that implementation ends up phrasing slightly differently → Mitigation: finalize exact replacement copy first (as part of the locale-file task), then align the `landing-page` delta spec's literal string to what was actually shipped.

## Migration Plan

Not applicable — no data migration, no schema change, no rollout sequencing. Changes land in a single PR; rollback is a plain revert.

## Open Questions

None outstanding; scope (user-visible text only, internal naming untouched) was confirmed with the user before drafting this design.
