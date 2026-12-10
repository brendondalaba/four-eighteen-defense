@AGENTS.md

# four-eighteen-defense

Astro + Tailwind CSS v4 + TypeScript, scaffolded from bd-style.

## Before you change anything

- Code conventions: `docs/CODE_STYLE.md`. UI and color rules: `docs/DESIGN.md`. Read the relevant one first.
- UI uses role colors from `src/styles/tokens.css` (`bg-primary`, `text-muted-foreground`, ...). Never raw hex,
  never Tailwind palette colors, never `dark:` classes; tokens already handle light and dark.

## Workflow

- npm only. After changes, run `npm run check` (Biome lint + type check) and fix what it reports.
- `npm run format` applies Biome's safe fixes and formatting. Don't hand-format.
- Keep changes small and focused. Commit messages use Conventional Commits (`feat: ...`, `fix: ...`).
- Ask before adding a dependency; prefer the platform or a few lines of code.

## Project notes

- Client: 4:18 Defense, church security training. Tone: disciplined, tactical, faithful. Brand is black and white.
- Theme is **dark-first**: dark unless `data-theme="light"` (the OS setting is ignored). Extra tokens beyond bd-style:
  `inverse*` (band that flips against the page) and `overlay*` (text on photos, same in both themes).
- Fonts: `font-display` Barlow Condensed (uppercase headings/labels), `font-sans` Barlow, `font-serif` Cormorant
  Garamond (scripture; add `lining-nums` for "4:18"). Container is `max-w-6xl px-4 sm:px-6 lg:px-8`.
- Icons: heroicons 24/outline imported as SVG components. No other icon sets.
- Photos are AI-generated placeholders; keep the `photo` class (grayscale). Outstanding client items:
  `docs/CONTENT-TODO.md`.
- Live on Netlify (`netlify.toml`) at 418defense.com. The old Wix site was only a content starting point; no need to
  match its URLs. The contact form posts to `netlify/functions/inquiry.ts`, which files it on the client's Wix form
  (Wix handles storage and notification emails). Wix field keys are mapped in that function.
