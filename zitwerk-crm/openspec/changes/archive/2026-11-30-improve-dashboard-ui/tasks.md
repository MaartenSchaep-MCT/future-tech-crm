# Tasks

## 1. Sans-serif typography

- [x] 1.1 In `app/globals.css`, change the `@theme inline` tokens to `--font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;` and `--font-mono: var(--font-geist-mono), ui-monospace, monospace;`. Verify: `npm run build` succeeds, and in DevTools the computed `font-family` of `<body>` ends in `sans-serif`.
- [ ] 1.2 Add `font-sans` to the product `<select>` in `app/deals/[id]/QuoteBuilder.tsx`. Verify in the running app (Chrome or Edge on Windows): on a deal page, click "Maak offerte" and open the Product dropdown. The options show in a sans-serif font, not Times.

## 2. Dashboard cards without fingernail borders

- [x] 2.1 In `app/page.tsx`, replace `SECTIES.kleur` with full Tailwind class strings for a dot and a count pill per bucket (red/amber/sky), as described in design.md, decision 2. Verify: `npx tsc --noEmit` passes.
- [ ] 2.2 Change the section wrapper to `rounded-lg border bg-white p-4`, with no `border-l-4` and no `shadow-sm`. Render the header as dot + title + count pill. Verify: `grep -n "border-l-4" app/page.tsx` returns nothing. On `/`, each card has an even border, and each header shows the colored dot and count, including count 0 next to "Geen herinneringen".
- [ ] 2.3 Polish the reminder rows: tabular date column, company · deal description on the first line, note below in `text-zinc-600`, `py-2` spacing, "Afgerond" button right-aligned. Verify on `/`: rows are aligned, links still open `/deals/<id>`, and marking a reminder done still removes it.

## 3. Integration check

- [x] 3.1 Run `npm test`, `npm run lint` and `npm run build`; all pass. With seed data, check that the dashboard classification scenarios in `openspec/specs/follow-up-reminders/spec.md` still hold (overdue / today / this week, Sunday boundary).

## Workflow follow-up

- Archive the change after review to merge `visual-style` and the `follow-up-reminders` delta into the main specs.
