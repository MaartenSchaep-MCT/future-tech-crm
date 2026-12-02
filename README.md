# Zitwerk CRM (demo)

A small CRM demo for **Zitwerk**, a Belgian office-furniture company that also does custom builds.
It turns four messy CSV exports into a working sales tool with a pipeline, a quote builder and follow-up reminders.
The UI is in Dutch.

> **Demo only.** There is no login and no row-level security, so the database must hold demo data only.

## What it does

- **Cleans the data on import.** Duplicate companies are merged (similar name and same gemeente) and their contacts and deals are re-linked. Missing email addresses are flagged and empty mailing consent becomes `onbekend`. The seed prints a cleanup report.
- **Dashboard.** Open follow-up reminders, split into overdue, due today and due this week.
- **Pipeline.** Deals grouped by status, each with its company, amount and account manager.
- **Deal detail.** Company info and contacts with flags for missing email and consent, a quote builder that uses the product catalog and adds 21% btw, and reminders you can add or mark as done.

## Tech

Next.js 16 (App Router) and Supabase (EU, Frankfurt). Unit tests cover dedupe, btw totals, date logic and formatting.

## Repository layout

| Path | Contents |
| --- | --- |
| [`zitwerk-crm/`](zitwerk-crm/) | The Next.js app. Its [README](zitwerk-crm/README.md) (in Dutch) has the setup steps. |
| [`data/`](data/) | Source CSV exports: companies, contacts, quotes and products. All data is fictional. |
| [`zitwerk-crm/openspec/specs/`](zitwerk-crm/openspec/specs/) | Specs for what the demo does |
| [`zitwerk-crm/openspec/changes/`](zitwerk-crm/openspec/changes/) | Planned extensions (proposal A): auth and roles, quote versions with PDF, automatic follow-ups, Excel import, GDPR tools, Outlook, Exact Online, management dashboard, website leads, mobile |

## Quick start

```bash
cd zitwerk-crm
npm install
# 1. Create .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
# 2. Run supabase/migrations/0001_init.sql in the Supabase SQL Editor
npm run seed   # import ../data/*.csv and print the cleanup report
npm run dev    # http://localhost:3000
npm test
```
