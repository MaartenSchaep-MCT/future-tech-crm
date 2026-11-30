# Spec Delta

## Purpose

Keeps every company and contact person of Zitwerk in one place, editable from the app, and prevents the same company or person from being entered twice.

## ADDED Requirements

### Requirement: Company list and detail
The app SHALL have a company list at `/bedrijven`, searchable by name, municipality and VAT number. Each company SHALL have a detail page with its data, its contact persons, its deals and its timeline.

#### Scenario: Search
- **WHEN** the user types "interplan" in the search field
- **THEN** "Kantoorinrichters Interplan" is listed

### Requirement: Create and edit companies and contacts
The user SHALL be able to create and edit a company and its contact persons. The company name is required, the VAT number must have a valid Belgian format (`BE0` followed by 9 digits, dots allowed) when filled in, and a contact email must be a valid address when filled in. Validation errors SHALL be shown in Dutch next to the field.

#### Scenario: Invalid VAT number
- **WHEN** the user saves a company with VAT number "BE123"
- **THEN** it is not saved and the VAT field shows a Dutch error

### Requirement: Duplicate warning on entry
When a company is created or renamed, the system SHALL look for existing companies with a matching VAT number or a similar name, using the same matching rules as the import. If it finds any, it SHALL show them before saving. The user can open an existing company or explicitly choose "Toch aanmaken". A contact with an email address that already exists within the same company SHALL be refused.

#### Scenario: Similar name
- **GIVEN** "Kantoorinrichters Interplan" exists
- **WHEN** the user creates "Interplan Kantoorinrichters NV"
- **THEN** the existing company is shown as a possible duplicate, and nothing is saved until the user chooses

#### Scenario: Same VAT number
- **WHEN** the user creates a company with the VAT number of an existing company
- **THEN** the existing company is shown as a duplicate

### Requirement: Merge companies
Directie SHALL be able to merge two companies. All contacts, deals, reminders and timeline entries of the removed company SHALL move to the company that is kept, and the removed company SHALL no longer exist.

#### Scenario: Merge
- **WHEN** directie merges "Interplan NV" into "Kantoorinrichters Interplan"
- **THEN** all deals and contacts of "Interplan NV" now belong to "Kantoorinrichters Interplan", and "Interplan NV" is gone
