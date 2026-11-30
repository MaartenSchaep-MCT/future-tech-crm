# Proposal

## Why

Must-requirement: "Offertes uit productcatalogus, met versiebeheer en status." The quote builder already builds quotes from the catalog. But saving **overwrites** the previous lines, so earlier offers to the customer are lost. A quote also has no status of its own (concept, sent, accepted). The customer can't be given a document either, because there is no PDF.

## What Changes

- **Versions:**
  - Every save creates a new quote version (v1, v2, …) with its own lines, totals, date and author. Earlier versions stay readable.
  - Only the newest version can be edited, and only while it is still a concept. Editing a version that was already sent creates a new version.
- **Quote status:**
  - Each version has a status: `concept`, `verstuurd`, `aanvaard`, `geweigerd` or `vervallen`, with a validity date (default 30 days after sending).
  - Marking a version `aanvaard` sets the deal to `gewonnen`.
  - Sending a new version marks the earlier sent version as `vervallen`.
- **PDF:**
  - Download any version as a PDF in Zitwerk branding: logo, customer data, lines, subtotal, 21% btw, total, validity date and version number.
  - The PDF of a sent version is stored, so it never changes afterwards.
- **Deal page:**
  - Shows the newest version with its status and actions: Versturen (marks it as sent and makes the PDF), Aanvaard, Geweigerd.
  - A version history lists every version with its status, total and a PDF link.
  - The deal amount follows the newest non-rejected version.
- **BREAKING (data):** the existing `offerte_lijnen` are migrated into version 1 of each deal.

## Capabilities

### New Capabilities
- `quote-documents`: PDF generation and storage of quote versions.

### Modified Capabilities
- `quote-builder`:
  - saving creates a version instead of replacing the lines
  - the deal page shows the newest version plus the history
  - versions get a status lifecycle

## Impact

- **Database:**
  - migration `0004_offerte_versies.sql` adds the `offerte_versies` table (deal, number, status, valid until, sent at, author, pdf path)
  - `offerte_lijnen.versie_id` replaces `offerte_id`
  - a Supabase Storage bucket `offertes` (private) with RLS following deal access
- **Code:** `saveOfferte` is rewritten. New actions `verstuurVersie`, `zetVersieStatus`. New route handler `/deals/[id]/versies/[nr]/pdf`. `QuoteBuilder` and `OfferteTabel` change.
- **Dependency:** `@react-pdf/renderer`.
- **Depends on:** `add-auth-and-roles` (author, storage access).
- **Related:** `add-automatic-follow-ups` uses "versie verstuurd" as the trigger for an automatic follow-up.
