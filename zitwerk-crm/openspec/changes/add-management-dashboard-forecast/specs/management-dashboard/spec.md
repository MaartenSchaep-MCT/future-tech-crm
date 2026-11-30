# Spec Delta

## Purpose

Gives Zitwerk's management (and each verkoper for their own deals) one overview of the pipeline value, the expected revenue in the coming months, and whether deals are being followed up.

## ADDED Requirements

### Requirement: Overview page scope
The app SHALL have an overview page at `/overzicht`. Directie SHALL see the figures for all deals, with a filter to show one verkoper. A verkoper SHALL see the same page with figures computed only from deals they can see, and without the per-verkoper comparison.

#### Scenario: Directie filter
- **WHEN** directie selects "Ines Willems" in the filter
- **THEN** every figure on the page is computed from Ines' deals only

#### Scenario: Verkoper
- **WHEN** a verkoper opens `/overzicht`
- **THEN** the figures cover only their own deals, and the per-verkoper table is not shown

### Requirement: Pipeline value per stage
The overview SHALL show, for each stage, the number of deals, the total amount excl. btw, and the weighted amount (amount × the stage's win probability). It SHALL also show the totals over all open stages (lead to onderhandeling).

#### Scenario: Weighted value
- **GIVEN** the stage `offerte` has probability 50% and contains deals of € 40.000 and € 20.000
- **WHEN** the overview is shown
- **THEN** the `offerte` row shows 2 deals, € 60.000,00 total and € 30.000,00 weighted

### Requirement: Monthly forecast
The overview SHALL show, for the current month and the next 5 months, the weighted amount of open deals by their expected close date. The current month SHALL also show the amount already won in it. Open deals without an expected close date SHALL be shown as a separate "zonder datum" total. Deals whose expected close date is in the past SHALL be counted in the current month and flagged as "over datum".

#### Scenario: Deal next month
- **GIVEN** an `onderhandeling` deal (75%) of € 10.000 with expected close date 15/01/2027, and today is 30/11/2026
- **WHEN** the forecast is shown
- **THEN** January 2027 includes € 7.500,00 from that deal

#### Scenario: Overdue close date
- **GIVEN** an open deal with expected close date 01/10/2026
- **WHEN** the forecast is shown on 30/11/2026
- **THEN** the deal counts in November 2026 and appears in the "over datum" list

### Requirement: Per-verkoper figures
For directie, the overview SHALL show per verkoper: the open pipeline amount, the weighted pipeline amount, the amounts won and lost in the last 12 months, and the win rate (won ÷ (won + lost) by count over the last 12 months, shown as "—" when there are none). Won and lost deals whose status comes only from the import backfill SHALL be excluded from the win rate. The forecast and the weighted amounts SHALL use only the stage probabilities and SHALL NOT be derived from the historical win rate.

#### Scenario: Win rate
- **GIVEN** Bart won 3 and lost 1 deal in the last 12 months
- **WHEN** directie views the per-verkoper table
- **THEN** Bart's win rate is 75%

#### Scenario: Imported history excluded
- **GIVEN** Bart has 5 won and 2 lost deals from the import, and won 1 and lost 1 deal after the go-live
- **WHEN** directie views the per-verkoper table
- **THEN** Bart's win rate is 50%

### Requirement: Follow-up health
The overview SHALL show, per verkoper (or for the current verkoper only), the number of overdue open reminders and the number of open deals with neither an open reminder nor any activity in the last 30 days. Each number SHALL link to the list of those deals.

#### Scenario: Stalled deal
- **GIVEN** an open deal with no open reminder and its last activity 45 days ago
- **WHEN** the overview is shown
- **THEN** it is counted under "stilgevallen deals", and clicking the number lists it

### Requirement: Won and lost per month
The overview SHALL show, for each of the last 12 months, the amount won and the amount lost, based on the date the deal reached `gewonnen` or `verloren`.

#### Scenario: Month of winning
- **WHEN** a deal is set to `gewonnen` on 30/11/2026
- **THEN** its amount counts as won in November 2026
