## Why

The app currently ships with unmodified `create-next-app` boilerplate (Geist fonts, default Tailwind gray/white tokens, the "Deploy Now" starter page). None of it reflects Agent Dojo's design language. Every future feature (`landing`, `pipeline`, `router`, `reflection`, `orchestrator`) needs a shared set of tokens — colors, fonts, background texture, border/spacing rules — to build on, per `design/HANDOFF.md` and `design/README.md`. This change establishes that foundation first so later feature work has real tokens to consume instead of inventing ad hoc styles.

## What Changes

- Define the Agent Dojo palette (ink `#151311`, paper `#EFE9DC`, hanko red `#C1442C`, teal `#4FC9B0`, plus the cream-on-ink hairline opacities) as Tailwind v4 `@theme` tokens in `app/globals.css`.
- Load the three type families via `next/font/google` — Bebas Neue (display), IBM Plex Sans (body, weights 400/500/600), IBM Plex Mono (mono/kicker/trace, weights 400/500) — and expose them as Tailwind font-family tokens. **BREAKING**: removes the Geist font tokens the boilerplate currently exposes.
- Add the screentone background texture (repeating radial-gradient dot pattern) and a `border-radius: 0` baseline reset as global styles, matching "no border-radius anywhere" in the design tokens.
- Update `app/layout.tsx` metadata (title/description) to Agent Dojo instead of the CLI defaults.
- Gut `app/page.tsx` back to a minimal placeholder that proves the tokens render correctly (background, one heading in Bebas Neue, one paragraph in IBM Plex Sans) — full landing-page composition (`Hero`, `HowItWorks`, `PatternSection` ×4, `Footer`) is a separate, later change.
- Delete the unused CLI-generated assets this cleanup makes dead: `public/next.svg`, `public/vercel.svg`, and the boilerplate copy/links in `page.tsx` that referenced them.

## Capabilities

### New Capabilities
- `design-system`: Tailwind theme tokens (color, font, spacing/border baseline) and global styles that every feature's UI is built against.

### Modified Capabilities
_None — no existing specs yet._

## Impact

- `app/globals.css` — rewritten token set and base styles.
- `app/layout.tsx` — font loading and metadata.
- `app/page.tsx` — trimmed to a placeholder (no business content yet).
- `public/next.svg`, `public/vercel.svg` — removed (no longer referenced). `file.svg`, `globe.svg`, `window.svg` are left as-is since nothing in this change touches their usage.
- No new dependencies (`next/font/google` is already available via `next`); no AniList or backend REST calls involved — purely presentational.
- No i18n impact — no user-facing copy is being finalized here beyond a placeholder string.
