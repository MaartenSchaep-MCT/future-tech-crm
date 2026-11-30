# Tasks

## 1. Database

- [ ] 1.1 Write `0003_records_timeline.sql`:
  - identity defaults on `bedrijven` and `contactpersonen`, with the sequences restarted after `max(id)`
  - the `activiteiten` table and its RLS
  - the `merge_bedrijven(behoud, verwijder)` function, directie only
  
  Verify: inserting a company without an id works, and a verkoper calling `merge_bedrijven` gets an error.

## 2. Companies and contacts

- [ ] 2.1 Build `/bedrijven` (search on name, municipality and VAT number) and `/bedrijven/[id]` (data, contacts, deals). Verify: the search for "interplan" finds the company, and a verkoper sees only their own companies.
- [ ] 2.2 Add create and edit forms for companies and contacts with the validation rules from the spec, plus unit tests for the VAT and email validators. Verify: `npm test` passes, and "BE123" is refused with a Dutch message.
- [ ] 2.3 Add the duplicate check (design.md decision 2), with tests for a VAT match, a name match and no match. Verify: creating "Interplan Kantoorinrichters NV" shows the existing company, and nothing is saved before the user chooses.
- [ ] 2.4 Move the merge logic to `lib/merge.ts`, use it in the seed, and add a "Samenvoegen" action for directie with a confirmation that shows counts. Verify: after a merge, all children belong to the kept company, and `npm run seed` still gives the same cleanup report.

## 3. Timeline

- [ ] 3.1 Build the `Tijdlijn` component and the `logActiviteit` action, shown on the company page and the deal page. Verify: logging a call on a deal shows it on both pages, newest first, with the author.
- [ ] 3.2 Write system entries from `saveOfferte` and `markHerinneringDone`. Verify: saving a quote shows "Offerte opgeslagen" with the subtotal in the deal's timeline.
- [ ] 3.3 Link the company name on the deal page to `/bedrijven/[id]`, and add "Bedrijven" to the header navigation. Verify in the browser.

## 4. Integration check

- [ ] 4.1 Lint, tests and build all pass. A verkoper cannot see activities of another verkoper's company. Tested in the browser at 1280px and on a phone width.
