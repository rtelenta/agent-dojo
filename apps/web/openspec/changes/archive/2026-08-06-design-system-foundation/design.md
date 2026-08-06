## Context

`app/globals.css` and `app/layout.tsx` still hold `create-next-app`'s defaults: Geist Sans/Mono loaded via `next/font/google`, a light/dark neutral-gray token pair, and Tailwind's default border-radius. `design/README.md` and `design/HANDOFF.md` (referenced as source of truth in `openspec/config.yaml`) specify a different, final set of tokens — ink/paper/hanko-red/teal colors, Bebas Neue/IBM Plex Sans/IBM Plex Mono type, a screentone dot-texture background, and a hard "no border-radius anywhere" rule. Every later feature (`landing`, `pipeline`, `router`, `reflection`, `orchestrator`) will style itself against whatever tokens exist here, so this needs to land before any of them.

## Goals / Non-Goals

**Goals:**
- Tailwind v4 `@theme` tokens for every color and font in the design tokens list, so features consume `bg-ink`, `text-paper`, `font-display`, etc. instead of hex codes or font stacks.
- Font loading via `next/font/google` (no external `<link>` tags, no FOUC) for Bebas Neue, IBM Plex Sans, IBM Plex Mono.
- Global baseline: dark screentone background texture + `border-radius: 0` reset, applied once at the root so no component has to opt in.
- A visual smoke test (trimmed `app/page.tsx`) proving the tokens render correctly, without building real page content.

**Non-Goals:**
- Building `Hero`, `HowItWorks`, `PatternSection`, or any of the 4 pattern demos — that's `features/landing/` and `features/<pattern>/` work in later changes.
- Any AniList or backend REST integration.
- Deciding the i18n approach — the placeholder copy this change introduces is thrown away by the landing-page change, not a real user-facing string that needs translation.

## Decisions

**Tailwind v4 `@theme` block over a JS `tailwind.config.ts` theme object.** This project is already on Tailwind v4 (`app/globals.css` uses `@import "tailwindcss"` and `@theme inline`), which favors CSS-native theme definition. Keeping tokens in `globals.css` avoids introducing a config file the v4 setup wasn't using.

**Named tokens, not raw hex, at the call site.** `--color-ink`, `--color-paper`, `--color-hanko`, `--color-teal` map to the 4 design-token colors; hairline/secondary-text opacities are expressed as Tailwind's opacity modifiers (`bg-paper/16`, `text-paper/75`) rather than separate named tokens, since they're the same base colors at different alphas.

**One `next/font/google` call per family, exposed as CSS variables, consumed as Tailwind font tokens** — same pattern the boilerplate already used for Geist, just swapped to Bebas Neue / IBM Plex Sans / IBM Plex Mono, and renamed `font-display` / `font-sans` / `font-mono` in the `@theme` block so feature code reads intent (`font-display`) rather than a specific typeface name.

**Background texture as a global CSS rule on `body`, not a component.** It's full-bleed and identical across both pages in the design spec (landing + demo canvas), so it belongs in `globals.css` next to the color tokens rather than being re-applied per page.

**`app/page.tsx` becomes a minimal placeholder, not deleted outright.** Next.js requires a page at the root route; emptying it to prove tokens render (rather than leaving stale boilerplate copy) is the smallest correct state until the `landing` feature change replaces it with `<HomePage />`.

**Delete only assets this change makes unreachable.** `next.svg` and `vercel.svg` are referenced solely by the boilerplate copy being removed. `file.svg`, `globe.svg`, `window.svg` are left in place — nothing in this change's scope establishes whether they're needed later, and removing them isn't required to land clean tokens.

## Risks / Trade-offs

- [Bebas Neue is all-caps/condensed by design and can read poorly below ~20px] → Mitigation: this change only wires up the font token; enforcing a sane minimum size is a concern for the components that use it (later changes), not the token definition itself.
- [Swapping the font tokens is a breaking rename (`font-geist-sans` → `font-sans`/`font-display`/`font-mono`)] → Mitigation: no feature code exists yet that references the old token names, so there's nothing downstream to migrate.
- [Global `border-radius: 0` reset could unexpectedly flatten a future third-party widget] → Mitigation: acceptable per the explicit design rule ("no border-radius anywhere"); revisit only if a future change needs an exception.

## Migration Plan

No data or runtime migration — this is a static asset/config change. Steps: replace `app/globals.css` token set, swap font loading in `app/layout.tsx`, trim `app/page.tsx`, delete the two dead SVGs. Rollback is a plain `git revert` of the commit.

## Open Questions

None — the design tokens are fully specified in `design/README.md`; nothing here depends on the undecided backend contract or i18n approach.
