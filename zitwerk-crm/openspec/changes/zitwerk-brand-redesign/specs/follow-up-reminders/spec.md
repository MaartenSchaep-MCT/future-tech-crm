# Spec Delta

## MODIFIED Requirements

### Requirement: Dashboard sections show urgency in their header
Each dashboard section SHALL be a card that stands out from the page by its background color, with no outline and no thick colored stripe on any single edge. The section header SHALL show urgency with a colored indicator and the section's reminder count: red for "Achterstallig", amber for "Vandaag", sky blue for "Deze week". The color SHALL NOT be the only cue; the section title stays visible.

#### Scenario: Overdue section appearance
- **GIVEN** there are 2 overdue open reminders
- **WHEN** the user opens the dashboard
- **THEN** the "Achterstallig" card is a white block on the gray page with no border line and no thick left-edge stripe
- **AND** its header shows a red indicator next to the title and the count 2

#### Scenario: Empty section keeps its indicator
- **WHEN** the "Vandaag" section has no open reminders
- **THEN** its header still shows the amber indicator with count 0 next to the empty-state message
