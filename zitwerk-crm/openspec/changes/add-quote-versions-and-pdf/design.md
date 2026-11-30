# Design

## Context

- `saveOfferte` (in `app/actions.ts`) deletes all `offerte_lijnen` of the deal, inserts the new ones, and then updates the deal status and amount. These are separate calls, not one transaction.
- `offerte_lijnen.offerte_id` points to `offertes` (the deal). `lib/totals.ts` calculates the subtotal, btw and total, and is tested.
- The `offertes` table is the *deal*, despite its name. This change does not rename it, but versions get their own table.

## Goals / Non-Goals

**Goals:**
- Versioning that is atomic and can't lose history.
- A PDF that is identical to what the screen shows, and frozen once sent.

**Non-Goals:**
- Emailing the PDF from the app. That belongs to `add-outlook-integration`; for now the user downloads the PDF and sends it.
- Electronic signatures and customer-facing acceptance links.
- Discounts and free-text lines. These could come later as line types.

## Decisions

1. **Schema:**
   - `offerte_versies` has the columns `id`, `deal_id`, `nummer` (unique per deal), `status` (check on the five values), `geldig_tot`, `verstuurd_op`, `auteur_id`, `pdf_pad`, `subtotaal` and `aangemaakt_op`.
   - `offerte_lijnen` gets `versie_id` (not null). The migration creates a v1 `concept` for every deal that has lines, then drops `offerte_id`.
2. **Atomic save:**
   - A Postgres function `bewaar_offerte(deal_id, lijnen jsonb)` decides whether to update the concept or create a new version, replaces the lines of that version, and updates the deal status and amount. It's called with `supabase.rpc`, which fixes the current non-transactional save.
   - Totals are recomputed in SQL from the stored lines, so client values are never trusted.
   - Status changes go through `zet_versie_status(versie_id, status)`, which enforces the allowed transitions and the expiry of the older sent version.
3. **PDF with `@react-pdf/renderer`** in a route handler (`app/deals/[id]/versies/[nr]/pdf/route.ts`), with `runtime = "nodejs"`.
   - It reuses `lib/totals.ts` and `lib/format.ts`.
   - Nunito is embedded with `Font.register` from a local TTF in `public/fonts`.
   - *Alternative:* a headless browser printing an HTML page. Rejected: too heavy for serverless.
4. **Frozen PDFs:**
   - `verstuurVersie` renders the PDF, uploads it to the private Storage bucket `offertes` at `deal-<id>/v<nr>.pdf`, then sets the status, `verstuurd_op` and `pdf_pad`.
   - The route handler streams the stored file when `pdf_pad` is set, and otherwise renders on demand with a "CONCEPT" watermark.
   - Storage RLS checks deal visibility through a policy on `storage.objects` that uses the path prefix.
5. **UI:**
   - `QuoteBuilder` loads the newest version.
   - A `VersieGeschiedenis` table appears under the quote card.
   - Status actions are buttons, with `btn-primary` for "Versturen".

## Risks / Trade-offs

- [The PDF layout differs from the screen] → Both use `lib/totals.ts`. Add a test that renders a PDF to text (with `pdf-parse` in a test) and checks the totals.
- [Rendering fonts on the server] → Bundle the TTF and test the route in `next build` and `next start`.
- [Migrating existing lines] → They become v1 `concept`, so nothing is presented as "sent" that wasn't.

## Open Questions

- Which Zitwerk company details belong in the PDF footer (address, VAT number, IBAN, terms)? This is content only. A placeholder config `lib/bedrijfsgegevens.ts` is used until Zitwerk supplies it.
