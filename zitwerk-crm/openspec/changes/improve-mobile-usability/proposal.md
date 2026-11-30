# Proposal

## Why

Should-requirement: "Goed bruikbaar op smartphone — responsive webapp, geen aparte app." Verkopers work on the road, between customer visits. The dashboard already stacks its cards on narrow screens, but:
- the pipeline, contacts table and quote builder are wide tables that scroll sideways or squeeze on a phone
- the header only has room for two links, while upcoming changes add Bedrijven, Overzicht and Beheer
- nothing has been tested on a real phone width (375px)

## What Changes

- **No sideways scrolling** on any page at 360px width and up.
- **Tables become card lists below the `md` breakpoint:** pipeline deals, contacts, quote lines, versions and the import preview. On a phone, each row is a compact card with the key fields (company, description, amount, status).
- **Mobile navigation:** below `md`, the header shows the logo and a menu button that opens a full-width menu with all links and the user/logout. On desktop, the inline links stay.
- **Touch-friendly:**
  - buttons, links in lists and form fields at least 44×44px on touch screens
  - forms stacked full-width
  - date fields as native date pickers
- **Quick actions for the road:**
  - phone numbers as `tel:` links and email addresses as `mailto:` links
  - on a deal page, "Activiteit loggen" and "Herinnering toevoegen" are within reach at the top on a phone
- **Install on the home screen:** a web app manifest with the Zitwerk icon and name, so the CRM can be added to the home screen and opens without the browser bar. No offline mode.
- **Automated mobile checks:** a Playwright test opens every main page at iPhone and Android sizes and fails on horizontal overflow.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `visual-style`: adds requirements for phone layouts (no sideways scrolling, card lists, mobile navigation, touch targets, contact links and installability).

## Impact

- **Code:**
  - a `components/ResponsiveTabel` pattern: a table at `md` and up, cards below
  - `components/Header.tsx` and `NavLinks.tsx` with a menu button
  - `app/manifest.ts` (Next metadata route) and icons in `public/`
  - small changes to the pipeline, deal page, `QuoteBuilder` and forms
- **Dev dependency:** `@playwright/test` and `npm run test:mobile`.
- **Order:** best done after `zitwerk-brand-redesign`. It can run in parallel with the other changes, but every new screen from those changes must follow these rules too.
