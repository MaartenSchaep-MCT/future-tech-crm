# Design

## Context

- `offertes` (the deals) has `status`, `bedrag_excl_btw`, `datum_offerte` and `laatste_opvolging`. It has no close date or status timestamps.
- `app/pipeline/page.tsx` sums amounts per stage in TypeScript after loading all deals.
- After `add-auth-and-roles`, RLS scopes all queries, so a verkoper's aggregates are automatically their own.

## Goals / Non-Goals

**Goals:**
- Correct, explainable numbers. Every figure links to the deals behind it.
- Calculations in pure functions with tests, using the scenario numbers.

**Non-Goals:**
- Charts with interactivity, exports to Excel, revenue from Exact Online (invoiced amounts), and targets or quotas. All of these could come later.
- Historical snapshots of the pipeline ("what did the forecast say last month?").

## Decisions

1. **Status history through a database trigger:**
   - `status_historiek(id, deal_id, van, naar, tijd, gebruiker_id)`, filled by an `after update of status` trigger that uses `auth.uid()`. This captures changes from every path: UI, import, quote acceptance and jobs.
   - Backfill: one entry per existing deal with `naar = status` and `tijd = datum_offerte`, or the import date. These rows get `geschat = true` and are marked as an estimate in the UI. Deals whose won or lost status comes only from a `geschat` row are excluded from the win rate, because the imported history is incomplete (65% won in the export versus 28% according to Zitwerk).
2. **Aggregation in TypeScript, `lib/forecast.ts`:**
   - Load the visible deals plus the probabilities, and compute the stage table, the monthly forecast, the per-verkoper figures and win/loss per month in pure functions.
   - Zitwerk has dozens to hundreds of deals, so this is cheap and easy to test.
   - *Alternative:* SQL views. Kept as an option if volume grows. Views would also respect RLS when declared `security_invoker`.
3. **Months in Europe/Brussels** using `lib/dates.ts`. "Last 12 months" means the current month plus the 11 before it.
4. **Stalled deals:** open deals where `not exists` an open reminder and `max(activiteiten.datum) < today - 30` (or no activities at all). If `add-customer-records-and-timeline` isn't built yet, only reminders are used, and the label says so.
5. **UI:**
   - `/overzicht` has four `card` sections in the brand style, with a yellow page band holding the verkoper filter (directie only).
   - Bars are `div`s with percentage widths in `bg-brand`, plus the value as text, so they're readable without the bar.
   - Amounts use `formatEuro`. The filter is a `?verkoper=` search param.
   - Probabilities are edited on `/beheer/fasen`.

## Risks / Trade-offs

- [The backfilled history makes past win/loss months inaccurate] → Mark figures before the go-live date as "schatting" in the UI.
- [Many deals have no close date at first, so the forecast looks empty] → The "zonder datum" total is shown prominently, with a link to the list so verkopers can fill them in.
