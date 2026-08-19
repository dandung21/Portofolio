# Mohamad Dandung Sadat — portfolio

Personal portfolio and project work. Hand-written HTML, CSS and vanilla
JavaScript — no framework, no build step, no dependencies, and no third-party
requests at runtime.

**Live:** https://my-portfolio-woad-tau-60.vercel.app

## Routes

| URL | Page |
|---|---|
| `/` | Portfolio homepage |
| `/ember-oak` | Ember & Oak — coffee shop landing page |
| `/ember-oak/case-study` | Case study for the above |

## Lighthouse

Mobile, throttled, measured against the deployed URL:

| Page | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| `/` | 99 | 100 | 100 | 100 |
| `/ember-oak` | 99 | 100 | 100 | 100 |
| `/ember-oak/case-study` | 100 | 100 | 100 | 100 |

The coffee site's performance figure is a median of five runs (range 93–99);
FCP 1.4s, LCP 1.9s, CLS 0.000.

## Layout

```
├── index.html          portfolio homepage
├── portfolio.css       homepage design system (own identity)
├── ember-oak/
│   ├── index.html      coffee shop landing page
│   └── case-study.html case study
├── styles.css          Ember & Oak design system + @font-face
├── case-study.css      case study layout (extends styles.css)
├── script.js           Ember & Oak behaviour — 8 self-contained modules
├── fonts/              self-hosted woff2, latin subset
└── vercel.json         cache headers, clean URLs, redirects
```

Two design systems live here on purpose. `portfolio.css` is the personal
identity — paper white, cobalt, mono labels. `styles.css` is the Ember & Oak
brand — warm brown and espresso. A project's palette shouldn't become the
portfolio's palette. They share only the font files, so the second system costs
no extra bytes.

## Notes on the build

- **Fonts are self-hosted**, latin subset, variable where available (Cabin and
  JetBrains Mono are one file each across their whole weight range). The
  deployed site contacts exactly one origin. See §5 of the case study for why
  this mattered — it was worth seven Lighthouse points.
- **All artwork is inline SVG or CSS gradients.** No image requests, so nothing
  to lazy-load and no layout shift from late-arriving media.
- **Every colour, space, radius, shadow and z-index is a custom property.** No
  raw hex below the token layer.
- **Contrast is measured, not assumed** — every foreground/background pair
  across light and dark bands sits between 4.84:1 and 14.2:1.
- **Every interactive target clears 44×44px**, verified at 375 / 768 / 1024 /
  1440.
- `prefers-reduced-motion` disables every animation on every page.

## Run locally

```bash
python -m http.server 5178
```

Then open `http://localhost:5178`. Nothing needs a build step.

## Deploy

Pushing to `main` deploys to production automatically — the Vercel project is
connected to this repository. Pull requests get their own preview URL.

To deploy by hand instead (bypasses Git):

```bash
npx vercel --prod
```

`vercel.json` sets `cleanUrls`, a redirect from the old `/case-study` path, and
cache headers per asset class: fonts one year immutable, CSS and JS one hour
with `stale-while-revalidate`, documents always revalidated. CSS and JS
deliberately don't get a long cache — their filenames aren't content-hashed, so
a year-long cache would stop edits reaching returning visitors.

## Known limitations

- The Ember & Oak booking form has no backend; `sendMessage()` in `script.js`
  simulates the request. Point it at a real endpoint to make it live.
- Light theme only. The token structure would make a dark mode straightforward.
- Ember & Oak is a fictional café, built as a portfolio piece.
