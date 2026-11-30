# Proposal

## Why

Must-requirement: "GDPR: toestemming, inzage en verwijdering — toestemming registreren, export en verwijdering." The CRM stores personal data of contact persons (name, email, phone, function). Today the only GDPR element is a `toestemming_mailing` value (`ja`, `nee` or `onbekend`) that came from the Excel import. It can't be changed in the app, and there's no record of when or how consent was given. Zitwerk can't answer an access request ("welke gegevens hebben jullie over mij?") or an erasure request, both of which the GDPR requires within one month.

## What Changes

- **Consent register:**
  - Change a contact's mailing consent in the app.
  - Every change is logged with the new value, date, source (`mondeling`, `e-mail`, `websiteformulier`, `import` or `andere`), an optional note and the user who made it.
  - The contact page shows the current consent plus its history.
  - The value that came from the import becomes the first history entry, with source `import`.
- **Access request:**
  - Directie can export all personal data the CRM holds about a contact as a readable PDF and a machine-readable JSON file: contact data, consent history, and the activities and reminders that mention the contact.
  - The export itself is logged.
- **Erasure request:**
  - Directie can erase a contact. Name, email, phone and function are removed, and the contact is shown as "Gewiste contactpersoon".
  - Activity texts linked only to that contact are blanked.
  - Company, deals and quote amounts stay, because Zitwerk needs them for bookkeeping. These are business data of the company, not of the person.
  - The erasure is logged, without keeping the erased data.
- **Data in the EU:** the database, file storage, server functions and mail provider run in an EU region, and every processor of personal data is listed with its data processing agreement.
- **Request log at `/beheer/gdpr`:** every access request, erasure and consent change, filterable, so Zitwerk can show what it did and when.
- **Mailing safety:** any feature that sends marketing mail must only use contacts with consent `ja`. A helper enforces this. (No marketing mail exists yet, but the Outlook change uses this helper.)

## Capabilities

### New Capabilities
- `gdpr-compliance`: the consent register and history, data export for access requests, erasure, the request log, and the consent check for mailings.

### Modified Capabilities
<!-- data-import: the existing "Unknown mailing consent" rule stays unchanged; the import's value is recorded as the first consent history entry by gdpr-compliance. -->

## Impact

- **Database:** migration `0007_gdpr.sql`:
  - the `toestemming_historiek` and `gdpr_verzoeken` tables
  - `contactpersonen.gewist_op`
  - the database function `wis_contactpersoon(id)` (directie only, one transaction)
  - backfill of consent history from the current values
- **Code:**
  - the contact detail page (or a section on the company page) with consent editing and history
  - export route handlers (JSON and PDF, reusing the PDF setup from `add-quote-versions-and-pdf`)
  - `/beheer/gdpr`
  - the helper `magMailen(contact)`
- **Depends on:** `add-auth-and-roles` (who did what, directie-only actions) and `add-customer-records-and-timeline` (contact pages, activities).
