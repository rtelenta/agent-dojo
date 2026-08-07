## ADDED Requirements

### Requirement: Tab heading agent avatars
Each of the 4 demo tabs' heading rows SHALL render the same 64×64 agent avatar as its landing-page counterpart, immediately before the tab's title: Eris for Pipeline, Nina for Router, Eris for Reflection, Nina for Orchestrator.

#### Scenario: Reflection tab shows Eris
- **WHEN** a visitor requests `/demo?tab=reflection`
- **THEN** the Reflection tab's heading row shows the Eris avatar to the left of the "REFLECTION" title

#### Scenario: Orchestrator tab shows Nina
- **WHEN** a visitor requests `/demo?tab=orchestrator`
- **THEN** the Orchestrator tab's heading row shows the Nina avatar to the left of the "ORCHESTRATOR–WORKERS" title
