## ADDED Requirements

### Requirement: Pattern section agent avatars
Each of the 4 pattern sections' heading rows SHALL render a 64×64 agent avatar immediately before the pattern title, assigned as: Eris for Pipeline, Nina for Router, Eris for Reflection, Nina for Orchestrator, with translated alt text.

#### Scenario: Pipeline section shows Eris
- **WHEN** a visitor requests `/`
- **THEN** the Pipeline section's heading row shows the Eris avatar to the left of the "PIPELINE" title

#### Scenario: Router section shows Nina
- **WHEN** a visitor requests `/`
- **THEN** the Router section's heading row shows the Nina avatar to the left of the "ROUTER" title
