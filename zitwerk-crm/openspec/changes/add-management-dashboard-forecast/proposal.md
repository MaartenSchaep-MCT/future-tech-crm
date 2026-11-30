# Proposal

## Why

Must-requirement: "Pijplijn met fases en overzicht voor de directie." Should-requirement: "Dashboards en forecast: pijplijnwaarde, forecast en opvolging." The pipeline page lists deals per stage with a total. But directie has no overview across salespeople, no sense of what will likely close this quarter, and no view of whether follow-up is happening. Deals have no expected closing date either, so a forecast is impossible today.

## What Changes

- **Expected close date and probability:**
  - Open deals get a `verwachte_beslisdatum`, editable on the deal page.
  - Each stage has a default win probability: lead 10%, bezoek 25%, offerte 50%, onderhandeling 75%, gewonnen 100%, verloren 0%. Directie can change these.
- **New page `/overzicht`.** Directie sees everyone, with a filter per verkoper; a verkoper sees only their own numbers. It shows:
  - **Pipeline value per stage:** count, total excl. btw and weighted total.
  - **Forecast per month** for the next 6 months: the weighted value of open deals by expected close date, plus the won value for the current month. Deals without a date are counted separately as "zonder datum".
  - **Per verkoper** (directie only): open pipeline, weighted pipeline, won and lost in the last 12 months, and win rate.
  - **Follow-up health:** per verkoper, the number of overdue reminders and the number of open deals with no reminder and no activity in 30 days ("stilgevallen deals"), each linking to the list.
  - **Won and lost per month** over the last 12 months.
- **Stage history:** each status change of a deal is recorded with a date, so "won in month X" and the win rate are based on real dates instead of guesses. Imported won and lost deals from before the go-live don't count in the win rate: the export shows 65% won, while Zitwerk itself estimates 28%, so not all lost quotes were recorded. The forecast uses only the stage probabilities, never the historical win rate.
- Navigation: "Overzicht" is added to the header.

## Capabilities

### New Capabilities
- `management-dashboard`: the overview page with pipeline value, forecast, per-verkoper figures and follow-up health.

### Modified Capabilities
- `deal-pipeline`: deals get an expected close date, stage probabilities and a status history. Added as new requirements; the existing pipeline requirements stay.

## Impact

- **Database:** migration `0008_forecast.sql`:
  - `offertes.verwachte_beslisdatum`
  - the `fase_kansen` and `status_historiek` tables, with a trigger on status changes
  - backfill of `status_historiek` from `datum_offerte`, as an estimate for existing deals
  - SQL views for the aggregates, under RLS
- **Code:** `app/overzicht/page.tsx` with server-side aggregates, `lib/forecast.ts` (pure, tested), the date field on the deal page, and a stage-probability setting under `/beheer`.
- **No chart library:** simple bars in HTML/CSS in the brand style.
- **Depends on:** `add-auth-and-roles` (per-verkoper data, directie role). It uses activities from `add-customer-records-and-timeline` for "stilgevallen deals". Without that change, only reminders are used.
