## Why

The backend's `/patterns/{pattern}/run` endpoints stream Markdown-formatted prose (headings, bold, bullet lists — e.g. `### Final Report for "..."`, `**Genres:**`, `- Average Score: 91`), but the `/demo` canvas's trace log renders every entry as raw text in a `font-mono` line. Streamed output currently shows literal `#`/`*`/`-` characters instead of rendering as headings/bold/lists, which reads as broken output rather than a formatted report.

## What Changes

- Render the streamed AI-output trace-log entry (Pipeline's SUMMARIZE, Router's AGENT, Reflection's REVISE, Orchestrator's compiled report) as Markdown instead of raw text, using a Markdown renderer that re-renders safely as new chunks arrive mid-stream.
- Keep all other trace-log entries (transition/status lines like `FETCH → ...`, `ERROR → ...`) as plain monospace text — only the single AI-generated entry per run gets Markdown rendering.
- Update the `pattern-demo-canvas` spec's "Execution trace log" requirement to describe Markdown rendering for the streamed entry (also fixing its stale reference to "the mock model's streamed response", left over from the earlier `connect-patterns-to-backend` change).

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `pattern-demo-canvas`: The "Execution trace log" requirement changes to require the AI-generated log entry to render its content as Markdown (headings, bold, lists, etc.) as it streams in, rather than as raw/escaped text.

## Impact

- Frontend: a new shared component (e.g. `components/StreamedMarkdown.tsx`) wrapping a Markdown renderer, used by `ReflectionTab.tsx`, `RouterTab.tsx`, `OrchestratorTab.tsx`, `PipelineTab.tsx` (or, if simpler, applied once inside the shared trace-log entry rendering rather than per-tab) for the single streaming AI-output entry.
- New dependency: a Markdown-to-React renderer (e.g. `react-markdown`) — none exists in the project today.
- No backend changes — the backend already streams Markdown; this is purely a frontend rendering fix.
