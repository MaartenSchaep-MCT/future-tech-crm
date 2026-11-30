# Tasks

## 1. Test harness

- [ ] 1.1 Add `@playwright/test` with iPhone 13 and Pixel 7 projects, and `tests/mobile.spec.ts` with the overflow check for the main pages, as `npm run test:mobile`. Verify: it runs and, before the fixes, reports the current overflow on `/pipeline`.

## 2. Navigation

- [ ] 2.1 Build `MobielMenu` (labelled button, focus handling, Escape, closes on navigation) shown below `md`, with the inline links from `md` up. Verify: the Playwright menu test passes, and keyboard use works in the browser.

## 3. Lists and forms

- [ ] 3.1 Pipeline: a card list below `md` with company, description, amount and status, linking to the deal. Verify: no overflow at 375px in Playwright.
- [ ] 3.2 Deal page: contacts as cards with `tel:` and `mailto:` links, the quote lines and versions as cards, and the reminder and activity forms stacked with "Activiteit loggen" and "Herinnering toevoegen" near the top on a phone. Verify: the deal-page scenarios at 375px, and tapping a phone number opens the dialer on a real phone.
- [ ] 3.3 `QuoteBuilder` on phones: product picker and quantity stacked, and lines as cards with a quantity field and remove button. Verify: you can build and save a quote at 375px.
- [ ] 3.4 Add `pointer-coarse:` minimum sizes to `btn-*`, `field` and tappable list items. Verify: Playwright measures at least 44px height on the reminder form controls in the mobile projects.

## 4. Installable

- [ ] 4.1 Add `app/manifest.ts` (read the Next docs first), the icons and the apple-touch-icon. Verify: Chrome DevTools > Application shows a valid manifest, and on a real phone the home-screen icon opens standalone.

## 5. Integration check

- [ ] 5.1 `npm run test:mobile`, lint, tests and build all pass. Do a manual check on one real iPhone and one Android phone: dashboard, pipeline, deal, quote and menu.
