# Tasks

## 1. Database

- [ ] 1.1 Write `0007_gdpr.sql`:
  - the `toestemming_historiek` and `gdpr_verzoeken` tables
  - `contactpersonen.gewist_op`
  - the functions `zet_toestemming` and `wis_contactpersoon` (directie check)
  - the `import` history backfill, with RLS
  
  Verify: every existing contact has exactly one history entry, and a verkoper calling `wis_contactpersoon` gets an error.

## 2. Consent

- [ ] 2.1 Add the consent block on the contact: badge, change form (value, source, note) and history, newest first. Verify the "Consent given by phone" scenario in the browser.
- [ ] 2.2 Add `lib/gdpr.ts` with `magMailen()` and unit tests for `ja`, `nee`, `onbekend`, erased and no email. Verify: `npm test` passes.

## 3. Access and erasure

- [ ] 3.1 Add the JSON and PDF export route (directie only) with logging. Verify: the export of a contact contains the consent history and linked activities, and the log shows an access request.
- [ ] 3.2 Add the erase action with a name-typing confirmation and a warning about name mentions in other activities. Verify the "Erasure" scenario: personal fields are gone, deals and quotes are unchanged, and the erasure is logged without the old values.

## 4. Log

- [ ] 4.1 Build `/beheer/gdpr` with filters on type and period. Verify: filtering on "verwijdering" shows the erasure from 3.2, and a verkoper gets "niet gevonden".

## 5. Integration check

- [ ] 5.1 Lint, tests and build all pass. A short note in the README covers how Zitwerk handles access and erasure requests with these tools.
- [ ] 5.2 Set and document the EU hosting: Supabase in `eu-central-1`, Vercel functions in `fra1`, Resend in the EU region. List the processors with their data processing agreements in the README. Verify: the Supabase and Vercel settings show the EU region, and the "Check the processors" scenario holds.
