# Proposal

## Why

Should-requirement: "Koppeling met Exact Online: klanten en orders naar Exact Online." When a deal is won, someone at Zitwerk retypes the customer and the order lines into Exact Online for invoicing. That's double work, and it causes typing mistakes in names, VAT numbers and prices.

## What Changes

- **One company-wide connection:** directie connects Zitwerk's Exact Online administration once (OAuth) on `/beheer/exact`, choosing the administration (division). The page shows the connection status, the last sync and any errors.
- **Customers to Exact:**
  - When a deal is won, its company is created in Exact as a customer (Account) if it isn't linked yet, with name, VAT number, municipality and the main contact.
  - Existing Exact customers are matched on VAT number first, so no duplicates are created in Exact.
  - The Exact customer code is stored on the company.
- **Orders to Exact:**
  - When a quote version is accepted, a sales order is created in Exact with the version's lines (artikelnummer → Exact item code, quantity, unit price) and the reference "CRM offerte <nr> v<versie>".
  - The Exact order number is stored on the deal and shown with a link.
- **Manual (re)send:** directie can resend a failed customer or order from the deal page or `/beheer/exact`.
- **One-way and safe:** the CRM never deletes or changes existing data in Exact; it only creates. Every sync attempt is logged with its result.

## Capabilities

### New Capabilities
- `exact-online-sync`: the Exact Online connection, pushing customers and sales orders, error handling and the sync log.

### Modified Capabilities
<!-- None: quote-builder's "aanvaard" status (from add-quote-versions-and-pdf) only triggers the sync; its behavior doesn't change. -->

## Impact

- **Exact Online:**
  - an app registration in the Exact App Center (client id, secret, redirect URI)
  - Zitwerk's products must exist in Exact as items with the same code as the CRM's artikelnummer
- **Database:** migration `0010_exact.sql`:
  - the `exact_koppeling` table (single row, encrypted tokens, division), readable by the service role only
  - `bedrijven.exact_account_id` and `exact_code`
  - `offertes.exact_order_id` and `exact_ordernummer`
  - the `exact_sync_log` table
- **Code:**
  - `lib/exact.ts` (OAuth with refresh-token rotation, rate limiting)
  - the queue job `/api/cron/exact` (every 5 min)
  - `/beheer/exact`
  - status on the deal page
- **Environment:** `EXACT_CLIENT_ID`, `EXACT_CLIENT_SECRET`, `TOKEN_ENCRYPTION_KEY` (shared with Outlook).
- **Depends on:** `add-auth-and-roles` and `add-quote-versions-and-pdf` (accepted versions with frozen lines).
