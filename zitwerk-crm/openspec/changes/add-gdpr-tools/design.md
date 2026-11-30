# Design

## Context

- `contactpersonen.toestemming_mailing` holds `ja`, `nee` or `onbekend` (a check constraint, default `onbekend`). `email_ontbreekt` is a generated column.
- After `add-customer-records-and-timeline`, `activiteiten.contact_id` links activities to contacts.
- After `add-quote-versions-and-pdf`, `@react-pdf/renderer` and the Nunito font setup exist for PDFs.

## Goals / Non-Goals

**Goals:**
- Provable consent: who, when, how.
- Erasure that removes the personal data but keeps the business records consistent.

**Non-Goals:**
- Automatic retention periods (deleting contacts after N years of inactivity). This could be a later change once Zitwerk sets a retention policy.
- A self-service portal where people file their own requests.
- Erasing data in backups. Supabase point-in-time backups expire on their own schedule, which is documented in the privacy statement.

## Decisions

1. **History table:**
   - Columns: `toestemming_historiek(id, contact_id, waarde, bron, notitie, gebruiker_id, tijd)`.
   - The current value stays in `contactpersonen.toestemming_mailing` for fast queries. Both are written in one function, `zet_toestemming(contact, waarde, bron, notitie)`, so they can't drift.
   - The backfill inserts one `import` entry per existing contact.
2. **Erasure as the database function `wis_contactpersoon(id)`** (security definer, checks `is_directie()`):
   - Nulls the personal columns and sets `gewist_op`.
   - Sets `tekst = '[gewist]'` on activities where `contact_id = id`.
   - Writes `gdpr_verzoeken(type='verwijdering', contact_id, gebruiker_id, tijd)`.
   - The contact row stays, so foreign keys from activities and deals stay valid. That's why it's anonymization rather than a hard delete.
   - *Alternative:* a hard delete with cascade. Rejected, because it would break history that isn't personal, such as "Offerte opgeslagen".
3. **Export:**
   - A route handler `/beheer/gdpr/export/[contactId]?formaat=json|pdf` collects the data with the user's session (RLS still applies, and only directie is allowed).
   - It logs a `gdpr_verzoeken(type='inzage')` row and streams the file.
   - The JSON uses Dutch keys, and the PDF reuses the quote PDF building blocks.
4. **`magMailen(contact)`** in `lib/gdpr.ts`: `toestemming_mailing === 'ja' && !gewist_op && email`. A unit test covers all cases. Future mail features must import it, which is noted in the code comment and the README.
5. **UI:**
   - A "Toestemming" block on the contact (value badge, change form, history list).
   - "Exporteer gegevens" and "Wis contactpersoon" buttons for directie, with a confirmation dialog that requires typing the contact's name.
   - `/beheer/gdpr` lists the log with filters.
6. **Hosting in the EU and processors:**
   - Supabase project in an EU region (`eu-central-1`, Frankfurt), including Storage for the PDFs.
   - Vercel functions and cron in `fra1` (`regions` in `vercel.json`).
   - Resend with its EU region for the reminder and digest mails.
   - The README lists each processor (Supabase, Vercel, Resend) with its region and a link to its data processing agreement. Microsoft 365 and Exact Online are Zitwerk's own processors and are mentioned, not managed.

## Risks / Trade-offs

- [Personal data in free-text activities that aren't linked to the contact] → The erase dialog warns about this and lists activities of the same company that mention the name in their text, so directie can edit them by hand.
- [The export misses data stored later by new features] → The export query lives in one module (`lib/gdpr.ts`), and the README asks new features that store personal data to add themselves to it.
