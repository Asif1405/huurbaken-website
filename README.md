# Huurbaken website

Bilingual (Dutch / English) marketing + lead-capture site for the fictional company **Huurbaken**, which buys rented homes and buildings directly from owners. All data is test data.

- **Goal:** property owners leave their details via the form.
- **Pages:** `/nl/` and `/en/` (home with form, how it works, what we buy, why, FAQ), `/privacy/`, `/thanks/`. `/` redirects to the saved/browser language.
- **Language switch:** header button (NL/EN) links to the equivalent page; choice is remembered in `localStorage`. `hreflang` tags included.
- **Stack:** zero-dependency static site. `build.mjs` renders `src/content.mjs` (all copy, both languages) into `dist/`. Vanilla CSS/JS. Fonts: Fraunces + Inter (Google Fonts). No photos; illustration is inline SVG.
- **Form handling:** Netlify Forms (`data-netlify`, honeypot spam protection). Submissions appear in the Netlify dashboard (Forms) and can notify by email. On `localhost` the form simulates success and logs to the console.
- **Brand:** see [BRAND.md](BRAND.md) (logo files, colors, fonts).

## Run locally
```bash
node build.mjs
python3 -m http.server 4173 --directory dist   # open http://localhost:4173
```

## Deploy (Netlify, free)
1. Push this repo to GitHub.
2. Netlify → Add new site → Import from Git. Build command `node build.mjs`, publish dir `dist` (already in `netlify.toml`). HTTPS is automatic.
3. Set env var `SITE_URL` to the final URL (for canonical/hreflang/sitemap), redeploy.
4. Site settings → Forms → enable notifications to your email.

## Brand identity
- **Logo files:** [`public/assets/logo.svg`](public/assets/logo.svg) (light backgrounds), [`logo-white.svg`](public/assets/logo-white.svg) (dark backgrounds), favicon [`favicon.svg`](public/assets/favicon.svg). Concept: a house with an amber beacon on the roof (*huur* = rent, *baken* = beacon).
- **Colors:** Forest `#0F3D3E` (primary), Beacon `#E8A33D` (accent), Beacon dark `#C9821A`, Cream `#F7F3EA` (background), Sand `#EAE2D0`, Ink `#12201F` (text).
- **Fonts:** Fraunces (headings, wordmark) and Inter (body/UI), via Google Fonts.

Full details in [BRAND.md](BRAND.md).
