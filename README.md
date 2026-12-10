# 4:18 Defense

Marketing site for 4:18 Defense, a church security training company. Astro + Tailwind CSS v4, scaffolded from
bd-style. Deployed on Netlify.

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # Biome + astro check
npm run build    # static output in dist/
```

## Structure

| Path | What |
| --- | --- |
| `src/pages/` | One file per page. `netlify.toml` keeps one old Wix URL working: `/blank` → `/mission` (301). |
| `src/data/` | Site config, nav, and the program content (sessions, formats, pillars) shared across pages. |
| `src/components/` | Header, footer, buttons, hero, CTA band, form field, threat-level meter. |
| `src/styles/tokens.css` | Black-and-white, dark-first theme tokens. The only place colors live. |
| `src/assets/brand/` | Logo SVGs used in the site (`fill="currentColor"`, so they follow the theme). |
| `src/assets/images/` | Placeholder photos from the old site. See `docs/CONTENT-TODO.md`. |
| `brand/` | Logo files for the client: SVG and 2000px PNG in black and white, plus the generator scripts. |
| `scripts/contrast.mjs` | `npm run contrast` checks every token pair for WCAG contrast; `-- --write` updates the table in `docs/DESIGN.md`. |
| `public/` | Favicons, home-screen icons and `site.webmanifest`, generated from the logo mark by `brand/source/build-icons.mjs`. |

## Brand

- **Colors:** black and white only (pure neutrals). Dark theme by default; visitors can switch to light.
- **Type:** Barlow Condensed (headings, labels), Barlow (body), Cormorant Garamond (scripture and "4:18").
- **Icons:** [Heroicons](https://heroicons.com), 24px outline, imported as SVG components:
  `import ShieldCheck from "heroicons/24/outline/shield-check.svg";`

## Contact form

The form on `/contact-us` posts to a Netlify Function, `netlify/functions/inquiry.ts` (served at `/api/inquiry`). It
checks the fields and the honeypot, then creates a submission on the client's Wix form through the Wix Forms API, so
inquiries show up in the Wix dashboard and Wix's own notification emails go out. Success goes to `/contact-us/thanks`;
with JavaScript, errors show inline on the form (without it, `/contact-us/error`).

Netlify environment variables: `WIX_API_KEY`, `WIX_SITE_ID`, `WIX_FORM_ID`. The API key needs **Wix Forms** site
permissions (basic permissions alone get a 403); after changing a variable, redeploy so the function picks it up. If a
field is added or renamed on the Wix form, update the field-key map at the top of the function. The phone field takes
US numbers only and is sent to Wix as `555-555-5555`. Failures are logged in Netlify under Logs → Functions →
inquiry.
