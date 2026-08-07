## Context

Small, single-component visual change. `Hero.tsx` currently renders only the centered text column; the reference screenshot shows Eris (red hair, left) and Nina (blue hair, right) flanking it at roughly 150×440 each, matching the original design file's `<image-slot>` spec that `implement-landing-and-demo-screens` intentionally left empty (no art at the time).

## Goals / Non-Goals

**Goals:**
- Render `app/assets/eris.png` on the left and `app/assets/nina.png` on the right of the hero content, at the reference's proportions, without disturbing the existing centered layout.
- Hide the character art on narrow viewports rather than squeezing it, since the hero's centered column is already the priority on mobile.

**Non-Goals:**
- Chibi variants (`eris-chibi.png`, `nina-chibi.png`) — not used anywhere in this change.
- Character art anywhere else on the site (pattern-section agent icons remain omitted, unchanged from the prior decision).

## Decisions

**1. `next/image` static import, not a `public/` URL.** Importing `app/assets/eris.png`/`nina.png` directly lets Next.js read intrinsic dimensions and generate the `blurDataURL`/layout-shift prevention automatically, per `node_modules/next/dist/docs/01-app/01-getting-started/12-images.md` — no manual `width`/`height` bookkeeping needed, and no reason to relocate the files into `public/`.

**2. Render size 150×440, matching the reference exactly.** The source assets are 300×880 (identical aspect ratio, exactly 2x), so displaying them at 150×440 via the `<Image>` component's `width`/`height` props downscales for a sharp render on standard and retina displays alike, with no cropping.

**3. Hide below the `lg` breakpoint.** The hero's flex row already wraps its centered content down to narrow screens (`min-width:280px`); adding two 150px-wide images back in on top of that would force horizontal scrolling or crush the text column. Hiding them with a `hidden lg:block` utility keeps the mobile hero exactly as it already ships today.

## Risks / Trade-offs

- [Character art is decorative only — no `alt` text would be read by itself as meaningful] → Mitigation: use descriptive `alt` text ("Eris, dojo guardian" / "Nina, dojo guardian") consistent with the original design file's placeholder copy ("dojo guardian — character art"), so screen readers get context rather than a blank or filename-derived description.
