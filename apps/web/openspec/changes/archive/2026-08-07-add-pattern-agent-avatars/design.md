## Context

Small, cross-cutting-but-shallow change: one new shared primitive consumed at 8 call sites (4 `PatternSection`s on `/`, 4 tab panels on `/demo`). Both screens already render a bare eyebrow + `<h2>` per pattern; this inserts an avatar into that existing row rather than restructuring either screen.

## Goals / Non-Goals

**Goals:**
- One `AgentAvatar` primitive reused everywhere an avatar is needed, so the Eris/Nina → pattern mapping lives in exactly one place per screen (the composing page), not duplicated per component.
- Consistent 64×64 render size (chibi source assets are 128×128, exactly 2x, same sharp-render approach as the hero art).
- Translated alt text.

**Non-Goals:**
- Changing which characters appear in the hero (`eris.png`/`nina.png`, full-body) — unrelated assets, untouched.
- Any change to the tab *bar* buttons in `DemoTabs` (kanji + label) — the user's reference image and request are about the pattern title heading, not the small tab buttons.

## Decisions

**1. `components/AgentAvatar.tsx` takes an `agent: "eris" | "nina"` prop, not a raw image.** Callers say *who*, not *which file* — keeps the eris-chibi/nina-chibi import paths in one place, and matches the existing `NodeStatus`-style prop-driven pattern used by `PatternNode`.

**2. `PatternSection` gains an `avatar: "eris" | "nina"` + `avatarAlt: string` prop pair, rendered in a `flex items-center gap-5` row with the existing `<h2>`**, matching the design's `display:flex;align-items:center;gap:20px;margin-bottom:16px;` heading row exactly. `HomePage.tsx` (the only place that already assigns per-pattern copy) is the single place that decides the Eris/Nina mapping.

**3. Each demo tab component (`PipelineTab`, `RouterTab`, `ReflectionTab`, `OrchestratorTab`) gets the identical avatar+heading row inserted directly**, since each tab is already its own small top-level component with its own `<h2>` — no shared "TabHeading" wrapper is introduced given there are only 4 call sites and each already differs slightly (different `titleSize` clamp values, different translation namespaces).

**4. Alt text via a new `avatarAlt` message key per pattern**, added to both `landing.patterns.<id>` and `demo.<id>` namespaces (the two places that already hold per-pattern translated copy), rather than deriving it from the title string — keeps translations authored explicitly instead of string-concatenated across languages.

## Risks / Trade-offs

- [8 call sites for one visual tweak] → Mitigated by the shared `AgentAvatar` primitive: only the per-pattern *assignment* is duplicated (2 places: `HomePage.tsx` and each tab file's own JSX), not the image-rendering logic.
