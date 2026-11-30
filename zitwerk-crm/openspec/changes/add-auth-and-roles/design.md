# Design

## Context

- `lib/supabase.ts` creates one shared client with the publishable key and `persistSession: false`, and runs only on the server. Pages call it directly.
- `0001_init.sql` disables RLS and grants all rights to `anon`.
- `bedrijven.account_manager` and `offertes.account_manager` are free-text names from the Excel export, for example "Ines Willems".
- Next.js 16 calls request middleware **`proxy.ts`**. Read `node_modules/next/dist/docs/` (file conventions, proxy) before implementing.

## Goals / Non-Goals

**Goals:**
- RLS as the single source of truth for visibility. The UI must not filter on its own and risk showing more than the database allows.
- A minimal user-management screen for directie.

**Non-Goals:**
- SSO with Microsoft accounts. A later option, possibly together with `add-outlook-integration`.
- Fine-grained permissions beyond two roles, team hierarchies, and a general audit log. `add-gdpr-tools` only adds an audit log for consent.

## Decisions

1. **Supabase Auth with email and password, plus invite links.** Directie invites users with `auth.admin.inviteUserByEmail` in a server action that runs with the service role. *Alternative:* magic links only. Rejected, because sales staff on the road want a stable login.
2. **`gebruikers` table:**
   - Columns: `id uuid` (primary key, references `auth.users`), `naam`, `rol` (`verkoper` or `directie`), `actief`.
   - Helpers `is_directie()` and `huidige_gebruiker_actief()` are SQL functions with `security definer` and a fixed `search_path`. This avoids recursive RLS on `gebruikers`.
3. **Ownership:**
   - `bedrijven.eigenaar_id uuid references gebruikers`, and the same column on `offertes`, defaulting to the company owner.
   - Child tables (`contactpersonen`, `offerte_lijnen`, `herinneringen`) get policies with `exists (select 1 from bedrijven b where b.id = … and (b.eigenaar_id = auth.uid() or is_directie()))`.
   - Every policy also requires `huidige_gebruiker_actief()`.
   - The migration maps the `account_manager` text to `gebruikers.naam`. Unmatched names are reported and assigned to a directie user, so no company is left without an owner. The text column stays for one release, as history.
4. **Clients:**
   - `lib/supabase/server.ts` uses `createServerClient` from `@supabase/ssr` with the Next cookies API, and is used in pages and actions.
   - `lib/supabase/admin.ts` uses the service role key and has `import "server-only"`. Only `scripts/` and job code may use it.
   - The old `lib/supabase.ts` is removed.
5. **`proxy.ts`** refreshes the session cookie and redirects requests without a session to `/login?next=…`. Pages still read the user server-side; the security boundary is RLS, not the proxy.
6. **Seed:** uses the admin client and creates demo users (one directie user, plus one verkoper per distinct `account_manager`) with a printed temporary password.
7. **Power user:** Zitwerk has no IT department, and one power user manages the CRM. They get the `directie` role, which already covers inviting and deactivating users, transferring customers and every `/beheer` setting. *Alternative:* a separate `beheerder` role. Rejected, because it adds policies without a need from the quote.

## Risks / Trade-offs

- [A policy mistake silently hides or leaks data] → Add an RLS test script that logs in as a verkoper and as directie and counts rows per table.
- [Mapping names to users fails on spelling differences] → The migration reports unmatched names. Directie fixes them with "klanten overdragen".
- [Breaking change for existing setups] → The README describes the new env var and the order in which to run the migrations.

## Migration Plan

1. Run `0002_auth_rls.sql`.
2. Seed users with the admin client.
3. Deploy.

**Rollback:** a down script that restores the open grants. This is for the demo only, never for production data.

## Open Questions

- Which people at Zitwerk get directie access, besides the power user? This only changes the seed data, not the design.
