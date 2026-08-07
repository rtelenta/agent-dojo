## 1. Hero character art

- [x] 1.1 Import `app/assets/eris.png` and `app/assets/nina.png` in `features/landing/components/Hero.tsx` and render them via `next/image` at 150×440, Eris on the left and Nina on the right of the existing centered content, hidden below the `lg` breakpoint
- [x] 1.2 Add descriptive `alt` text for each image (Eris and Nina as dojo guardians)

## 2. Verification

- [x] 2.1 Run `bun run build` and confirm `/` compiles with no errors
- [x] 2.2 Run `bun run dev` and visually compare the hero section against the reference image at both a wide viewport (character art visible) and a narrow one (character art hidden, layout unchanged)
