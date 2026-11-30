# Tasks

## 1. Database

- [ ] 1.1 Write `0008_forecast.sql`:
  - `offertes.verwachte_beslisdatum`
  - the `fase_kansen` table with the defaults (open stages editable by directie)
  - `status_historiek` with the update trigger and a `geschat` flag
  - the backfill (rows marked `geschat = true`)
  
  Verify: changing a deal's status in SQL adds a history row with the user, and each existing deal has one backfilled row.

## 2. Deal changes

- [ ] 2.1 Make the expected close date editable on the deal page, show it in the pipeline with an "over datum" mark, and show the status history on the deal page. Verify the deal-pipeline scenarios in the browser.
- [ ] 2.2 Add the stage-probability settings on `/beheer/fasen` (directie, 0–100 validation). Verify: setting `bezoek` to 30% changes its weighted value on `/overzicht`.

## 3. Calculations

- [ ] 3.1 Write `lib/forecast.ts` (stage table, monthly forecast including "zonder datum" and "over datum", per-verkoper figures with win rate (excluding won/lost deals known only from the backfill), won/lost per month, stalled deals) with unit tests for every management-dashboard scenario. Verify: `npm test` passes.

## 4. Overview page

- [ ] 4.1 Build `/overzicht` (yellow band, verkoper filter for directie, four sections with CSS bars, every number linking to its deal list) and add "Overzicht" to the header. Verify: as directie the filter changes all figures; as a verkoper only their own figures show, with no per-verkoper table; checked at 1280px and phone width.

## 5. Integration check

- [ ] 5.1 Lint, tests and build all pass. Spot-check one stage total and one forecast month by hand against the deal list.
