# Design system

The 4:18 Defense look: black and white, dark-first, uppercase condensed headings, sharp corners. Built on the bd-style
token system; every color, font and radius lives in `src/styles/tokens.css` (fonts are loaded in
`src/styles/global.css`).

## Rules

1. **Use role colors only:** `bg-primary`, `text-muted-foreground`, `border-border`, and so on. Never raw hex/oklch
   in components and never Tailwind palette colors (`bg-blue-600`, `text-gray-500`).
2. **Don't write `dark:` classes.** Each token already holds its light and dark value, so `bg-surface` is right in
   both themes. If something truly differs by theme, add a token instead. The `dark:` variant exists for rare
   escape hatches (the theme toggle's sun/moon icons are the only use).
3. **Pair every fill with its `-foreground`:** text on `bg-primary` is `text-primary-foreground`, on `bg-inverse`
   it's `text-inverse-foreground`, on a photo it's `text-overlay-foreground`.
4. **Change colors in `tokens.css` only.** If you're tempted to override a color in a component, the token set is
   missing something.

## Theme

The site is **dark by default**. It switches to light only when `data-theme="light"` is set on `<html>`, which the
theme toggle does and remembers in `localStorage`. The OS preference is ignored on purpose: black is the brand. An
inline script in `BaseLayout.astro` applies the saved choice before first paint, so there's no flash.

## Color roles

The palette is pure neutrals (chroma 0). Color appears only in the status tokens, which are used only for form
feedback.

| Token | Use for |
| --- | --- |
| `background` / `foreground` | Page background and body text |
| `surface` / `surface-foreground` | Cards, panels, alternating page bands (sit on top of `background`) |
| `muted` / `muted-foreground` | Subtle fills; secondary text, captions, eyebrows, placeholders |
| `border` | Dividers, card outlines (decorative; applied to all elements by default) |
| `input` | Form-control borders (meets 3:1 non-text contrast) |
| `ring` | Focus outlines (applied to `:focus-visible` globally) |
| `primary` / `primary-foreground` | Main call to action: white on the dark site, black on light |
| `secondary` / `secondary-foreground` | Quiet controls |
| `accent` / `accent-foreground` | Hover backgrounds for ghost and outline controls |
| `inverse` / `inverse-foreground` / `inverse-muted-foreground` | A band that flips against the page (`CtaBand`): white on the dark site, black on light |
| `overlay` / `overlay-foreground` / `overlay-muted-foreground` | Scrims and text on top of photos. The same in both themes, because photos are always dark |
| `success` / `warning` / `danger` (+ `-foreground`) | Form validation and status messages |

Checked contrast (WCAG 2.x):

<!-- contrast:start -->
| Pair | Light | Dark |
| --- | --- | --- |
| foreground on background | 18.59 | 18.44 |
| foreground on surface | 19.41 | 17.53 |
| muted-foreground on background | 6.83 | 8.72 |
| muted-foreground on muted | 6.25 | 7.85 |
| muted-foreground on surface | 7.13 | 8.29 |
| primary-foreground on primary | 18.59 | 18.44 |
| secondary-foreground on secondary | 15.30 | 14.22 |
| accent-foreground on accent | 15.32 | 14.25 |
| inverse-foreground on inverse | 18.44 | 18.44 |
| inverse-muted-foreground on inverse | 9.37 | 7.76 |
| overlay-foreground on overlay | 19.44 | 19.44 |
| overlay-muted-foreground on overlay | 12.60 | 12.60 |
| success-foreground on success | 4.98 | 7.99 |
| warning-foreground on warning | 7.06 | 9.17 |
| danger-foreground on danger | 5.15 | 6.57 |
| danger (as error text) on background | 5.15 | 6.98 |
| input border on background | 3.49 | 3.65 |
| focus ring on background | 18.59 | 18.44 |
<!-- contrast:end -->

Text needs ≥ 4.5, borders and focus rings ≥ 3. Don't edit this table by hand: `npm run contrast -- --write` checks
every pair against `tokens.css` and regenerates it (`npm run contrast` alone just checks). The pairs are listed in
`scripts/contrast.mjs`. Overlay pairs assume a solid scrim; on photos, keep the gradient scrims `PageHero` uses.

Outside CSS, two places repeat the background colors as hex, because they can't read tokens: the `theme-color` meta
tag in `BaseLayout.astro` and the icon background in `brand/source/build-icons.mjs`.

## Typography

| Font | Utility | Use for |
| --- | --- | --- |
| Barlow Condensed (500/600/700) | `font-display` | Headings, eyebrows, nav, buttons, labels. Always uppercase |
| Barlow (400/500/600) | `font-sans` (default) | Body and UI text |
| Cormorant Garamond (500/600, 500 italic) | `font-serif` | Scripture, historical quotes, the "4:18" numerals (add `lining-nums`) |

| Role | Classes |
| --- | --- |
| Home hero | `font-display font-bold text-6xl uppercase leading-[0.88] tracking-tight sm:text-8xl` |
| Page hero (h1) | `font-display font-bold text-5xl uppercase leading-[0.92] tracking-tight sm:text-7xl` |
| Section (h2) | `font-display font-bold text-4xl uppercase leading-[0.95] tracking-tight sm:text-5xl` (use `SectionHeading`) |
| Card title (h3) | `font-display font-bold text-2xl`–`text-3xl uppercase tracking-tight` |
| Small label | `font-display font-semibold text-sm uppercase tracking-[0.2em] text-muted-foreground` |
| Eyebrow | `eyebrow` class (small label led by a short rule) |
| Lead paragraph | `text-lg leading-8 text-muted-foreground` |
| Body | `leading-7 text-muted-foreground` |
| Scripture | `font-serif italic text-3xl`–`text-4xl leading-snug` |

- Headings use `text-balance`. Keep long body text to `max-w-prose`.
- Tracking: `tracking-tight` on large headings, `tracking-[0.12em]` on buttons and nav, `tracking-[0.2em]` on small
  labels.

## Layout & spacing

- Page container: `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8`.
- Between page sections: `py-20 sm:py-28`. Alternate plain `background` bands with `border-y bg-surface` bands.
- Section heading to content: `mt-14` (`mt-16` before a long list).
- Cards: `rounded-xl border p-8`, `gap-4`–`gap-6` inside.
- Grid "tiles" with hairline dividers: `grid gap-px overflow-hidden rounded-xl border bg-border`, with each cell
  `bg-background` or `bg-surface`.
- Mobile-first: base styles for phones, then `sm:` / `md:` / `lg:`. The header switches to the full nav at `lg`.

## Shape & depth

- `--radius` is `0.375rem` (sharp = disciplined). The scale: `rounded-sm` 2px, `rounded-md` 4px (buttons, inputs),
  `rounded-lg` 6px, `rounded-xl` 10px (cards, photos).
- Use borders, not shadows. Depth comes from `surface` vs `background` and the hairline grids.

## Photos

- Every photo gets the `photo` class (grayscale, slight contrast boost). They're placeholders; see
  `CONTENT-TODO.md`.
- Photos behind text sit on `bg-overlay` at reduced opacity with an `overlay` gradient scrim, and text on them uses
  `overlay-*` tokens. Use `PageHero` for page heroes; set `focus` to control the crop.

## Components

| Component | What |
| --- | --- |
| `Button` | Link (`href`) or `<button>`. Variants: `primary`, `outline`, `ghost`, `overlay` / `overlay-outline` (on photos), `inverse` (on `CtaBand`). Sizes: `sm` (h-8), `default` (h-9), `lg` (h-11). Icons inside are `size-4` |
| `PageHero` | Photo hero with eyebrow, title, intro, and a slot for extra content. `emphasis="subject-right"` brightens the photo for a subject on the right |
| `SectionHeading` | Eyebrow + h2 + description, with a slot for a button |
| `CtaBand` | Inverse band with the "Request Training" button. Ends most pages |
| `Field` | Labelled input or textarea (`h-10`, `text-base md:text-sm` so iOS doesn't zoom) |
| `ThreatLevel` | Three-segment meter for a session's escalation level |

Icons are Heroicons 24/outline, imported as SVG components: `size-7`–`size-8` as card icons, `size-4` in buttons.

## Motion

- Short and subtle: `transition-colors duration-150` for hovers, ≤ 300ms for anything larger.
- Smooth scrolling is turned off under `prefers-reduced-motion`. Wrap any new non-essential animation in
  `motion-safe:`.
