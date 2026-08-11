## Context

Each pattern tab's hook (`use<Pattern>Run`) streams one AI-generated trace-log entry per run (Pipeline's SUMMARIZE digest, Router's AGENT recommendation, Reflection's REVISE blurb, Orchestrator's compiled report) by appending decoded text chunks from `runPattern(...)`'s `textStream` into that entry's `message` via `TraceLogContext.updateLog`. The backend's LLM output is Markdown-formatted prose (confirmed live: `### Final Report for "..."`, `**Genres:**`, `- Average Score: 91`, etc.), but all 4 tab components render every trace-log entry — including this one — as raw text inside a `font-mono` `<div>`, so the Markdown syntax characters show up literally instead of being rendered.

All 4 tabs currently duplicate the same trace-log rendering block:
```tsx
<div className="font-mono ... text-teal">
  {tabLog.map((entry) => (
    <div key={entry.id}>{entry.time} — {entry.message}</div>
  ))}
</div>
```

## Goals / Non-Goals

**Goals:**
- Render the single AI-streamed entry per run as Markdown (headings, bold, lists, paragraphs) as it streams in, re-parsing safely on every chunk.
- Leave every other trace-log entry (transition lines, `ERROR →` lines) as plain text — those are app-authored strings, not Markdown.
- Keep the existing visual language (teal monospace trace log, no layout shift) — Markdown elements should read as part of the same log, not a jarring rich-text block.
- No behavior change to streaming timing, node statuses, or headers handling from the `connect-patterns-to-backend` change.

**Non-Goals:**
- No sanitized raw-HTML rendering — the renderer must not execute HTML embedded in backend output (defense in depth against a compromised/misbehaving LLM response).
- No Markdown editing/authoring UI — display only.
- No change to the backend.

## Decisions

**1. Use `react-markdown` for rendering, not a hand-rolled parser.**
It's the standard React Markdown renderer, has no `dangerouslySetInnerHTML` by default (raw HTML in the source is escaped/dropped, not executed — since backend output includes user-influenced titles, this matters), and tolerates being re-invoked on every partial chunk during a stream (a truncated `**bold` renders as literal `**bold` until the closing `**` arrives, then flips to bold — no crash, no unclosed-tag corruption). New dependency, no existing Markdown lib in the project.
  - Alternative: a minimal custom regex-based renderer for just bold/headings/lists. Rejected — reinvents a parser for edge cases (nested lists, escaped chars) `react-markdown` already handles, for one dependency's worth of savings.

**2. Tag trace-log entries as Markdown via a flag on the entry, not by sniffing content.**
Extend `TraceEntry`/`addLog` in `features/demo/context/TraceLogContext.tsx` with an optional `markdown?: boolean`, set to `true` only by the 4 hooks' streaming `addLog(...)` call (the one later fed by `updateLog` as chunks arrive). All other `addLog` calls omit it (defaults to `false`/undefined → plain text).
  - Alternative: detect Markdown syntax in the message string and render conditionally. Rejected — fragile (a plain status line could coincidentally contain `-` or `*`) and couples rendering to content instead of intent.

**3. New shared component `components/StreamedMarkdown.tsx`, used by all 4 tabs' log rendering (replacing the duplicated raw-text `<div>` for markdown entries).**
Wraps `react-markdown` with a `components` map that restyles `h1`–`h3`, `strong`, `p`, `ul`/`ol`/`li`, and `code` to fit the existing `text-xs`/`font-mono`/`text-teal` trace-log aesthetic (no default browser heading sizes/margins, no typography-plugin dependency). Each of the 4 tab components' log-entry loop renders `entry.markdown ? <StreamedMarkdown text={entry.message} /> : entry.message` for the message portion, keeping the `{entry.time} — ` prefix as plain text.
  - Alternative: extract a fully shared `<TraceLogPanel log={...} />` component to dedupe the 4 near-identical blocks entirely. Out of scope for this change — bigger refactor of components that predate it; noted as a nice-to-have, not required to fix the Markdown-rendering bug.

**4. No Markdown typography plugin (`@tailwindcss/typography`) — style via the `components` map instead.**
The trace log's cream-on-ink/teal-mono look doesn't match that plugin's default prose styling, and pulling it in for 4 tag mappings is unnecessary weight. Inline Tailwind classes on each mapped element are enough.

## Risks / Trade-offs

- [Re-parsing the full accumulated Markdown string on every streamed chunk is O(n) work per chunk, O(n²) over a full stream] → Acceptable at this output length (a few hundred words); if profiling ever shows jank, throttling/debouncing the re-render is a follow-up, not needed now.
- [Backend output could (rarely) include something that parses as an unintended Markdown construct, e.g. a title containing `# `] → Low risk given today's content (anime titles/synopses); `react-markdown`'s default escaping of raw HTML still holds regardless.
- [Bundle size: `react-markdown` pulls in `remark`/`unified`] → Acceptable for a demo app; no lighter widely-used alternative meaningfully improves on this without losing correctness (unclosed-tag handling) that a regex approach lacks.

## Migration Plan

1. Add `react-markdown` dependency.
2. Add `markdown?: boolean` to `TraceEntry`/`addLog` in `TraceLogContext.tsx`.
3. Add `components/StreamedMarkdown.tsx`.
4. Update each hook's streaming `addLog` call to pass `markdown: true` for that one entry.
5. Update each of the 4 tabs' trace-log rendering to use `StreamedMarkdown` for markdown entries.
6. Manually verify each tab's streamed output renders headings/bold/lists instead of literal `#`/`*`/`-`.
7. Rollback: plain `git revert` — no data/schema involved.

## Open Questions

None — backend output shape and current rendering gap were confirmed directly against the running backend and current trace-log components before writing this design.
