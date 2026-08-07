## 1. Shared avatar primitive

- [x] 1.1 Add `components/AgentAvatar.tsx` — takes `agent: "eris" | "nina"` and `alt: string`, renders the matching `app/assets/{eris,nina}-chibi.png` via `next/image` at 64×64
- [x] 1.2 Add `avatarAlt` message key under each pattern in `messages/en.json` / `messages/es.json`'s `landing.patterns.*` and `demo.*` namespaces

## 2. Landing page

- [x] 2.1 Add `avatar: "eris" | "nina"` and `avatarAlt: string` props to `components/PatternSection.tsx`, rendering `AgentAvatar` + the existing `<h2>` in a `flex items-center gap-5` row
- [x] 2.2 Pass the Eris/Nina assignment and translated `avatarAlt` from `HomePage.tsx` into each of the 4 `PatternSection` instances (Eris: pipeline, reflection · Nina: router, orchestrator)

## 3. Demo canvas

- [x] 3.1 Add the avatar+heading row to `PipelineTab.tsx` (Eris) and `ReflectionTab.tsx` (Eris)
- [x] 3.2 Add the avatar+heading row to `RouterTab.tsx` (Nina) and `OrchestratorTab.tsx` (Nina)

## 4. Verification

- [x] 4.1 Run `bun run build` and `bun run lint`, confirm both pass
- [x] 4.2 Fetch `/` and `/demo?tab=<pattern>` for all 4 patterns and confirm each heading includes the correct avatar image tag with the right `alt` text
