# Spec Delta

## ADDED Requirements

### Requirement: Expected close date
Open deals SHALL have an optional expected close date that the user can set and change on the deal page. The pipeline list SHALL show it, and SHALL mark dates in the past as "over datum".

#### Scenario: Set date
- **WHEN** the user sets the expected close date of a deal to 15/01/2027
- **THEN** the deal page and the pipeline show 15/01/2027

### Requirement: Stage win probabilities
Each stage SHALL have a win probability from 0 to 100%. The defaults are lead 10%, bezoek 25%, offerte 50%, onderhandeling 75%, gewonnen 100% and verloren 0%. Directie SHALL be able to change the probabilities of the open stages.

#### Scenario: Change probability
- **WHEN** directie sets `bezoek` to 30%
- **THEN** weighted amounts for `bezoek` deals use 30% from then on

### Requirement: Status history
Every change of a deal's status SHALL be recorded with the old status, the new status, the date and the user. The deal page SHALL show this history.

#### Scenario: Status changed
- **WHEN** a deal moves from `offerte` to `gewonnen` on 30/11/2026
- **THEN** the history shows that change with the date and user
