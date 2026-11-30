# Proposal

## Why

Must-requirement: "Rollen en rechten (verkoper ziet eigen klanten, directie alles), afgedwongen in de databank." Today the demo has no login at all. Row level security is explicitly **disabled** in `supabase/migrations/0001_init.sql`, and the public (anon) key can read and change every table. The CRM can't hold real customer data until that's fixed. Almost every other planned change needs to know who the user is and what role they have, so this change comes first.

## What Changes

- **Login** with email and password through Supabase Auth, plus a "wachtwoord vergeten" flow. Every page except `/login` requires a session.
- **Users and roles:** a `gebruikers` table linked to `auth.users`, with a role of `verkoper` or `directie`, a name and an active flag. Users are invited by directie. There is no public sign-up. Zitwerk has no IT department: its power user gets the `directie` role and manages users and settings.
- **Ownership:** `bedrijven.account_manager` (free text today) becomes `eigenaar_id`, which points to a user. A migration maps the existing names to users. Deals get their own `eigenaar_id`, which defaults to the company owner.
- **Row level security on every table:**
  - A verkoper sees and changes only the companies they own, plus those companies' contacts, deals, quote lines and reminders.
  - Directie sees and changes everything.
  - The product catalog is readable by everyone and editable only by directie.
- **Server-side Supabase client with the user's session:** replaces the shared anon client, so the RLS rules apply to every query.
- **Header:** shows the logged-in user's name and role, with a "Uitloggen" button.
- **BREAKING:** the anon key loses all table access. `npm run seed` must run with the service role key (server only, never shipped to the browser).

## Capabilities

### New Capabilities
- `access-control`: login and logout, user management by directie, the verkoper and directie roles, ownership of companies and deals, and how visibility is enforced in the database.

### Modified Capabilities
<!-- None: existing screens keep their behavior; a verkoper sees a filtered subset, which access-control specifies. -->

## Impact

- **Database:** new migration `0002_auth_rls.sql` adds the `gebruikers` table, `eigenaar_id` columns, policies and a helper function `is_directie()`. It drops the open grants to `anon`.
- **Code:**
  - `lib/supabase.ts` is split into a server client (cookies via `@supabase/ssr`) and an admin client (service role, used only for the seed and jobs).
  - New `proxy.ts` handles session refresh and redirects to `/login`.
  - New routes: `/login`, `/wachtwoord-vergeten`, `/beheer/gebruikers`.
- **Dependencies:** `@supabase/ssr`.
- **Environment:** `SUPABASE_SERVICE_ROLE_KEY` (server only).
- **Order:** first change. `add-customer-records-and-timeline`, `add-gdpr-tools`, `add-management-dashboard-forecast`, `add-automatic-follow-ups`, `add-in-app-excel-import`, `add-outlook-integration`, `add-exact-online-sync` and `add-website-lead-intake` all depend on it.
