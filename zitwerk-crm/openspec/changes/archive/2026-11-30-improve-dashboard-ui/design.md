# Design

## Context

- **Fonts**: `app/layout.tsx` loads Geist through `next/font/google` and exposes it as the CSS variable `--font-geist-sans`. `app/globals.css` then overrides Tailwind's theme with `--font-sans: var(--font-geist-sans)` inside `@theme inline`. That replaces Tailwind's default stack (`ui-sans-serif, system-ui, sans-serif, …`) with a value that has **no generic family**. Tailwind preflight sets `font: inherit` on `select`, so the closed select looks correct. The *opened* option list, however, is drawn by the OS as a native popup (Chrome/Edge on Windows). That popup cannot use the page's web font, finds no generic family to fall back to, and so uses the browser default, which is Times New Roman. This explains the serif product list in `QuoteBuilder.tsx`.
- **Dashboard**: `app/page.tsx` renders each bucket as `rounded-lg border-l-4 shadow-sm` with a per-bucket `border-*-300` color from `SECTIES`. Combining a 4px single-side border with rounded corners produces the curved "fingernail" edge. Other cards (`components/Kaart.tsx`, the pipeline groups) already use `rounded-lg border bg-white`.

## Goals / Non-Goals

**Goals:**
- Fix the serif fallback at its root (the theme token), so every native control benefits, not just the one select.
- Bring the dashboard cards in line with the existing card style and keep urgency readable.

**Non-Goals:**
- Replacing the native `<select>` with a custom combobox or search picker. That could be a later change if the catalog grows.
- Dark mode, a redesign of the pipeline or deal pages, or new dashboard data such as stats or charts.

## Decisions

1. **Add generic fallbacks to the theme tokens** in `globals.css`:
   `--font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;` and the same for mono, ending in `ui-monospace, monospace`.
   - *Alternative:* add the `fallback` option in the `Geist({...})` call in `layout.tsx`. That also works, but it only fixes the next/font variable. Putting it in the theme token keeps the whole stack in one visible place. `font-sans` on the `<select>` is added too, as a belt-and-braces measure.
   - *Alternative:* style `option { font-family: … }`. Rejected: it treats the symptom, and Chromium on Windows ignores most option styling anyway.
2. **Dashboard section = `Kaart`-style card plus a header indicator.** Use `rounded-lg border bg-white` (with no `border-l-4` and no `shadow-sm`, to match `Kaart`). The header contains a small colored dot (`size-2 rounded-full bg-red-500 / bg-amber-500 / bg-sky-500`), the title, and the count as a tinted pill (`bg-red-50 text-red-700`, …). `SECTIES.kleur` becomes an object with `dot` and `pill` class strings, written out in full so that Tailwind's class scanner picks them up.
   - *Alternative:* a full-width tinted header band. Rejected: too heavy for three stacked cards.
   - *Alternative:* reuse `Kaart` directly. `Kaart` takes only a string title. Extending it with an optional `badge`/header slot is fine if it stays small; otherwise inline the markup in `page.tsx`.
3. **Row polish (layout only):** a tabular date column; company name and deal description on line one; the note on line two in `text-zinc-600`; `py-2` spacing; the "Afgerond" button right-aligned. The data and the links stay the same.

## Risks / Trade-offs

- [The OS popup may still ignore the web font] → This is expected. The spec requires sans-serif, not Geist, and the system sans-serif (Segoe UI on Windows) meets it.
- [Tailwind purging dynamic class names] → Keep full class strings in `SECTIES` and never build them from fragments.
- [The overdue section is less eye-catching without the stripe] → The red dot and pill remain. Optionally, the overdue card gets `border-red-200` when it has items.
