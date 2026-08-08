## 1. Locale content

- [x] 1.1 In `messages/en.json`, replace `landing.hero.apiNote`, `landing.howItWorks.data.body`, `landing.footer.dataVia`, `demo.pipeline.intro`, and `demo.router.intro` with generic copy that drops "AniList" and "GraphQL" while preserving meaning (mocked sample data, no real network calls).
- [x] 1.2 In `messages/es.json`, replace the matching Spanish keys (`landing.hero.apiNote`, `landing.howItWorks.data.body`, `landing.footer.dataVia`, `demo.pipeline.intro`, `demo.router.intro`) with natural Spanish copy carrying the same generic meaning — write directly in Spanish, don't machine-translate the new English strings.
- [x] 1.3 Finalize the exact replacement wording for `landing.footer.dataVia` here first, since the `landing-page` delta spec's footer scenario needs to match whatever ships. → shipped as "SAMPLE DATA · NO LIVE NETWORK CALLS" / "DATOS DE MUESTRA · SIN LLAMADAS DE RED REALES"

## 2. Landing page UI

- [x] 2.1 In `features/landing/pages/HomePage.tsx`, replace the three `panelTag="SIMULATED RUN · SAMPLE ANILIST RECORDS"` occurrences with a generic label (e.g. "SIMULATED RUN · SAMPLE DATA").

## 3. Pipeline demo UI

- [x] 3.1 In `features/pipeline/components/PipelineTab.tsx`, replace the static step's `sub: "Query AniList by genre"` with generic wording.
- [x] 3.2 In `features/pipeline/hooks/usePipelineCycle.ts`, replace `sub: "Query AniList: seasonal anime, 2026"` with generic wording.
- [x] 3.3 In `features/pipeline/hooks/usePipelineRun.ts`, replace the `` `FETCH → querying AniList for genre "${selectedGenre}"` `` log template with generic wording (e.g. `` `FETCH → querying sample data for genre "${selectedGenre}"` ``).

## 4. Router and Reflection demo UI

- [x] 4.1 In `features/router/hooks/useRouterRun.ts`, replace the `` `SEARCH → querying AniList for "${searchQuery}"` `` log template with generic wording.
- [x] 4.2 In `features/reflection/hooks/useReflectionRun.ts`, replace the `` `FETCH → looking up "${searchTitle}" on AniList` `` log template with generic wording.

## 5. Verification

- [x] 5.1 Run `grep -rin "anilist\|graphql" messages/ features/` and confirm the only remaining matches are internal (imports of `@/utils/mockAniList`, comments) — zero matches in any string literal a visitor can see. → confirmed: only the 4 `@/utils/mockAniList` import lines remain, no visible strings.
- [x] 5.2 Manually check `/` and `/demo` (both `en` and `es` locales) render the new copy correctly with no leftover AniList/GraphQL text or broken layout from the longer/shorter replacement strings. → Verified via `next dev` + curl'd SSR HTML for `/` and `/demo`, cookie-switched between `NEXT_LOCALE=en`/`es` (this app has no URL locale prefix): zero AniList/GraphQL matches, new strings present. No headless-browser tooling (chromium-cli/Playwright) was available in this environment to capture pixel screenshots; replacement strings are comparable length to originals so layout risk is low, but a manual look is still worth a quick pass before shipping.
- [x] 5.3 Update the `landing-page` delta spec's footer scenario literal string if the copy chosen in 1.1/1.3 differs from the placeholder used when the spec was drafted. → shipped copy ("SAMPLE DATA · NO LIVE NETWORK CALLS") already matches the spec's example string exactly; no change needed.
