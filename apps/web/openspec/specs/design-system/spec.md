# design-system Specification

## Purpose

TBD - created by design-system-foundation change. Establishes the Agent Dojo visual design system foundation: color tokens, typography tokens, the screentone background texture, a no-border-radius baseline, and removal of the `create-next-app` starter boilerplate.

## Requirements

### Requirement: Color tokens
The system SHALL expose the Agent Dojo palette (ink `#151311`, paper `#EFE9DC`, hanko red `#C1442C`, teal `#4FC9B0`) as Tailwind theme color tokens usable via standard Tailwind utility classes (e.g. `bg-ink`, `text-paper`, `border-teal`), including opacity-modifier support (e.g. `bg-paper/16`, `text-paper/75`) for the hairline and secondary-text opacities used across the design.

#### Scenario: Utility class resolves to design color
- **WHEN** a component uses `bg-ink` or `text-paper`
- **THEN** the rendered element's background/text color matches `#151311` / `#EFE9DC` exactly

#### Scenario: Opacity modifier applies to a token color
- **WHEN** a component uses `border-paper/16` for a hairline divider
- **THEN** the rendered border color is `#EFE9DC` at 16% opacity

### Requirement: Typography tokens
The system SHALL load Bebas Neue, IBM Plex Sans (weights 400/500/600), and IBM Plex Mono (weights 400/500) via `next/font/google`, and SHALL expose them as Tailwind font-family tokens (`font-display`, `font-sans`, `font-mono` respectively) so components select typefaces by role rather than by literal font name.

#### Scenario: Display heading uses Bebas Neue
- **WHEN** a component uses the `font-display` utility class
- **THEN** the rendered text is set in Bebas Neue

#### Scenario: Body copy uses IBM Plex Sans
- **WHEN** a component uses the `font-sans` utility class
- **THEN** the rendered text is set in IBM Plex Sans

#### Scenario: Mono/trace/kicker text uses IBM Plex Mono
- **WHEN** a component uses the `font-mono` utility class
- **THEN** the rendered text is set in IBM Plex Mono

### Requirement: Screentone background texture
The system SHALL apply a full-bleed dark screentone background — a repeating radial-gradient dot pattern (`rgba(239,233,220,0.05)` dots, 1.6px radius, on a 14px grid) over a solid ink (`#151311`) base — as a global style, so every page inherits it without per-page styling.

#### Scenario: Root layout renders the texture
- **WHEN** any page in the app is rendered
- **THEN** the `body` background shows the ink base color with the repeating radial-gradient dot pattern applied, without additional per-page CSS

### Requirement: No-border-radius baseline
The system SHALL apply a global `border-radius: 0` baseline so that elements are square-cornered by default, matching the "no border-radius anywhere" design rule, unless a component explicitly overrides it.

#### Scenario: Unstyled element has square corners
- **WHEN** an element with no explicit `rounded-*` utility is rendered
- **THEN** its computed `border-radius` is `0`

### Requirement: CLI boilerplate removed
The system SHALL NOT retain `create-next-app` default content, fonts, or assets once this change lands: the Geist font tokens, the default gray/white color tokens, the "Deploy Now"/"Documentation" starter page copy and links, and the `public/next.svg` and `public/vercel.svg` assets they referenced.

#### Scenario: No Geist font reference remains
- **WHEN** the app's font configuration is inspected
- **THEN** no Geist Sans or Geist Mono font loading remains

#### Scenario: Default starter page content is gone
- **WHEN** the root route (`/`) is rendered
- **THEN** it does not contain the "Deploy Now", "Documentation", or "Templates"/"Learning" starter links or copy
