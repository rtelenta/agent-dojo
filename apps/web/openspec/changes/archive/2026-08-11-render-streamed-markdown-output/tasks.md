## 1. Dependency and shared rendering

- [x] 1.1 Add `react-markdown` dependency
- [x] 1.2 Add `markdown?: boolean` to `TraceEntry` and the `addLog` signature in `features/demo/context/TraceLogContext.tsx` (default false/undefined, existing callers unaffected)
- [x] 1.3 Create `components/StreamedMarkdown.tsx` wrapping `react-markdown`, with a `components` map restyling `h1`–`h3`, `strong`, `p`, `ul`/`ol`/`li`, and `code` to fit the trace log's `text-xs`/`font-mono`/`text-teal` look — no raw-HTML rendering, no typography plugin

## 2. Wire markdown flag through the 4 pattern hooks

- [x] 2.1 `usePipelineRun`: pass `markdown: true` on the SUMMARIZE step's streaming `addLog` call
- [x] 2.2 `useRouterRun`: pass `markdown: true` on the AGENT step's streaming `addLog` call
- [x] 2.3 `useReflectionRun`: pass `markdown: true` on the REVISE step's streaming `addLog` call
- [x] 2.4 `useOrchestratorRun`: pass `markdown: true` on the compiled-report streaming `addLog` call

## 3. Render markdown entries in the 4 tabs

- [x] 3.1 `PipelineTab.tsx`: render `entry.markdown ? <StreamedMarkdown text={entry.message} /> : entry.message` in the trace-log loop
- [x] 3.2 `RouterTab.tsx`: same
- [x] 3.3 `ReflectionTab.tsx`: same
- [x] 3.4 `OrchestratorTab.tsx`: same

## 4. Verification

- [x] 4.1 Manually run each of the 4 tabs against the live backend and confirm the streamed entry renders headings/bold/lists instead of literal `#`/`*`/`-`, and that it still streams in incrementally rather than popping in all at once
- [x] 4.2 Confirm non-AI transition/error trace-log lines still render as plain text
- [x] 4.3 Run lint/typecheck (`bun run lint`, `tsc --noEmit`) to confirm no type/lint errors from the new component and dependency
