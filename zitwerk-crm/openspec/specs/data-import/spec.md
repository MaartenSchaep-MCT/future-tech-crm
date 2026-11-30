# data-import Specification

## Purpose

Loads Zitwerk's CSV exports (companies, contacts, deals, products) into the CRM database and cleans them up on the way in, so the demo starts from consistent, GDPR-aware data.

## Requirements

### Requirement: Seed command imports all CSV files
Running `npm run seed` SHALL import `zitwerk-bedrijven.csv`, `zitwerk-contactpersonen.csv`, `zitwerk-offertes.csv` and `zitwerk-producten.csv` from the `data` folder next to the app. Source ids SHALL be kept, and quoted CSV fields (for example, descriptions that contain commas) SHALL be parsed correctly.

#### Scenario: Fresh import
- **WHEN** the schema migration has been applied and `npm run seed` runs
- **THEN** the database contains 30 companies, 64 contacts, 45 deals and 12 products
- **AND** product `ZW-BU-100` has the description `Zit-sta bureau 160x80, elektrisch` and price 649

### Requirement: Seed is re-runnable
Running the seed again SHALL replace all previously seeded data instead of duplicating it or failing.

#### Scenario: Second run
- **WHEN** `npm run seed` runs twice in a row
- **THEN** the row counts after the second run equal the counts after the first run

### Requirement: Duplicate companies are merged
The seed SHALL treat two companies as duplicates when they are in the same gemeente and their names match fuzzily. Legal forms (NV, BV, ...), punctuation, `&`/`en`, word order, the abbreviation `ZH` (= ziekenhuis) and small spelling differences SHALL be ignored. The company that has a btw_nummer (or else the lower id) is kept. The duplicate is not imported.

#### Scenario: Known duplicates in the export
- **WHEN** the seed processes the companies export
- **THEN** companies 31, 32, 33 and 34 are merged into 1, 5, 8 and 22 respectively
- **AND** no other company pair is merged

#### Scenario: Empty fields filled from the duplicate
- **WHEN** the kept company has an empty field and its duplicate has a value for that field
- **THEN** the kept company receives the duplicate's value

### Requirement: Records of merged companies are re-linked
Contacts and deals that pointed to a merged duplicate SHALL point to the kept company after import.

#### Scenario: Contacts of a duplicate
- **WHEN** contacts 57 and 58 reference company 31 in the export
- **THEN** after import they belong to company 1 (Delta Logistiek NV)

### Requirement: Missing contact email is flagged
A contact without an email address SHALL be imported with no email and marked as missing an email. The UI SHALL show this flag where the contact is shown.

#### Scenario: Contact without email
- **WHEN** contact 12 (An Janssens) has an empty email in the export
- **THEN** the contact is imported with no email and flagged as `e-mail ontbreekt`

### Requirement: Unknown mailing consent
The mailing consent of a contact SHALL be one of `ja`, `nee` or `onbekend`. An empty value in the export SHALL be stored as `onbekend` and SHALL never be treated as consent.

#### Scenario: Empty consent
- **WHEN** contact 2 has an empty `toestemming_mailing`
- **THEN** it is stored as `onbekend`

### Requirement: Follow-up reminders are seeded
For every deal with a non-empty `laatste_opvolging`, the seed SHALL create one reminder dated on that date with a note about following up the deal. Reminders for deals with status `gewonnen` or `verloren` SHALL be created as done.

#### Scenario: Open deal with follow-up date
- **WHEN** deal 1 (status `offerte`) has `laatste_opvolging` 2026-06-18
- **THEN** an open reminder dated 2026-06-18 exists for deal 1

#### Scenario: Deal without follow-up date
- **WHEN** deal 2 has an empty `laatste_opvolging`
- **THEN** no reminder is created for deal 2

### Requirement: Cleanup report
At the end of the import, the seed SHALL print a report to the console. It lists each merged duplicate (duplicate id and name → kept id and name, plus the number of contacts and deals re-linked), each contact with a missing email, the number of contacts with unknown consent, and the imported row counts per table.

#### Scenario: Report after seeding
- **WHEN** `npm run seed` completes
- **THEN** the console shows 4 merged duplicates, 5 contacts with a missing email, the count of `onbekend` consents, and row counts per table

#### Scenario: Import failure
- **WHEN** the database rejects an insert (for example, because the migration was not applied)
- **THEN** the seed prints the table and error message and exits with a non-zero code
