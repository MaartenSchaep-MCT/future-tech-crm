# Proposal

## Why

Zitwerk (a Belgian office-furniture company that also does custom builds) keeps its customer data in four messy CSV exports: duplicate companies, contacts without an email address, and unknown mailing consent. We need a working CRM demo within about 2 hours. It should show the data cleaned up, the sales pipeline, quote building from the product catalog, and follow-up reminders. The UI is in Dutch.

## What Changes

- New Supabase schema (one SQL migration in `supabase/migrations/`, run by hand in the SQL Editor) with these tables: `bedrijven`, `contactpersonen`, `offertes` (= deals), `producten`, `offerte_lijnen`, `herinneringen`. No RLS and no auth.
- New seed command `npm run seed` that imports `../data/*.csv`. It merges duplicate companies (fuzzy name + same gemeente), re-links their contacts and deals, flags missing emails, normalises empty consent to `onbekend`, creates reminders from `laatste_opvolging`, and prints a cleanup report.
- New pipeline page that lists deals grouped by status and can be filtered by status. Each deal shows bedrijf, bedrag and account manager.
- New deal detail page with company info, contacts (including the missing-email and consent flags), a "Maak offerte" quote builder (product lines, subtotal, 21% btw, total incl. btw), and an "add reminder" form.
- Home page becomes a dashboard with open reminders: overdue, due today, and due later this week.

Out of scope: auth, roles, Exact Online sync, sending email, styling polish.

## Capabilities

### New Capabilities
- `data-import`: importing the Zitwerk CSV exports into the database, including the cleanup rules (duplicate-company merge, missing-email flag, unknown consent) and the cleanup report.
- `deal-pipeline`: browsing deals by status and viewing a single deal with its company and contacts.
- `quote-builder`: building a quote for a deal from catalog products, with btw calculation, and saving it as quote lines.
- `follow-up-reminders`: reminders tied to deals. Covers creating them, marking them done, and the dashboard of overdue and upcoming reminders.

### Modified Capabilities
<!-- None: no existing specs. -->

## Impact

- **Code**: new `app/` routes (`/`, `/pipeline`, `/deals/[id]`), a `lib/` folder (Supabase client, dedupe, quote totals, date helpers), `scripts/seed.ts`, and `supabase/migrations/0001_init.sql`. The Next.js starter `app/page.tsx` is replaced.
- **Dependencies**: adds `tsx` and `csv-parse` (dev). `@supabase/supabase-js` is already installed.
- **Systems**: Supabase project (EU, Frankfurt), accessed with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local`. Because the tables are open to the publishable key without RLS, the database must hold demo data only.
