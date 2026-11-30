# Proposal

## Why

Must-requirement: "Eén centrale plaats voor bedrijven, contacten en communicatie, zonder duplicaten." Today companies and contacts exist only because the seed script imported them. The app can't create or edit them, and it has nowhere to record calls, visits or emails. Duplicates are caught only once, during the import, so a verkoper who adds "Interplan NV" next to "Kantoorinrichters Interplan" later creates a new duplicate.

## What Changes

- **Company pages:** `/bedrijven` (searchable list) and `/bedrijven/[id]` (company detail with contacts, deals and timeline). The deal page links to its company.
- **Create and edit companies and contacts** in the app, with field validation (VAT number format, email format).
- **Duplicate check on entry:**
  - Creating or renaming a company runs the existing fuzzy name matcher (`lib/dedupe.ts`) and an exact VAT-number match against existing companies.
  - Possible duplicates are shown with a link, and the user must choose "Toch aanmaken" or open the existing company.
  - Contacts are checked on email address within the same company.
- **Merge companies:** directie can merge two companies. Contacts, deals and timeline entries move to the company that is kept, using the same rules as the import.
- **Communication timeline:**
  - New `activiteiten` table with the types `notitie`, `telefoon`, `bezoek` and `email`, plus a date, a text, an optional contact, an optional deal and the author.
  - Shown newest first on the company page and the deal page, with a quick-add form.
  - Reminder completions and quote saves appear in the timeline as system entries.
  - `add-outlook-integration` will add emails to this timeline later.

## Capabilities

### New Capabilities
- `customer-records`: viewing, creating, editing and merging companies and contacts, with duplicate prevention on entry.
- `activity-timeline`: the per-company and per-deal history of contact moments and system events.

### Modified Capabilities
- `deal-pipeline`: the deal detail page links to the company page and shows the deal's timeline. This is added as a new requirement; the existing requirements don't change.

## Impact

- **Database:** migration `0003_records_timeline.sql`:
  - `bedrijven.id` gets an identity default, so new companies get an id. The CSV ids stay.
  - New `activiteiten` table, with RLS following company ownership.
- **Code:**
  - New routes under `app/bedrijven/`.
  - Server actions for company, contact and activity CRUD and for merging.
  - `lib/dedupe.ts` is reused, with an added VAT check.
- **Depends on:** `add-auth-and-roles`, for the author of an activity, ownership and merge rights.
