# Proposal

## Why

Zitwerk CRM still uses the neutral zinc/Geist starter look. The client's public site, zitwerk.nl, has a clear identity: Zitwerk yellow, Nunito headings, pill-shaped buttons and soft 15px cards. An internal tool that looks like the Zitwerk brand feels like *their* tool, which makes the demo stronger. The dashboard is the first screen people see, so it gets the most attention.

## What Changes

- **Brand theme, app-wide**: the zitwerk.nl palette becomes global design tokens.
  - Colors: yellow `#FFC300` (hover `#E9B200`), ink `#000814`, surface `#F3F3F3`, gray `#515151`, line `#CCCCCC`, blue `#6798C0`.
  - Fonts: Nunito for headings, a Helvetica/Arial stack for body text. Geist Sans is replaced. Geist Mono stays for article numbers.
  - Every page (dashboard, pipeline, deal detail, quote builder) picks up the new colors, fonts, buttons, inputs, chips and cards. The layouts of the pipeline and deal pages don't change.
- **Header**: a white bar with a "Zitwerk CRM" wordmark (Nunito, yellow accent) and the Dashboard and Pipeline links. The link for the current page is highlighted with a yellow indicator.
- **Buttons and controls**:
  - Primary actions are yellow pills with dark ink text. zitwerk.nl uses white text on yellow, which fails contrast, so we don't copy that.
  - Secondary actions are outline pills.
  - Inputs and selects get 10px corners and a yellow focus ring.
- **Dashboard redesign** (same data, new look):
  - The page heading uses Nunito, with today's date in a pill.
  - The three reminder sections become a responsive grid of cards: stacked on small screens, three columns on wide screens. The cards are white, have 15px corners on the gray surface, and keep the colored dot and count in the header.
  - Reminder rows get more breathing room, and "Afgerond" becomes a small outline pill.
- No change to which reminders are shown or how they are classified.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `visual-style`: adds the Zitwerk brand look (palette, heading and body fonts, shape language) and a readable-contrast rule for primary actions. The existing sans-serif requirement stays.

## Impact

- `app/layout.tsx`: font loading (Nunito via `next/font/google`, Geist Sans removed) and a new header with active-link state. The header may become a small client component for the active link.
- `app/globals.css`: brand color and font tokens, and shared button, input and card styles.
- `app/page.tsx`: the dashboard layout.
- Restyling only: `app/pipeline/page.tsx`, `app/deals/[id]/page.tsx`, `app/deals/[id]/QuoteBuilder.tsx`, `app/deals/[id]/ReminderForm.tsx`, `components/*` and `lib/types.ts` (`STATUS_KLEUR`).
- No data, API or schema changes. The only new dependency is the Nunito font, served by next/font.
