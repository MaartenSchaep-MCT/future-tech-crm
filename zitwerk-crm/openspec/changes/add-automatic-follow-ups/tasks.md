# Tasks

## 1. Database

- [ ] 1.1 Write `0005_opvolging.sql`:
  - the `onderhoudscontracten`, `opvolg_instellingen` and `job_runs` tables, with RLS
  - `herinneringen.eigenaar_id`, `bron`, `regel` and `bron_sleutel` (unique)
  - `offertes.bron_sleutel` and `contract_id`
  - `gebruikers.dagmail`
  - backfill `herinneringen.eigenaar_id` from the deal owner
  
  Verify: the migration runs, and every existing reminder has an owner and `bron = 'manueel'`.

## 2. Contracts

- [ ] 2.1 Add the contract list and form on the company page, plus "Maak onderhoudscontract" on won deals, with date validation. Verify the maintenance-contracts scenarios in the browser.
- [ ] 2.2 Add the renewal hook: when a renewal deal becomes `gewonnen`, set the contract to `verlengd` and propose the next contract period. Verify: after winning the renewal deal, the old contract shows `verlengd` and a prefilled form for the next year opens.

## 3. Rules and job

- [ ] 3.1 Write `lib/opvolging.ts` with pure rule functions and unit tests for every follow-up-automation scenario, including the date boundaries. Verify: `npm test` passes.
- [ ] 3.2 Add the `/api/cron/opvolging` route: secret check, admin client, inserts with `on conflict do nothing`, clean-up, a `job_runs` row. Verify: calling it twice creates no duplicates, calling it without the secret returns 401, and an accepted version's reminder gets closed.
- [ ] 3.3 Add the schedule (`vercel.json`) with the Brussels-hour check. Verify with a unit test of the hour check for winter and summer time.

## 4. Mail and settings

- [ ] 4.1 Build `lib/mail.ts` (Resend plus a console transport) and the digest template, with the digest step in the job (working days only, only users with due reminders and `dagmail` on). Verify: with the console transport, a run prints one mail for a user with due reminders and none for a user without.
- [ ] 4.2 Build `/beheer/opvolging` (directie): the three day-values with 1–365 validation, plus the last job run. Add the digest toggle in the user profile. Verify: changing the follow-up delay to 5 days affects the next run.
- [ ] 4.3 Show the "auto" label on the dashboard, and filter the dashboard per owner (directie sees all). Verify in the browser as a verkoper and as directie.

## 5. Integration check

- [ ] 5.1 Lint, tests and build all pass. Run the end-to-end flow on a test database: send a quote, move the date forward by 7 days, run the job, and the reminder appears on the dashboard and in the digest.
