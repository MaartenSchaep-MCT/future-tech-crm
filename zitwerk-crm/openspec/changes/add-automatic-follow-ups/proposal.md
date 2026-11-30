# Proposal

## Why

Must-requirement: "Automatische herinneringen voor offertes en verlenging van onderhoudscontracten: taken en e-mails voor opvolging en verlengingen." Today a reminder exists only when someone creates it by hand, and nobody is emailed. Maintenance contracts aren't tracked at all: the "Onderhoudscontract verlenging" items in the Excel are only deal names. Renewals are missed when nobody remembers the end date.

## What Changes

- **Maintenance contracts:**
  - A new `onderhoudscontracten` record per company, with a description, start and end date, yearly amount, status (`actief`, `opgezegd`, `verlengd`) and optionally the deal it came from.
  - Contracts are shown and edited on the company page.
  - A won deal can be turned into a contract with "Maak onderhoudscontract".
- **Automatic reminders, created by a daily job:**
  - **Quote follow-up:** 7 days after a quote version is sent with no answer yet, a reminder "Opvolgen offerte vN" is created for the deal owner.
  - **Quote expiry:** 3 days before a sent version's validity date, a reminder "Offerte vN vervalt op …" is created.
  - **Contract renewal:** 90 days before a contract ends, a renewal deal "Verlenging: …" is created in stage `lead` for the company owner, with a reminder on it.
  - The job is idempotent: the same rule never creates the same reminder twice, and reminders that no longer apply are closed automatically (for example, when the quote was accepted).
- **Reminders get an owner and an origin:** `eigenaar_id` (default: the deal owner) and `bron` (`manueel` or `automatisch`, plus the rule). The dashboard shows a small "auto" label on automatic reminders.
- **Daily email digest:** every working day at 07:00 Brussels time, each user with due or overdue reminders gets one email listing them, with links to the deals. Users can turn it off in their profile.
- **Rule settings:** directie can change the three day-values (7, 3, 90) on `/beheer/opvolging`.

## Capabilities

### New Capabilities
- `maintenance-contracts`: recording maintenance contracts and their end dates per company.
- `follow-up-automation`: the daily job, its rules, the daily email digest and the rule settings.

### Modified Capabilities
- `follow-up-reminders`: reminders get an owner and an origin, and the dashboard marks automatic reminders. Added as new requirements; the existing ones stay valid.

## Impact

- **Database:** migration `0005_opvolging.sql` adds:
  - the `onderhoudscontracten` and `opvolg_instellingen` tables
  - `herinneringen.eigenaar_id`, `bron`, `regel` and `bron_sleutel` (unique, for idempotency)
  - `gebruikers.dagmail`
- **Code:**
  - the route handler `app/api/cron/opvolging/route.ts`, protected with `CRON_SECRET`
  - `lib/opvolging.ts` with pure rule functions and tests
  - `lib/mail.ts` (mail transport)
  - contract UI on the company page
- **Infrastructure:** a scheduler that calls the cron route daily (`vercel.json` cron when hosted on Vercel), and a mail provider.
- **Depends on:** `add-auth-and-roles` (owners), `add-quote-versions-and-pdf` (sent date and validity of versions), and `add-customer-records-and-timeline` (company page).
