# Spec Delta

## ADDED Requirements

### Requirement: Upload Excel or CSV in the app
Directie SHALL be able to upload an `.xlsx` (first sheet) or `.csv` file on `/beheer/import` and choose its kind: companies, contacts, deals or products. Columns SHALL be matched to fields by header name, case- and accent-insensitive, including the headers of the original Zitwerk export. The user SHALL be able to change the mapping before the preview. Files above 5 MB or with more than 10,000 rows SHALL be refused with a Dutch message.

#### Scenario: Excel with original headers
- **WHEN** directie uploads an `.xlsx` of companies with the headers `id, naam, type, sector, gemeente, btw_nummer, account_manager, bron, aangemaakt_op`
- **THEN** every column is matched automatically and the preview can be shown

#### Scenario: Verkoper
- **WHEN** a verkoper opens `/beheer/import`
- **THEN** they get the "niet gevonden" page

### Requirement: Preview with cleanup before import
Before writing anything, the system SHALL show a preview with:
- counts of new rows and of rows that update existing records
- duplicate companies within the file and against existing companies (same rules as the seed and manual entry)
- contacts with a missing email, and empty consent stored as `onbekend`
- invalid rows with their row number and reason

Nothing SHALL be written until the user confirms.

#### Scenario: Duplicate against existing data
- **GIVEN** "Delta Logistiek NV" in Oostende exists in the CRM
- **WHEN** an uploaded file contains "Delta Logistiek" in Oostende
- **THEN** the preview lists it as a duplicate of the existing company, to be merged into it rather than created

#### Scenario: Invalid row
- **WHEN** a deals file has a row with status "misschien"
- **THEN** the preview lists that row number with the reason "onbekende status" and it will be skipped

### Requirement: Data-quality warnings in the preview
The preview SHALL list, with row numbers, warnings that do not block the import: deals in `lead` or `bezoek` with a quote date, follow-up dates after the import date, open deals without a follow-up date, and amounts of zero or less.

#### Scenario: Quote date in an early stage
- **WHEN** a deals file has a row with status `bezoek` and a `datum_offerte`
- **THEN** the preview lists that row number under "Controleer de fase", and the row is still imported

### Requirement: Duplicate merges need a decision
Each proposed merge of duplicate companies SHALL be shown as a pair and SHALL be accepted or rejected individually. A rejected pair is imported as two companies. The import SHALL NOT be confirmable while a merge is undecided.

#### Scenario: Merge needs a decision
- **GIVEN** the preview proposes merging "Delta Logistics N.V." into "Delta Logistiek NV"
- **WHEN** the user has not accepted or rejected that pair
- **THEN** the import cannot be confirmed

### Requirement: Import merges without wiping
On confirmation, the import SHALL insert new rows and update matched rows in one transaction, and SHALL NOT delete any existing data. Rows are matched on source id, then VAT number (companies), email within the company (contacts) or artikelnummer (products). Owners SHALL be assigned by matching `account_manager` to user names. Unmatched names go to the importing directie user and are listed in the report.

#### Scenario: Re-import keeps app data
- **GIVEN** a verkoper added an activity and a reminder on company 5 in the app
- **WHEN** directie imports the companies file again
- **THEN** company 5 is updated from the file, and its activity and reminder still exist

#### Scenario: Failure rolls back
- **WHEN** the database rejects a row during the import
- **THEN** nothing from that import is written, and the user sees the error with the row number

### Requirement: Import report is kept
Every confirmed import SHALL be logged with the user, time, file name, kind, counts (new, updated, merged, skipped) and the skipped rows with their reasons. Directie SHALL be able to view past imports and download the report as CSV.

#### Scenario: View report
- **WHEN** directie opens a past import
- **THEN** its counts and skipped rows are shown, with a "Download rapport" link
