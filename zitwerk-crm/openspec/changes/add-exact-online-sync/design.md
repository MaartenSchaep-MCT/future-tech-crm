# Design

## Context

- After `add-quote-versions-and-pdf`, quote versions have the statuses `aanvaard` and `gewonnen`, set through the database functions `zet_versie_status` and the deal status update.
- After `add-management-dashboard-forecast`, deal status changes are recorded by a trigger (if that change is built first).
- The Exact Online REST API (`https://start.exactonline.nl/api/v1/{division}/…`):
  - OAuth2 with short-lived access tokens (about 10 minutes) and **rotating** refresh tokens. Each refresh returns a new refresh token, and the old one stops working.
  - Rate limits of about 60 calls per minute and a daily cap per company.
  - Endpoints used: `crm/Accounts`, `logistics/Items`, `salesorder/SalesOrders` (with `SalesOrderLines`).

## Goals / Non-Goals

**Goals:**
- Reliable, never-duplicating, one-way creation of customers and orders.
- Failures that are visible instead of silent.

**Non-Goals:**
- Syncing invoices, payments, stock or prices back from Exact.
- Creating items in Exact. Items must already exist there.
- Updating customers in Exact after they've been created.

## Decisions

1. **Outbox queue instead of calling Exact inside the user's request:**
   - A table `exact_wachtrij(id, soort ('klant' or 'order'), record_id, sleutel unique, status, pogingen, fout, volgende_poging)`.
   - Database triggers enqueue work: on a deal status change to `gewonnen`, a `klant` item; on a version status change to `aanvaard`, an `order` item.
   - The unique `sleutel` (`klant:<bedrijf>` or `order:<versie>`) guarantees at-most-once creation.
   - *Alternative:* call Exact directly in the action. Rejected: Exact being slow or down would break winning a deal in the CRM.
2. **Worker `/api/cron/exact`** (every 5 minutes, `CRON_SECRET`):
   - Takes due items, processes a `klant` item before any `order` item of the same company, and backs off at 5, 30 and 120 minutes. After 3 failures, it sets the item to `mislukt`.
   - It respects the rate limit with a simple token bucket.
3. **Token handling:**
   - The single-row `exact_koppeling` table holds `division`, the encrypted refresh token and the access-token expiry.
   - Because refresh tokens rotate, every refresh **updates the row in the same transaction**, guarded by `select … for update`. This stops two workers from using an old token, which would break the connection.
   - Encryption is shared with the Outlook change (`lib/crypto.ts`, AES-GCM).
4. **Customer matching:** `GET crm/Accounts?$filter=VATNumber eq '<btw>'` with the VAT number normalized (Exact stores it with or without dots, so both forms are tried). If there is no VAT number, it falls back to an exact name match, and only links the customer when there's exactly one match. Otherwise it creates a new customer.
5. **Order lines:** look up `logistics/Items?$filter=Code eq '<artikelnummer>'` and cache the item ids. A missing item fails the whole order with a clear message, so no partial orders are created.
6. **UI:**
   - `/beheer/exact` (directie) shows the connection, the queue (open, failed), the log, and buttons to retry or connect.
   - The deal and company pages show small Exact status badges and links.

## Risks / Trade-offs

- [Refresh-token rotation race] → Row lock plus a single worker. If the token still breaks, the connection becomes `verlopen` with a "Opnieuw verbinden" prompt.
- [The VAT format differs between the CRM and Exact] → Normalize both sides, and unit test the matcher.
- [Items missing in Exact] → A clear error per article, and the go-live checklist includes comparing the CRM catalog with the Exact items.

## Open Questions

- Which Exact administration (division) and which order type and warehouse should orders use? These are configuration values on `/beheer/exact` and don't change the design.
