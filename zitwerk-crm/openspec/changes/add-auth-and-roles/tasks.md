# Tasks

## 1. Database

- [ ] 1.1 Write `supabase/migrations/0002_auth_rls.sql`:
  - the `gebruikers` table, plus the helpers `is_directie()` and `huidige_gebruiker_actief()`
  - `eigenaar_id` columns on `bedrijven` and `offertes`
  - RLS enabled on all tables, with policies as in design.md decision 3
  - the anon grants revoked
  
  Verify: the migration runs on a fresh database, and `select relname, relrowsecurity from pg_class` shows RLS on for every app table.
- [ ] 1.2 Map `account_manager` names to users and print a report of unmatched names. Verify: after seeding, no company or deal has a null `eigenaar_id`.
- [ ] 1.3 Add an RLS test script (`npm run test:rls`) that logs in as a verkoper and as directie and checks row counts per table, including that a verkoper cannot update a product. Verify: the script passes.

## 2. Supabase clients

- [ ] 2.1 Add `@supabase/ssr`, create `lib/supabase/server.ts` and `lib/supabase/admin.ts` (server-only), switch every import and delete `lib/supabase.ts`. Verify: `npx tsc --noEmit` passes, and no file imports the old module.
- [ ] 2.2 Switch `scripts/seed.ts` to the admin client and make it create the demo users. Verify: `npm run seed` succeeds with `SUPABASE_SERVICE_ROLE_KEY` set and stops with a clear Dutch message when it isn't.

## 3. Login flow

- [ ] 3.1 Add `proxy.ts` (read the Next 16 proxy docs first) for session refresh and the `/login?next=` redirect. Verify: `/pipeline` without a session redirects to `/login?next=/pipeline`.
- [ ] 3.2 Build the `/login` and `/wachtwoord-vergeten` pages with a server action and the brand styling, and a neutral error message. Verify: a correct login lands on `next`, a wrong password shows the message, and an inactive user is refused.
- [ ] 3.3 Add the user name, role and "Uitloggen" to the header. Verify: logging out returns to `/login`.

## 4. User management

- [ ] 4.1 Build `/beheer/gebruikers` (directie only): list users, invite, change role, deactivate, transfer companies. Verify: a verkoper gets "niet gevonden" on this page. An invite mail arrives. After a transfer, the receiving verkoper sees the companies and the original owner doesn't.

## 5. Integration check

- [ ] 5.1 As verkoper Ines, the pipeline, the dashboard and a direct URL to one of Bart's deals behave as the access-control scenarios describe. As directie, everything is visible. `npm test`, `npm run test:rls`, lint and build all pass. The README lists the env vars and setup steps.
