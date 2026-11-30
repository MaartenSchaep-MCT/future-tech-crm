# Tasks

## 1. Shared pipeline

- [ ] 1.1 Create `lib/import/` (read, map columns, validate, clean, plan). Add `exceljs`, move `csv-parse` to dependencies, and add `;` delimiter and BOM handling. Verify: unit tests with the four existing CSVs give the same counts and the same 4 merges as the seed spec, plus the warnings 6 `bezoek` deals with a quote date, 2 future follow-up dates and 18 open deals without a follow-up date (import date 30/11/2026), and an `.xlsx` copy of the companies file gives the same plan.
- [ ] 1.2 Refactor `scripts/seed.ts` onto `lib/import/`. Verify: `npm run seed` produces the same cleanup report as before (30/64/45/12, 4 merges, 5 missing emails).

## 2. Database

- [ ] 2.1 Write `0006_import.sql`: `bron_id` columns (unique per table), backfilled from the current ids; the `importen` table; and the transactional function `upsert_import` (directie only, never deletes, empty cells never overwrite). Verify: a test call with a failing row writes nothing.

## 3. Import screen

- [ ] 3.1 Build `/beheer/import`: upload (check the server action body limit in the Next docs), kind selection, column-mapping dropdowns, size and row limits. Verify: the original-headers scenario maps automatically, and a verkoper gets "niet gevonden".
- [ ] 3.2 Build the preview: counts, duplicates within the file and against the CRM, missing emails, `onbekend` consent, invalid rows with reasons, data-quality warnings, accept/reject per merge pair, and a 10-row sample. Verify the "Duplicate against existing data", "Invalid row", "Quote date in an early stage" and "Merge needs a decision" scenarios.
- [ ] 3.3 Add the confirm step with the signed plan, the `upsert_import` call and the result screen. Verify: the "Re-import keeps app data" scenario holds, and a forced failure writes nothing.
- [ ] 3.4 Add the import history and the CSV report download. Verify: a past import shows its counts and skipped rows, and the download opens in Excel.

## 4. Integration check

- [ ] 4.1 Lint, tests and build all pass. Import the four original files through the UI on an empty database: the result matches `npm run seed`.
