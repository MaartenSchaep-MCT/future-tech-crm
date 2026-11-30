# Tasks

## 1. Database

- [ ] 1.1 Write `0004_offerte_versies.sql`:
  - the `offerte_versies` table and RLS
  - migrate existing lines into v1 `concept` versions
  - switch `offerte_lijnen` to `versie_id`
  - the functions `bewaar_offerte` and `zet_versie_status`
  
  Verify: after migrating, every deal that had lines has exactly one v1 with the same lines, and no line is left without a version.
- [ ] 1.2 Create the private Storage bucket `offertes` with an access policy on the path prefix. Verify: a verkoper cannot read `deal-<id>/…` of a deal they can't see.

## 2. Versioning in the app

- [ ] 2.1 Rewrite `saveOfferte` to call `bewaar_offerte`. Verify with a test or script: save, send, save gives v1 `verstuurd` plus v2 `concept`; saving twice as concept doesn't create v3; an empty quote is refused.
- [ ] 2.2 Show the newest version with its status, the action buttons and the `VersieGeschiedenis` on the deal page. Verify the spec scenarios in the browser: "Accept" sets the deal to `gewonnen`, and sending v2 makes v1 `vervallen`.

## 3. PDF

- [ ] 3.1 Add `@react-pdf/renderer`, the PDF template (Zitwerk branding, Nunito, Belgian amounts) and the route handler, with "CONCEPT" on concept versions. Verify: the downloaded PDF's totals equal the deal page, checked by a text-extraction test.
- [ ] 3.2 `verstuurVersie` stores the PDF, and later downloads stream the stored file. Verify: change a product price after sending, download again, and the price is unchanged.

## 4. Integration check

- [ ] 4.1 Lint, tests and build all pass. The PDF route works under `next start`. Run the whole flow on one deal: concept, send, new version, accept.
