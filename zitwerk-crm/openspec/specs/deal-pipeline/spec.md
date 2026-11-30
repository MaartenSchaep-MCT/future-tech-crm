# deal-pipeline Specification

## Purpose

Gives Zitwerk's sales team an overview of all deals (offertes) by pipeline stage and a detail view of one deal with its company and contact persons.

## Requirements

### Requirement: Pipeline groups deals by status
The pipeline page (`/pipeline`) SHALL show all deals grouped by status, in the order lead, bezoek, offerte, onderhandeling, gewonnen, verloren. Each group shows its deal count and total amount. Each deal shows company name, description, amount excl. btw (formatted as euro, nl-BE) and account manager. All labels are in Dutch.

#### Scenario: Viewing the pipeline
- **WHEN** a user opens `/pipeline`
- **THEN** six status groups are shown in pipeline order, each listing its deals with bedrijf, omschrijving, bedrag and account manager

#### Scenario: Empty status group
- **WHEN** a status has no deals
- **THEN** its group is still shown with count 0

### Requirement: Pipeline can be filtered by status
The pipeline page SHALL offer a status filter. The selected status SHALL be reflected in the URL so the filtered view can be reloaded or shared.

#### Scenario: Filter on one status
- **WHEN** the user selects the status `onderhandeling`
- **THEN** only the 3 deals with status `onderhandeling` are shown and the URL contains that status

#### Scenario: Clear filter
- **WHEN** the user selects "Alle"
- **THEN** all status groups are shown again

### Requirement: Deal links to detail
Every deal in the pipeline SHALL link to its detail page at `/deals/<id>`.

#### Scenario: Open a deal
- **WHEN** the user clicks a deal in the pipeline
- **THEN** the detail page of that deal opens

### Requirement: Deal detail shows company and contacts
The deal detail page SHALL show the deal (omschrijving, bedrag, status, datum offerte, account manager), its company (naam, type, sector, gemeente, btw-nummer) and all contacts of that company. For each contact it shows name, function, email, phone, mailing consent (`ja`/`nee`/`onbekend`), and a visible "e-mail ontbreekt" flag when the email is missing.

#### Scenario: Deal of a merged company
- **WHEN** the user opens a deal of Delta Logistiek NV (company 1)
- **THEN** the contacts also include those that came from duplicate company 31

#### Scenario: Contact without email
- **WHEN** the company has a contact without an email
- **THEN** that contact shows the "e-mail ontbreekt" flag

#### Scenario: Unknown deal
- **WHEN** the user opens `/deals/<id>` for an id that does not exist
- **THEN** a not-found page is shown
