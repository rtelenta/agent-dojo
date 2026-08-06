## 1. Font Loading

- [x] 1.1 In `app/layout.tsx`, replace the `Geist`/`Geist_Mono` imports and calls with three `next/font/google` calls — Bebas Neue, IBM Plex Sans (weights `["400","500","600"]`), IBM Plex Mono (weights `["400","500"]`) — each configured with a CSS variable name (`--font-bebas-neue`, `--font-plex-sans`, `--font-plex-mono` — the display loader var is named distinctly from the `--font-display` theme token to avoid a self-referencing CSS variable) and applied via `className` on `<html>` in place of the old Geist variables.

## 2. Theme Tokens

- [x] 2.1 In `app/globals.css`'s `@theme` block, add color tokens `--color-ink: #151311`, `--color-paper: #EFE9DC`, `--color-hanko: #C1442C`, `--color-teal: #4FC9B0`, and remove the old `--color-background`/`--color-foreground` tokens and the `@media (prefers-color-scheme: dark)` override (the design has one fixed dark theme, not a light/dark toggle).
- [x] 2.2 In the same `@theme` block, add font-family tokens `--font-display`, `--font-sans`, `--font-mono` pointing at the CSS variables from task 1.1, replacing the old `--font-sans`/`--font-mono` → Geist mappings.

## 3. Global Base Styles

- [x] 3.1 In `app/globals.css`, set `body { background: repeating-radial-gradient(circle at 1px 1px, rgba(239,233,220,0.05) 1px, transparent 1.6px) 0 0/14px 14px, var(--color-ink); color: var(--color-paper); }`, replacing the old `background: var(--background); color: var(--foreground);` rule and the `font-family: Arial, Helvetica, sans-serif;` fallback (body copy now defaults to `font-sans`, i.e. IBM Plex Sans).
- [x] 3.2 In `app/globals.css`, add a global `* { border-radius: 0; }` (or equivalent baseline reset) so elements are square-cornered unless a component explicitly opts out.

## 4. Layout Metadata

- [x] 4.1 In `app/layout.tsx`, update the `metadata` export's `title` and `description` from the `create-next-app` defaults to Agent Dojo copy (e.g. title "Agent Dojo", description reflecting the AI agent pattern demos).

## 5. Placeholder Page

- [x] 5.1 Replace the contents of `app/page.tsx` with a minimal placeholder: one heading using `font-display` and one paragraph using `font-sans`, laid out against the new `bg-ink`/`text-paper` tokens — remove the `<Image>` usage, the "Deploy Now"/"Documentation" links, and all starter copy. This is a temporary smoke test; the `landing` feature change replaces it with the real `HomePage`.

## 6. Boilerplate Cleanup

- [x] 6.1 Delete `public/next.svg` and `public/vercel.svg` now that `app/page.tsx` no longer references them.
