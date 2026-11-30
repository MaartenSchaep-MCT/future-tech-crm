# Spec Delta

## Purpose

Lets Zitwerk handle personal data of contact persons as the GDPR requires: record and prove consent, answer access requests, and erase a person's data on request. Every such action is traceable.

## ADDED Requirements

### Requirement: Change consent with history
A user who can see a contact SHALL be able to change its mailing consent to `ja`, `nee` or `onbekend`, choosing a source (`mondeling`, `e-mail`, `websiteformulier`, `import` or `andere`) and optionally adding a note. Every change SHALL be stored as a history entry with the value, date and time, source, note and user. The contact SHALL show its current consent and the full history, newest first.

#### Scenario: Consent given by phone
- **WHEN** Ines sets An Janssens' consent from `onbekend` to `ja` with source `mondeling` and note "telefonisch bevestigd"
- **THEN** An's consent is `ja`, and the history shows that entry with Ines as the user, above the original `import` entry

### Requirement: Imported consent is the first history entry
For every contact whose consent came from the import, the history SHALL start with one entry holding the imported value, source `import`, and the import date.

#### Scenario: Existing contacts
- **WHEN** the GDPR tools are introduced
- **THEN** every existing contact has exactly one history entry with source `import`

### Requirement: Export personal data
Directie SHALL be able to export all personal data the CRM holds about one contact, as a readable PDF and as a JSON file. The export SHALL include the contact fields, the company name, the full consent history, and the activities and reminders linked to the contact. Each export SHALL be logged as an access request.

#### Scenario: Access request
- **WHEN** directie exports the data of Amina Mertens
- **THEN** a PDF and a JSON file are produced with her contact data, consent history and linked activities
- **AND** the GDPR log shows an access request for Amina Mertens by that user at that time

### Requirement: Erase a contact
Directie SHALL be able to erase a contact after confirming. Erasing SHALL:
- remove first name, last name, email, phone and function
- blank the text of activities linked only to that contact
- mark the contact as erased, so it is shown as "Gewiste contactpersoon"

Company records, deals, quote versions and amounts SHALL stay unchanged. The erasure SHALL be logged without the erased values and SHALL be irreversible.

#### Scenario: Erasure
- **WHEN** directie erases Amina Mertens
- **THEN** the company page shows "Gewiste contactpersoon" without any of her details, the company's deals and quotes are unchanged, and the GDPR log shows the erasure

#### Scenario: Verkoper
- **WHEN** a verkoper tries to export or erase a contact
- **THEN** the action is refused

### Requirement: GDPR log
Directie SHALL be able to view a log of all access requests, erasures and consent changes, with date, type, contact (or "Gewiste contactpersoon") and user, filterable by type and period.

#### Scenario: Show what was done
- **WHEN** directie filters the log on "verwijdering" for 2026
- **THEN** every erasure in 2026 is listed with its date and user

### Requirement: Marketing mail requires consent
Any feature that sends marketing or newsletter email SHALL send only to contacts whose current consent is `ja`. Contacts with `nee`, `onbekend`, or that are erased, SHALL be excluded.

#### Scenario: Unknown consent excluded
- **WHEN** a mailing is prepared for a company with three contacts with consent `ja`, `nee` and `onbekend`
- **THEN** only the contact with `ja` is included

### Requirement: Personal data stays in the EU
The database, file storage, server functions and mail provider of the CRM SHALL run in an EU region. Every processor of personal data SHALL be documented with its region and data processing agreement.

#### Scenario: Check the processors
- **WHEN** the power user opens the processors list in the README
- **THEN** it lists Supabase, Vercel and Resend, each with an EU region and a link to its data processing agreement
