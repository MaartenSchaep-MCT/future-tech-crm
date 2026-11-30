# Tasks

## 1. Brand foundation

- [x] 1.1 In `app/globals.css`, add the brand color tokens and the `--font-heading` / `--font-sans` stacks from design.md decisions 1–2. Set `body` to `bg-surface text-ink`. Give h1–h3 a base style with `font-heading`. Verify: `npm run build` passes and the compiled CSS contains `--color-brand:#FFC300` (any case) and a `--font-sans` stack that ends in `sans-serif`.
- [x] 1.2 In `app/layout.tsx`, load Nunito with `next/font/google` (variable `--font-nunito`), remove the Geist Sans import and keep Geist Mono. Verify: `npx tsc --noEmit` passes, and on `/` the computed font of `<h1>` is Nunito and the body font is Helvetica or Arial.
- [x] 1.3 Add the `@utility` classes `btn-primary`, `btn-secondary`, `btn-sm`, `field` and `card` (design.md decision 3), with ink text on yellow. Verify: the build passes, and a contrast check of `#000814` on `#FFC300` gives at least 4.5:1 (expected about 13:1).

## 2. Header

- [x] 2.1 Create `components/Header.tsx`, a client component with the wordmark and the Dashboard and Pipeline links. It marks the active link with a yellow bar and `aria-current="page"`; `/deals/*` counts as Pipeline. Render it from `app/layout.tsx`. Verify in the browser: on `/`, Dashboard is marked; on `/pipeline` and `/deals/<id>`, Pipeline is marked.

## 3. Dashboard redesign

- [x] 3.1 Restyle `app/page.tsx` as in design.md decision 5:
  - Nunito heading with a date pill
  - `grid gap-4 lg:grid-cols-3` of `card` sections
  - indicators red / `bg-brand` / `bg-brand-blue` with matching count pills
  - "Afgerond" as `btn-secondary btn-sm`
  
  Verify: `grep -n "border-l-4\|zinc-" app/page.tsx` returns nothing. At about 1280px wide, `/` shows three white rounded cards side by side on gray; at about 400px they stack. Counts, the "Geen herinneringen" empty state, deal links and marking a reminder done all still work.

## 4. Restyle remaining pages

- [x] 4.1 `app/pipeline/page.tsx`: group sections use `card`, filter chips use the ink/white states, deal links use `text-ink` with a yellow underline on hover, and `zinc-*` is replaced with tokens. Verify on `/pipeline`: filters work and the active chip is dark with white text.
- [ ] 4.2 `app/deals/[id]/page.tsx`, `ReminderForm.tsx`, `QuoteBuilder.tsx`, `components/Kaart.tsx`, `OfferteTabel.tsx`, `StatusBadge.tsx`, `AfgerondKnop.tsx`, `Laden.tsx`: use `card`, `btn-primary` / `btn-secondary`, `field`, and `rounded-full` badges. Verify on a deal page: "Maak offerte" and "Offerte opslaan" are yellow with dark text, inputs show a yellow focus ring, and adding a reminder and saving a quote still work.

## 5. Integration check

- [ ] 5.1 Run `npm test`, `npm run lint` and `npm run build`; all pass. Then run `grep -rn "zinc-\|blue-700" app components`: no remaining hits, or every remaining hit is justified in the PR description. Click through dashboard → pipeline → deal → quote builder and confirm the look is consistent, including that the product dropdown is still sans-serif.

## 6. Revision 1: closer to zitwerk.nl

- [x] 6.1 Apply design.md R1, R2 and R5 in `app/globals.css` and `components/Header.tsx`: Nunito body font, borderless `card`, hairline base border, ink-bordered `btn-secondary`, no header bottom line. Verify: build passes. Grep the compiled CSS: `.card` has no `border`, and `--font-sans` starts with the Nunito variable.
- [x] 6.2 Add `components/PageBand.tsx` (full-width yellow band) and `components/Container.tsx`. Change `<main>` in `app/layout.tsx` to unpadded. Use the band on the dashboard (title, date, three count tiles linking to `#achterstallig` / `#vandaag` / `#deze-week`), the pipeline (title, filter chips) and the deal page (back link, title, status, company). Verify with screenshots at 1280px and 520px: each page opens with a full-width yellow band, and the tiles show the same counts as the sections.
- [x] 6.3 Add the yellow title dash to `Kaart` and to the dashboard section titles, change the wordmark to "Zitwerk" plus a yellow ".crm", and soften table and list dividers to the hairline. Verify: a side-by-side screenshot with zitwerk.nl shows no hard outlines around blocks, and yellow is clearly present on every page.

## Workflow follow-up

- Archive the change after review to merge the `visual-style` additions into the main spec.
