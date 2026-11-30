# Tasks

## 1. Setup & schema

- [x] 1.1 Read the Next 16 docs listed in design.md Context (fetching-data, mutating-data, caching, forms) and verify that `params`/`searchParams` are Promises and that Suspense is required under `cacheComponents`
- [x] 1.2 Add dev deps `tsx` and `csv-parse` and scripts `seed` (`tsx --env-file=.env.local scripts/seed.ts`) and `test` (`tsx --test lib/**/*.test.ts`); verify that `npm install` succeeds and `npx tsx --version` runs
- [x] 1.3 Write `supabase/migrations/0001_init.sql`: drop-if-exists and create the 6 tables (checks, generated `email_ontbreekt`, cascades, identity PKs), disable RLS, grants to `anon`/`authenticated` including sequences; verify that the user ran it in the SQL Editor and that all 6 tables appear in the Table Editor
- [x] 1.4 Add `lib/supabase.ts` (client from the env vars) and `lib/format.ts` (`formatEuro`, `formatDatum`); verify with a test that `formatEuro(9028)` gives `€ 9.028,00` (nl-BE)

## 2. Data import (seed)

- [x] 2.1 Implement `lib/dedupe.ts` (`normalizeName`, Levenshtein token matching, `findDuplicates`, merge of empty fields); verify with `lib/dedupe.test.ts`, which reads `../data/zitwerk-bedrijven.csv` and asserts exactly `{31→1, 32→5, 33→8, 34→22}`
- [x] 2.2 Implement `scripts/seed.ts`: parse 4 CSVs, reset tables child→parent, insert products and deduped companies; verify that `npm run seed` gives 12 producten and 30 bedrijven in Supabase
- [x] 2.3 Extend seed: re-link `bedrijf_id` of contacts and deals through the duplicate map, store empty email as null, store empty consent as `onbekend`, insert contacts and deals; verify 64 contacts and 45 deals, that contacts 57/58 have `bedrijf_id` 1, and that contact 2 has `onbekend`
- [x] 2.4 Extend seed: create herinneringen from `laatste_opvolging` (done when gewonnen/verloren); verify that deal 1 has an open reminder dated 2026-06-18 and deal 2 has none
- [x] 2.5 Print the cleanup report (merges with re-link counts, missing-email contacts, `onbekend` count, row counts) and exit non-zero on any Supabase error; verify that two consecutive `npm run seed` runs both print 4 merges and 5 missing emails, with identical row counts

## 3. Pipeline & deal detail

- [x] 3.1 Add a minimal Dutch layout shell in `app/layout.tsx` (nav: Dashboard, Pipeline; `lang="nl"`) and replace the starter `app/page.tsx` with a placeholder; verify that `npm run dev` renders the nav
- [x] 3.2 Build `app/pipeline/page.tsx`: fetch deals with company name, group in pipeline order with count and total per group, link each deal to `/deals/<id>`, data inside `<Suspense>`; verify that six groups with all 45 deals are shown
- [x] 3.3 Add the status filter chips (`?status=`, "Alle"); verify that `/pipeline?status=onderhandeling` shows only 3 deals and "Alle" restores all groups
- [x] 3.4 Build `app/deals/[id]/page.tsx`: deal info, company info, contacts with consent and an "e-mail ontbreekt" badge, `notFound()` for unknown ids; verify that a deal of company 1 lists contacts 57/58, a deal of company 7 shows the missing-email badge, and `/deals/9999` returns 404
- [x] 3.5 Run `npm run build`; verify that it succeeds without Cache Components or Suspense errors

## 4. Quote builder

- [x] 4.1 Implement `lib/totals.ts` (`calcTotals` in cents, 21% btw on the subtotal); verify with `lib/totals.test.ts` that 12×589 + 2×980 gives 9028.00 / 1895.88 / 10923.88
- [x] 4.2 Build the `QuoteBuilder` client component behind a "Maak offerte" button: product picker, quantity ≥ 1, add/remove/change lines, live totals; verify in the browser that the spec example shows the correct totals and quantity 0 is rejected
- [x] 4.3 Implement the `saveOfferte` server action (server-side price lookup, replace lines, deal → `offerte` with bedrag = subtotal, reject empty quote with a Dutch message, revalidate paths); verify that saving on a `bezoek` deal moves it to the Offerte group in `/pipeline` with the new amount, and that saving again replaces the lines
- [x] 4.4 Show saved quote lines and totals on the deal detail page, and pre-fill the builder with them; verify by reloading after saving

## 5. Reminders & dashboard

- [x] 5.1 Implement `lib/dates.ts` (`todayBrussels`, `endOfWeek`, `bucket`); verify with `lib/dates.test.ts` using the spec examples (today 2026-11-30: 06-18 achterstallig, 11-30 vandaag, 12-03 and 12-06 deze week, 12-08 null)
- [x] 5.2 Show the deal's reminders on the deal detail page and add the "Herinnering toevoegen" form with the `addHerinnering` action (date and note required); verify that adding 2026-12-03 "Bellen over levertermijn" shows it as open, and that an empty submit creates nothing
- [x] 5.3 Build the dashboard in `app/page.tsx`: open reminders up to Sunday, bucketed into Achterstallig / Vandaag / Deze week, with company, deal and link, plus empty states; verify that the reminder added in 5.2 is listed under Deze week and that seeded past reminders of open deals appear under Achterstallig
- [x] 5.4 Add the `markHerinneringDone` action with "Afgerond" buttons on the dashboard and deal detail; verify that the reminder disappears from the dashboard and shows as done on the deal

## 6. Demo check

- [x] 6.1 End-to-end run: re-run the migration and `npm run seed`, then `npm test` and `npm run build`, then walk through the demo (dashboard → overdue reminder → deal → Maak offerte → save → pipeline shows `offerte` → mark reminder done); verify that every step works without errors
- [x] 6.2 Add a short "Demo opstarten" section to `README.md` (migration, seed, dev, test); verify that the commands run as written
