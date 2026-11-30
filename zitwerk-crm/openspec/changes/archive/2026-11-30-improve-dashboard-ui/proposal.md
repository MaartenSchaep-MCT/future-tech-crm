# Proposal

## Why

The dashboard looks dated. Each reminder section has a thick colored stripe on its left edge, and the stripe bends around the rounded corners like a fingernail. Separately, the product dropdown in the quote builder ("Offerte opmaken") opens in a serif font, while the rest of the app uses Geist sans-serif. Together these make the app look unfinished in front of customers.

## What Changes

- Dashboard reminder sections ("Achterstallig", "Vandaag", "Deze week") drop the thick left accent border (`border-l-4`). Each becomes a plain card with an even, subtle border, like the other cards in the app (`Kaart`, pipeline groups).
- Urgency stays visible without the stripe: each section header gets a small colored indicator (a dot plus a count pill, red/amber/sky). The overdue section stays the most prominent.
- Light polish of the dashboard reminder rows: clearer spacing, the company name and the deal on one line with the note below it, and dates aligned. No change to what is shown or how reminders are classified.
- The app's sans-serif font stack gets generic fallbacks (`ui-sans-serif, system-ui, sans-serif`). Text that can't use the Geist web font, such as the native dropdown list of the product picker on Windows, then shows in a sans-serif system font instead of the browser's default serif.

## Capabilities

### New Capabilities
- `visual-style`: app-wide visual conventions. For now this is typography: every text element, including native form controls and their option lists, renders in a sans-serif font.

### Modified Capabilities
- `follow-up-reminders`: adds a requirement for how dashboard sections show urgency: a colored header indicator and count on an evenly bordered card, with no thick edge stripe. The existing "Dashboard of due reminders" requirement (what is shown and how it is classified) does not change.

## Impact

- `app/globals.css`: the `--font-sans` / `--font-mono` theme tokens get generic fallbacks.
- `app/page.tsx`: the dashboard section and row markup and the `SECTIES` color config.
- `app/deals/[id]/QuoteBuilder.tsx`: verify only. Its `<select>` should be fixed by the global font change. An explicit `font-sans` class is added as a safeguard.
- No data, API, or dependency changes.
