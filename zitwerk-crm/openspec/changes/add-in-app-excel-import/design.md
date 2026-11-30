# Design

## Context

- `scripts/seed.ts` reads four CSVs with `lib/csv.ts` (`csv-parse`), merges duplicate companies with `lib/dedupe.ts`, wipes all tables and inserts everything with the original ids. It prints a cleanup report.
- After `add-customer-records-and-timeline`, ids are identity columns, and a shared duplicate check exists (name plus municipality, and VAT).
- Server actions in Next 16 have a body size limit. Check `serverActions.bodySizeLimit` in the docs under `node_modules/next/dist/docs/` before allowing a 5 MB upload.

## Goals / Non-Goals

**Goals:**
- One cleanup pipeline for the seed and the app, so the two can't drift apart.
- Safe re-imports: upsert, never wipe, all or nothing.

**Non-Goals:**
- Importing reminders, activities or quote lines.
- Scheduled or automatic imports, and importing from Exact Online (see `add-exact-online-sync`).
- Undoing an import afterwards. The preview plus the transaction is the safety net.

## Decisions

1. **`lib/import/` pipeline:** `lees(file)` → `koppelKolommen(headers, soort)` → `valideer(rijen)` → `schoon(rijen, bestaande)` → `Plan` (new, update, merge, skip, warnings). These are pure functions except `lees`, and they're unit tested with the existing CSVs as fixtures. `scripts/seed.ts` is refactored to call the same functions and then do its wipe and insert.
2. **Parsing:**
   - `exceljs` reads xlsx: the first sheet, the first row as headers, dates converted to ISO.
   - `csv-parse` handles csv, with the delimiter auto-detected between `,` and `;` (Belgian Excel exports often use `;`) and a BOM stripped.
   - *Alternative:* SheetJS. Not used, because recent versions aren't published on npm.
3. **Header mapping:** a table of synonyms per field, for example `naam ← naam, bedrijfsnaam, firma` and `btw_nummer ← btw, btw-nummer, ondernemingsnummer`. Matching is case-, space- and accent-insensitive. The UI shows dropdowns per column.
4. **Two-step flow without storing the file:**
   - The upload action parses the file and returns the `Plan` plus a signed token (an HMAC of the plan's content hash).
   - The client keeps the plan, and confirming sends the plan back with its token.
   - The server checks the token and runs the Postgres function `upsert_import(soort, plan jsonb, gebruiker)` in one transaction.
   - Source ids are stored in `bron_id` (unique per table), so re-imports find the same rows even though app ids are identities now.
5. **Logging:** `importen(id, gebruiker_id, tijd, bestandsnaam, soort, aantallen jsonb, overgeslagen jsonb)`. The CSV download is a route handler.

## Risks / Trade-offs

- [A large file times out the server action] → Limits of 5 MB and 10k rows, which is far above Zitwerk's ~30 companies and ~64 contacts. Parsing is streamed per row.
- [A wrong column mapping overwrites good data] → The preview shows a sample of 10 mapped rows. Updates only overwrite fields that are non-empty in the file (an empty cell never erases data).
- [The seed and the app diverge] → Both use `lib/import/`. The seed's existing spec scenarios (30 companies, 4 merges) become tests of the pipeline.
