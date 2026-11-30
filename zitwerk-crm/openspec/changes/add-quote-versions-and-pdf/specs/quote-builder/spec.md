# Spec Delta

## MODIFIED Requirements

### Requirement: Save quote
Saving the quote SHALL store its lines as a new numbered quote version (1, 2, 3, … per deal) with status `concept` and the author. Each line keeps artikelnummer, omschrijving, quantity and the unit price at the time of saving. Earlier versions stay unchanged. Saving sets the deal status to `offerte` (unless it is already `onderhandeling`) and the deal amount to the version's subtotal. A quote with no lines cannot be saved.

#### Scenario: Save
- **WHEN** the user saves a quote with two lines on a deal with status `bezoek` and no earlier versions
- **THEN** the deal has version 1 with status `concept` and exactly those two lines, the deal status is `offerte`, and the bedrag equals the subtotal
- **AND** the detail page and pipeline show the updated status and amount

#### Scenario: Save again
- **GIVEN** version 1 has status `verstuurd`
- **WHEN** the user edits the quote and saves it
- **THEN** version 2 is created with status `concept`, and version 1 keeps its original lines and status

#### Scenario: Empty quote
- **WHEN** the user tries to save without lines
- **THEN** nothing is saved and a Dutch message asks to add at least one line

### Requirement: Show saved quote
The deal detail page SHALL show the newest quote version with its number, status, lines, subtotal, btw 21% and total incl. btw. Below it, a version history SHALL list every version with its number, date, status, total incl. btw and a PDF link.

#### Scenario: Deal with saved quote
- **GIVEN** a deal has version 1 (`vervallen`) and version 2 (`verstuurd`)
- **WHEN** the user opens the deal
- **THEN** version 2 is shown with its lines and totals, and the history lists both versions with their status

## ADDED Requirements

### Requirement: Concept version is updated in place
While the newest version of a deal has status `concept`, saving the quote SHALL update that version instead of creating a new one.

#### Scenario: Save again while concept
- **GIVEN** version 2 has status `concept`
- **WHEN** the user changes a quantity and saves
- **THEN** version 2 is updated, and no version 3 is created

### Requirement: Quote version status
A quote version SHALL have one of the statuses `concept`, `verstuurd`, `aanvaard`, `geweigerd` or `vervallen`. A concept can be sent. A sent version can be marked `aanvaard` or `geweigerd`. Sending sets a validity date 30 days later, and the user can change it. Sending a version SHALL mark any earlier `verstuurd` version of the deal as `vervallen`. Marking a version `aanvaard` SHALL set the deal status to `gewonnen`. Only the newest version can change status.

#### Scenario: Accept
- **WHEN** the user marks the sent version 2 as `aanvaard`
- **THEN** version 2 is `aanvaard` and the deal status is `gewonnen`

#### Scenario: New version replaces the sent one
- **GIVEN** version 1 is `verstuurd`
- **WHEN** version 2 is sent
- **THEN** version 1 becomes `vervallen`
