# Design

## Context

- After `zitwerk-brand-redesign`, the layout has a white header (`Header` plus `NavLinks` inside `<Suspense>`), a yellow `PageBand` and a `Container`. The dashboard grid is already `grid-cols-1 lg:grid-cols-3`.
- The pipeline, the deal-page contacts and `QuoteBuilder` use `<table>`s with 4–6 columns.
- Headless Chrome on Windows can't go below a 512px viewport, so screenshots aren't a reliable phone test (seen during the brand redesign). Real device emulation is needed.

## Goals / Non-Goals

**Goals:**
- One responsive codebase, with automated overflow checks.

**Non-Goals:**
- Native apps, offline support, push notifications.
- A separate mobile route structure.

## Decisions

1. **Dual rendering for tables:**
   - A small pattern rather than a generic component. Each list renders `<table className="hidden md:table">` and `<ul className="md:hidden">` from the same data.
   - Card content is chosen per list.
   - *Alternative:* CSS-only reflow of the table (`display:block` per cell with `data-label`). Rejected: it's harder to make readable and accessible.
2. **Mobile menu:**
   - A client component `MobielMenu` with a `<button aria-expanded aria-controls>` and a panel.
   - Focus goes to the first link on open and back to the button on close. Escape and a click outside close it, and it also closes on route change (`usePathname`).
   - It stays inside the `<Suspense>` boundary that the header already uses for `usePathname`.
3. **Touch targets:** a Tailwind variant `pointer-coarse:` (Tailwind v4 supports `@media (pointer: coarse)` through `pointer-coarse`) adds `min-h-11 min-w-11` to `btn-*`, `field` and list links. Desktop density is unchanged.
4. **Manifest:**
   - `app/manifest.ts` (Next metadata route): `name`, `short_name`, `display: "standalone"`, `theme_color: #FFC300`, `background_color: #F3F3F3`.
   - Icons at 192 and 512px, plus `apple-touch-icon`, generated from the wordmark.
   - Check the Next 16 docs (`node_modules/next/dist/docs/`, metadata, manifest) before writing it.
5. **Playwright test (`tests/mobile.spec.ts`):**
   - Projects for iPhone 13 and Pixel 7.
   - For `/`, `/pipeline`, one deal and `/bedrijven`, assert `document.documentElement.scrollWidth <= innerWidth`, and that the menu opens and navigates.
   - It runs against `next start`, logged in with a test user once `add-auth-and-roles` exists.

## Risks / Trade-offs

- [Duplicated markup for table and cards drifts apart] → Both are rendered from one mapped data array in the same component, and the Playwright test covers the mobile version.
- [New screens from other changes forget these rules] → The Playwright page list is easy to extend, and the visual-style spec makes the rules binding for every screen.
