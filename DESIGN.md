# DESIGN.md — Inbox to Order

The design system lives in `app/globals.css` as CSS custom properties. This file states the rules behind them. Change a token there, not inline.

## 1. Two modes

| Mode | Pages | Look |
|---|---|---|
| **Product app** | `/demo-user`, `/demo-admin`, `/admin`, `/app`, `/audit`, `/studio/*`, `/data`, `/security`, `/architecture`, `/documentation`, `/prompt` | Calm, dense and dashboard-like. No hero, no decorative motion. Uses `PageHeader` (eyebrow, h1, subline, actions on the right), then cards and tables. |
| **Story** | `/`, `/presentation`, `/pitchdeck` | Distinctive. A dark green band (`.story-hero` / `StoryHead`) with a large display heading, then wide sections (`.story-section`) and numbered slides (`.slide`). |

Story pages never show fake photos, logos, testimonials or metrics. A number shown must come from code or measured results; for example the hero facts read `TEST_RESULTS` and `EVAL_RESULTS`, and in-sample results are labelled as such. The product is shown through its own UI: `.app-frame` renders the fixed demo scenario with prices taken from the catalog.

## 2. Colour tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `#f6f3ec` | Warm neutral page background (also `theme-color`) |
| `--surface` / `--surface-2` / `--surface-3` | `#fff` / `#efeadf` / `#e6e0d2` | Cards / table heads and stat tiles / disabled |
| `--ink` / `--ink-2` / `--muted` | `#1b211d` / `#3a433d` / `#5d665f` | Text, secondary text, helper text (muted ≥ 4.5:1 on `--bg`) |
| `--line` / `--line-strong` | `#ddd6c7` / `#c9c0ad` | Borders, input borders |
| `--accent` (the one accent) | `#14532d` deep green | Primary buttons, links, buyer bubbles, active nav |
| `--accent-hover` / `--accent-soft` | `#0f4224` / `#e3efe6` | Hover; selected backgrounds |
| `--ok` `--warn` `--bad` `--info` (+ `-soft`, `-line`) | green / amber / red / blue | **Status only**, never decoration |
| `--focus` | `#1d4ed8` | Focus ring (3px outline, 2px offset) |
| `--story-bg` / `--story-ink` / `--story-muted` | `#10291b` / `#f3efe4` / `#b9c7bd` | Story-mode dark bands |

No violet. No second accent. Gradients appear only as the faint radial glow in the story hero.

## 3. Type

- **Bangla first.** `<html lang="bn">`. Bangla glyphs come from **Noto Sans Bengali** (400–700).
- **Latin body:** **Instrument Sans**. **Display (h1–h3):** **Bricolage Grotesque**, with Noto Sans Bengali as the fallback for Bangla.
- Stacks: `--font-body`, `--font-display`, `--font-mono`. Bangla blocks use `line-height: 1.65`, and Bangla display headings use `letter-spacing: 0`.
- Page h1 follows the language toggle (`PageHeader` / `StoryHead` take `en` + `bn`).

| Step | Size | Use |
|---|---|---|
| `--fs-xs` | 12 | Chips, table heads, eyebrows |
| `--fs-sm` | 13 | Helper text, tables |
| `--fs-md` | 15 | Body |
| `--fs-lg` | 17 | Lead text, card titles |
| `--fs-xl` | 20 | h2 in the product app, totals |
| `--fs-2xl` | 24 | Stat values |
| `--fs-3xl` | 30 | Product h1, slide h2 |
| `--fs-4xl` | clamp 34–48 | Story section h2 |
| `--fs-5xl` | clamp 38–72 | Story hero h1 |

Numbers use `font-variant-numeric: tabular-nums` (tables, chips, `.num`, `.total-line`). Headings use `text-wrap: balance`.

## 4. Space, radius, shadow

- Spacing is on a 4px grid: `--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 20 · `--s-6` 24 · `--s-8` 32 · `--s-10` 40 · `--s-12` 48 · `--s-16` 64.
- Page gutter `--gutter` is 16px on phones and 24px from 768px. Content max width `--wrap` is 1240px.
- Radius: `--r-sm` 6 (small buttons) · `--r-md` 10 (buttons, inputs, tables) · `--r-lg` 14 (cards, chat) · 18–20 (app frame, slides) · `--r-pill` (chips, quick replies).
- Shadow: `--shadow-1` resting cards · `--shadow-2` hover and chat · `--shadow-3` menus and popovers.

## 5. Navigation

There is one sticky top bar (`components/Nav.tsx`, 56px, solid `--bg`; no `backdrop-filter`, because it would trap the fixed mobile menu). It holds the wordmark, four groups and the language toggle. On screens 960px and wider each group is a click dropdown that closes on Escape, an outside click or a route change. Below 960px there is a **Menu** button that opens a full-screen list with 48px rows. `NAV_GROUPS` is the single source of truth for the nav and the home-page route index.

| Group | Routes |
|---|---|
| Demo · ডেমো | `/demo-user`, `/demo-admin`, `/admin`, `/app` |
| Studio · স্টুডিও | `/studio`, `/studio/live`, `/content`, `/payments`, `/courier`, `/resellers` |
| Governance · গভর্ন্যান্স | `/audit`, `/data`, `/security`, `/architecture`, `/documentation`, `/prompt` |
| Pitch · পিচ | `/presentation`, `/pitchdeck` |

A skip link ("Skip to content" → `#main`) is the first focusable element.

## 6. Components

- **Button** (`.btn`): one primary (filled accent), plus `.secondary` (white with accent text), `.ghost` and `.danger`. Sizes `.small` (32px) and default (40px); `.large` (50px) is for story pages. Hover darkens and active presses by 1px. A disabled button greys out **and** its reason is shown next to it (for example "Approve disabled: …").
- **Status chip** (`.chip` + `green|amber|red|blue`): always text plus colour, never colour alone. Coloured chips get a leading dot.
  - green = ready / paid / in stock
  - amber = waiting / unpaid / low
  - red = blocked / out of stock / needs review
  - blue = Live AI / KB refs / info
  - plain = Rules / sample / neutral

  Chips wrap below 560px.
- **Chat bubble** (`.bubble`):
  - buyer: accent fill, right-aligned, tail bottom-right
  - assistant: white with border, left
  - seller: info-soft, left

  Every non-buyer bubble carries a mode badge (Live AI / Rules / Seller) plus the agent name in `.meta`. Text is `pre-wrap` with `overflow-wrap: anywhere`.
- **Draft card** (Order draft panel):
  - Header: title, then a status chip with the revision.
  - Then a line table (SKU select, qty, stock chip, source message, remove).
  - Changed rows get `.changed` (yellow tint plus an amber left bar).
  - Then the zone select with its source, the subtotal line, and `.total-line` for the total.
  - Then the approve button and the blocker notice.
  - A stale revision shows an error notice with **Load latest**.
- **Table** (`.table-wrap > table`): bordered and rounded, scrolls on its own, never the page. Heads are uppercase 12px on `--surface-2`, rows highlight on hover, numbers are tabular.
- **Card** (`.card`): white, 1px line, `--r-lg`, `--s-5` padding. `.card-head` puts the title and chip on one row. A linked card lifts 2px on hover. Cards nest at most two levels deep.
- **Notice** (`.notice`, `.error`, `.ok`): inline status and validation, with `role="status"` where it updates.
- **Workbench grid** (`.wb`): one column below 1040px; from 1040px, `250px | 1fr | 1.15fr`. Every child has `min-width: 0` and inbox previews use `.truncate`. This stops long messages pushing columns over each other.

## 7. Motion and accessibility

- Transitions run 0.1–0.15s on colour, border, shadow and transform only (never `all`). There is no scroll or entrance animation in the product app. `prefers-reduced-motion` turns transitions off.
- Focus: `:focus-visible` gives a 3px blue ring; inputs get a border plus a 3px glow. Tap targets are at least 40px (48px in the mobile menu).
- Each page has exactly one `h1`, and headings go down one level at a time. Icon-only buttons carry an `aria-label`.

## 8. Language and numbers

- Every UI string has an English and a Bangla form; components pick one with `lang` from `useWorkspace()`.
- Numbers go through `components/i18n.ts`: `num()` and `money()` give `৳১,৭০০` in Bangla and `BDT 1,700` in English. `dateTime()` uses `Intl.DateTimeFormat` (24-hour in Bangla). `statusLabel()` translates status values. SKU codes, refs and trace IDs are never translated.
- Text generated in code (briefs, blockers) passes through `localizeText()`; buyer messages and agent replies are shown as written.

## 9. Destructive actions

There is no `window.confirm()`. Use `ConfirmButton`: the first click shows the question inline with a red **Yes, …** button and **Cancel**. Focus moves to Cancel, Escape closes it, and focus returns to the trigger.
