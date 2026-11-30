# Design

## Context

- `herinneringen` has `deal_id`, `datum`, `notitie` and `done`. It has no owner or origin. The dashboard (`app/page.tsx`) buckets open reminders with `lib/dates.ts`, using the Europe/Brussels time zone.
- After `add-quote-versions-and-pdf`, `offerte_versies` has `status`, `verstuurd_op` and `geldig_tot`.
- No scheduler or mail sending exists in the project yet.

## Goals / Non-Goals

**Goals:**
- Rules as pure, tested functions. The job only gathers data and writes the results.
- Safe to run any number of times.

**Non-Goals:**
- A general rule builder. There are three fixed rules with configurable days.
- Push notifications or SMS.
- Sending quotes to customers by email (see `add-outlook-integration`).

## Decisions

1. **Idempotency with `bron_sleutel`:**
   - Every automatic reminder gets a unique key such as `opvolging:versie:<id>`, `verval:versie:<id>` or `verlenging:contract:<id>:<einddatum>`.
   - Inserts use `on conflict (bron_sleutel) do nothing`.
   - Renewal deals get `offertes.bron_sleutel` the same way.
   - Clean-up closes open reminders whose key refers to a version that is no longer `verstuurd`, or a contract that is not `actief`.
2. **Rules in `lib/opvolging.ts`:** pure functions `teMakenHerinneringen(vandaag, versies, contracten, instellingen)` and `teSluitenHerinneringen(...)` that return plain objects. Unit tests cover the spec scenarios, including the date boundaries (computed in Europe/Brussels with `lib/dates.ts`).
3. **Job entry point:**
   - `GET /api/cron/opvolging` checks `Authorization: Bearer $CRON_SECRET`, uses the admin Supabase client (this is a system job, so RLS is bypassed on purpose), runs the rules, then the digest on working days.
   - Scheduled through `vercel.json` (`"0 5 * * *"` UTC is 06:00 or 07:00 Brussels depending on DST). To always hit 07:00, the route runs at 05:00 and 06:00 UTC and only acts when the Brussels hour is 7.
   - *Alternative:* `pg_cron` plus an Edge Function in Supabase. Equally valid if Zitwerk doesn't host on Vercel. The route stays the single implementation either way.
4. **Mail with `lib/mail.ts`:**
   - A small interface `stuurMail({aan, onderwerp, html})` with a Resend implementation (`RESEND_API_KEY`) and a console implementation for development.
   - `add-outlook-integration` can later add a Microsoft Graph transport, so mail comes from the user's own mailbox.
   - The digest HTML is a server-rendered template in Zitwerk style.
5. **Contracts:** an `onderhoudscontracten` table with RLS through the company owner. The "verlengd" flow runs as a hook in the status change to `gewonnen` for deals that have a `contract_id`.
6. **Settings:** `opvolg_instellingen` is a single row (`opvolging_dagen`, `verval_dagen`, `verlenging_dagen`) with check constraints 1–365, editable by directie only.

## Risks / Trade-offs

- [The job fails silently] → The route returns counts as JSON and logs them, and writes a row to `job_runs` (date, counts, error). The directie settings page shows the last run.
- [Mail deliverability] → Resend with a verified Zitwerk domain (SPF and DKIM), set up by us together with Zitwerk's power user (Zitwerk has no IT department).
- [Daylight saving time] → Handled by the double schedule plus the Brussels-hour check (decision 3).

## Open Questions

- Hosting (Vercel or something else) and the sending domain for email. These change only the scheduler and mail configuration, not the design.
- Are 7, 3 and 90 days the right defaults? They can be changed later on the settings page.
