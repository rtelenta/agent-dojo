## ADDED Requirements

### Requirement: Hero character art
The hero section SHALL render two character-art images flanking its centered content on viewports wide enough to fit them: Eris on the left and Nina on the right, each with descriptive alt text.

#### Scenario: Character art renders on wide viewports
- **WHEN** a visitor requests `/` on a viewport at least as wide as the `lg` breakpoint
- **THEN** the Eris image renders to the left of the hero content and the Nina image renders to the right

#### Scenario: Character art is hidden on narrow viewports
- **WHEN** a visitor requests `/` on a viewport narrower than the `lg` breakpoint
- **THEN** neither character-art image is rendered, and the hero's centered content is unaffected
