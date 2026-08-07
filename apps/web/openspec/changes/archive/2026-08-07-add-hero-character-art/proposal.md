## Why

The `implement-landing-and-demo-screens` change deliberately omitted the hero's character-art slots since no real art existed yet (`design.md` decision 10). Real art now exists (`app/assets/eris.png`, `nina.png`) — this change fills in that intentionally-left gap.

## What Changes

- Add two character-art images flanking the Hero section's content, matching the reference layout: Eris (red hair) on the left, Nina (blue hair) on the right, each ~150×440 (native assets are 300×880, same aspect ratio, at 2x for sharpness).
- Use `next/image` static imports so Next.js derives intrinsic dimensions and optimizes the assets automatically.
- No other layout changes — the existing centered hero content is untouched.

## Capabilities

### Modified Capabilities
- `landing-page`: adds a new requirement covering the hero's flanking character art (previously explicitly out of scope).

## Impact

- `features/landing/components/Hero.tsx` (new `<Image>` elements).
- New static asset imports from `app/assets/eris.png` and `app/assets/nina.png` (already present in the repo; `eris-chibi.png`/`nina-chibi.png` are unused by this change).
