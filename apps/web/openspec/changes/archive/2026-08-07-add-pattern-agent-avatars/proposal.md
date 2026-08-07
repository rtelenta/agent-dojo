## Why

The 4 pattern sections' headings (and the demo canvas's matching tab headings) currently have no agent-icon art, since the original design's 64×64 `<image-slot>` was left empty (no art existed yet). `app/assets/eris-chibi.png` and `nina-chibi.png` now exist and fit that exact slot.

## What Changes

- Render a 64×64 chibi avatar immediately before each pattern's title, on both screens: `landing-page`'s 4 `PatternSection` headings and `pattern-demo-canvas`'s 4 tab headings.
- Assignment: Eris → Pipeline, Nina → Router, Eris → Reflection, Nina → Orchestrator.
- New shared `components/AgentAvatar.tsx` primitive (one `next/image` wrapper reused across all 8 call sites) rather than duplicating the image markup.
- Alt text is translated per pattern (new `avatarAlt` message key), not hardcoded, per the project's i18n rule.

## Capabilities

### Modified Capabilities
- `landing-page`: adds a requirement that each pattern section's heading row includes its assigned agent avatar.
- `pattern-demo-canvas`: adds a requirement that each tab's heading row includes the same agent-avatar assignment as its landing-page counterpart.

## Impact

- New `components/AgentAvatar.tsx`.
- `components/PatternSection.tsx`, `features/landing/pages/HomePage.tsx` (avatar assignment per section).
- `features/{pipeline,router,reflection,orchestrator}/components/*Tab.tsx` (avatar before each tab's `<h2>`).
- `messages/en.json` / `messages/es.json` (new `avatarAlt` key per pattern, both namespaces).
