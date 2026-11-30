# Design

## Context

- The brand values below were read from zitwerk.nl's Elementor kit CSS (`post-6.css`) on 2026-11-30:
  - Colors: primary/accent `#FFC300`, hover `#E9B200` (another variant is `#EDB600`), text `#000814`, secondary background `#F3F3F3`, gray `#515151`, light line `#CCCCCC`, blue `#6798C0`.
  - Headings: Nunito 500 (48/32/24/20px).
  - Body: Helvetica 16px/25px.
  - Buttons: pills (`border-radius: 100px`), padding `12px 20px`.
  - Cards: 15px corners (10px on smaller elements), no box shadows.
  - Logo: an SVG with `#FFC300` fills.
- The app has Tailwind v4 tokens in `app/globals.css` (`@theme inline`). Fonts come from `next/font/google` in `app/layout.tsx` and are exposed as CSS variables. Every page uses hard-coded `zinc-*` utilities.
- The constraints below come from existing specs and must keep holding:
  - `visual-style`: all text is sans-serif, with a generic fallback.
  - `follow-up-reminders`: dashboard cards have an even, subtle border with no edge stripe. Section headers show a colored indicator and count (red / amber / sky blue).

## Goals / Non-Goals

**Goals:**
- Define the brand once, as tokens and a few shared utilities, so each page only needs class swaps.
- Make the dashboard visibly "Zitwerk".

**Non-Goals:**
- Using the real Zitwerk logo file. We use a text wordmark, and swapping in the SVG is a later one-line change once the client supplies the asset.
- Dark mode, new dashboard data, layout changes on the pipeline and deal pages, and mobile navigation (a hamburger menu). The header has only two links, so they fit on any screen.

## Decisions

1. **Tokens in `@theme`** (`globals.css`):
   - Colors: `--color-brand: #FFC300`, `--color-brand-hover: #E9B200`, `--color-ink: #000814`, `--color-surface: #F3F3F3`, `--color-muted: #515151`, `--color-line: #CCCCCC`, `--color-brand-blue: #6798C0`.
   - This gives utilities like `bg-brand`, `text-ink`, `border-line` and `bg-surface`. Tailwind's own palette stays available for the status colors and for red errors.
2. **Fonts**:
   - Load Nunito through `next/font/google` (variable font, `--font-nunito`).
   - `--font-heading: var(--font-nunito), ui-sans-serif, system-ui, sans-serif`. h1, h2 and h3 get `font-heading` through a base style in `globals.css`.
   - `--font-sans: Helvetica, Arial, ui-sans-serif, system-ui, sans-serif`. This matches the site's body font. Windows has no Helvetica and gets Arial, which still meets the sans-serif requirement.
   - Remove the Geist Sans import. Keep Geist Mono.
   - *Alternative:* Nunito everywhere. Rejected: the site keeps Nunito for headings, and Nunito in dense tables reads loosely.
3. **Shared styles via Tailwind v4 `@utility`** in `globals.css`. These replace six or more copies of the same button and input class strings:
   - `btn-primary`: `bg-brand text-ink font-semibold rounded-full px-5 py-2.5 hover:bg-brand-hover disabled:opacity-50`
   - `btn-secondary`: an outline pill (`border border-ink/20 bg-white hover:bg-surface`)
   - `btn-sm`: compact size for "Afgerond" and "Verwijder"
   - `field`: input/select with `rounded-[10px] border-line` and a `focus:ring-2 ring-brand` focus ring
   - `card`: `rounded-[15px] border border-line/60 bg-white`
   - *Alternative:* React `<Knop>` components. Rejected for now: they are heavier, and the forms rely on native elements and server actions.
   - **Contrast:** use ink text on yellow (about 13:1), never white on yellow (about 1.6:1, as on zitwerk.nl).
4. **Header** (`components/Header.tsx`):
   - A client component that uses `usePathname()` to mark the active link: `/` is Dashboard, and `/pipeline` and `/deals/*` are Pipeline.
   - White bar with a `border-line` bottom border, about 64px tall.
   - Wordmark: "Zitwerk" in Nunito 700, ink color, followed by a yellow `#FFC300` dot or "CRM" label.
   - The active link gets a 3px yellow underline bar and `aria-current="page"`.
   - The layout stays a server component and renders `<Header />`.
5. **Dashboard layout** (`app/page.tsx`):
   - Page heading: "Dashboard" in `font-heading text-3xl`, with today's date as a `bg-white rounded-full` pill on the right.
   - Sections: `grid gap-4 lg:grid-cols-3`, each a `card p-5`. This keeps the thin even border the `follow-up-reminders` spec requires.
   - Indicator colors: red-500 (Achterstallig), `bg-brand` (Vandaag, amber-yellow), `bg-brand-blue` (Deze week, sky-blue). The count pill uses a matching tint with dark text.
   - In the narrow 3-column layout, rows stack the date above company and deal. "Afgerond" uses `btn-secondary btn-sm`.
6. **Other pages**:
   - Swap `zinc-*` classes for the tokens and use the shared utilities.
   - Pipeline filter chips: active chip `bg-ink text-white`, inactive chip `bg-white border-line`.
   - Deal links: `text-ink` with a `decoration-brand` underline on hover, replacing `text-blue-700`.
   - `STATUS_KLEUR` keeps its hues. Badges become `rounded-full`.

## Risks / Trade-offs

- [Yellow overload makes the UI shouty] → Yellow only for primary actions, the active nav and the "Vandaag" indicator. Surfaces stay white and gray.
- [A 3-column grid squeezes long notes] → Notes wrap, and the company/deal line truncates with a `title` tooltip. Below `lg` the sections stack.
- [Body text changes from Geist to Arial on Windows] → This was chosen to match the brand. It can be revisited by changing one token.
- [Missed `zinc-*` classes leave inconsistent spots] → The task list ends with a grep for leftover `zinc-` and `blue-700`.

## Revision 1: feedback after the first build (2026-11-30)

**Feedback:** "the layout changed, but the colors don't look alike, there are still hard lines, the yellow is barely anywhere, and it doesn't look like the same style."

**What a screenshot of zitwerk.nl shows that the first build missed:**
- Yellow is used as **large surfaces**: full-width yellow sections, not just for buttons.
- Blocks have **no outlines**. They stand out by background contrast: white on `#F3F3F3`, and `#F3F3F3` tiles on yellow.
- Body text is Nunito as well. The Helvetica in the kit CSS is only a fallback.
- Titles get a short yellow dash in front of them ("▬ Drie expertises").
- The wordmark is "Zitwerk**.nl**" with a yellow suffix.
- The header is white with no visible bottom line, and outline buttons have a thin ink border.

**Changed decisions (these replace the earlier ones where they conflict):**
- **R1, font:** `--font-sans` becomes `var(--font-nunito), ui-sans-serif, system-ui, sans-serif`. Helvetica is dropped.
- **R2, no hard lines:**
  - `card` = `rounded-[15px] bg-white`, with no border.
  - The global base border color becomes a hairline `#ECECEC` (`--color-hairline`), used only for table and list dividers.
  - `--color-line` (`#CCCCCC`) is kept for form fields only.
  - The header loses its bottom border.
  - This replaces the "thin even border" from `follow-up-reminders`. That requirement is updated in this change's delta.
- **R3, yellow title band:**
  - The layout's `<main>` stops being a padded container. Each page renders a `PageBand` component first: a full-width `bg-brand` section with an inner `max-w-6xl` container, holding the title and context. A `Container` component follows for the page content.
  - Dashboard: the band holds the title, the date and three count tiles (Achterstallig / Vandaag / Deze week). The tiles are `bg-white/90` rounded blocks, each linking to its section anchor. These are the same counts the sections already show, so no new data is involved.
  - Pipeline: the band holds the title and the filter chips. The active chip is ink, the others are white.
  - Deal page: the band holds the back link, the title, the status badge and the company.
- **R4, accents:** `Kaart` titles get the yellow dash (`before:` pseudo-element, 18×4px `bg-brand rounded-full`). The dashboard sections keep only their colored urgency dot, because a dash next to the dot would be too busy. The wordmark becomes "Zitwerk" plus a yellow ".crm".
- **R5, outline button:** `btn-secondary` = `border border-ink bg-white`, matching "Ontdek de methode".
