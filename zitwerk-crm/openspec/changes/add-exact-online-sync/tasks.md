# Tasks

## 1. Setup

- [ ] 1.1 Register the app in the Exact App Center against a test administration, and document the steps in the README. Verify: an OAuth test returns tokens for the test division.
- [ ] 1.2 Write `0010_exact.sql`:
  - the `exact_koppeling` table (service role only), `exact_wachtrij` and `exact_sync_log`
  - Exact columns on `bedrijven` and `offertes`
  - the enqueue triggers on deal `gewonnen` and version `aanvaard`
  
  Verify: winning a deal adds one `klant` queue item, and doing it twice still gives one.

## 2. Connection

- [ ] 2.1 Build `lib/crypto.ts` (shared AES-GCM, with tests), `lib/exact.ts` (OAuth, refresh rotation under a row lock, rate limiting), and the connect flow on `/beheer/exact` with division selection. Verify: the connect scenario works, and two simultaneous refreshes don't break the connection (simulated in a test).

## 3. Worker

- [ ] 3.1 Build the `/api/cron/exact` worker: customer matching (VAT, then a unique name, else create) and a stored Exact code. Verify against the test administration: the "New customer" and "Existing customer in Exact" scenarios.
- [ ] 3.2 Add order creation with the item lookup and cache, the reference text and the stored order number, all-or-nothing on unknown items. Verify the "Accepted version" and "Unknown item" scenarios.
- [ ] 3.3 Add retry with backoff, `mislukt` after 3 attempts, logging, and the manual retry from `/beheer/exact`. Verify the "Exact unavailable" scenario with a mocked failing endpoint.

## 4. UI

- [ ] 4.1 Show the Exact status badges and links on the company and deal pages, and the queue and log on `/beheer/exact`. Verify: a verkoper sees the status badge but cannot open `/beheer/exact`.

## 5. Integration check

- [ ] 5.1 Lint, tests and build all pass. Run end to end in the test administration: win a deal, accept a version, then check the customer and the order in Exact. The README has a go-live checklist (items match the catalog, division, order type).
