# Proposal

## Why

Must-requirement: "Import van de bestaande Excel-gegevens: opkuisen en importeren vanuit CSV/Excel." The current import is a developer script (`npm run seed`). It reads only four fixed CSV files from a `data` folder, and it **wipes the whole database** before importing. That's fine for a demo, but Zitwerk can't use it: they work in Excel, they can't run scripts, and a second import would erase everything entered in the app since.

## What Changes

- **Import screen at `/beheer/import`** (directie only):
  - Upload an `.xlsx` or `.csv` file and pick what it contains: companies, contacts, deals or products.
  - Columns are matched automatically by header name (the same headers as the current CSVs, plus common Dutch variants), and can be adjusted by hand.
- **Preview before anything is written.** The same cleanup rules as the seed are applied, and the preview shows:
  - new rows, and rows that update an existing record (matched on source id, VAT number or artikelnummer)
  - duplicates within the file and duplicates against companies already in the CRM
  - contacts with a missing email, and empty consent that will be stored as `onbekend`
  - invalid rows (missing name, unknown status, bad VAT format, a company that can't be found), with the row number and reason
  - data-quality warnings that don't block the import but must be reviewed: deals in `lead` or `bezoek` that already have a quote date, follow-up dates in the future, open deals without a follow-up date, and doubtful amounts
- **Confirm:**
  - Rows are inserted or updated in one transaction, and **nothing is wiped**. Invalid rows are skipped.
  - Every proposed merge of duplicate companies is shown as a pair and must be accepted or rejected first, so directie can check it with the account manager. Contacts move to the company that is kept.
  - Owners are matched from the `account_manager` column to users.
- **Import report:** kept as a record (who, when, file, counts, skipped rows) and downloadable as CSV.
- The developer `npm run seed` stays for setting up demo databases. It now shares the same cleanup code.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `data-import`: adds the in-app import (Excel and CSV, preview, merge without wiping, report). The existing seed requirements keep applying to `npm run seed`.

## Impact

- **Database:** migration `0006_import.sql` adds the `importen` table (log), plus `bron_id` columns on `bedrijven`, `contactpersonen` and `offertes` to remember the source id.
- **Code:**
  - `lib/import/` with parsing (`exceljs` for xlsx, `csv-parse` for csv), column mapping, validation and cleanup, shared with `scripts/seed.ts`
  - upload and preview server actions
  - an `upsert_import` database function
- **Dependencies:** `exceljs` (runtime). `csv-parse` moves from devDependencies to dependencies.
- **Depends on:** `add-auth-and-roles` (directie only, owner mapping) and `add-customer-records-and-timeline` (identity ids, shared duplicate check).
