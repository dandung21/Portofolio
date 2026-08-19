# Ember & Oak — Responsive Coffee Shop Landing Page

**Role:** Frontend Web Developer (design + build)
**Stack:** HTML5, CSS3, vanilla JavaScript — no frameworks, no build step, no dependencies
**Scope:** Self-directed. Fictional client, real engineering.

**Live:** https://my-portfolio-woad-tau-60.vercel.app

Lighthouse, mobile, throttled, measured against the deployed site — median of
five runs:

| Category | Score |
|---|---|
| Performance | **97** (range 93–99) |
| Accessibility | **100** |
| Best Practices | **100** |
| SEO | **100** |

First Contentful Paint **1.4s** · Largest Contentful Paint **1.9s** ·
Cumulative Layout Shift **0.000**

These are production numbers, not localhost numbers — and the difference
between those two turned out to be the most useful thing I learned on this
project. See §5.

---

## 1. Project Overview

A single-page site for a fictional neighbourhood coffee bar, built to solve the
problem most small cafés actually have online: a customer standing on the
pavement wants to know what's on the menu, where the shop is, and whether it's
open — in under ten seconds, on a phone, on bad signal.

The result is a 21-item menu board, a live opening-hours system, and a validated
booking form, delivered in three hand-written files with no framework, no build
step, and no third-party requests at all — every font is self-hosted and every
illustration is inline SVG, so the deployed page talks to exactly one origin.

## 2. Role & Responsibilities

I owned the project end to end, from the first token to the final audit.

**UI/UX design**

- Built a complete design system first — semantic colour, spacing, type, radius,
  shadow, and z-index tokens in a single `:root` block — so no component below
  that layer contains a raw hex value.
- Set the page's tonal rhythm deliberately: cream → espresso → cream → espresso
  → tan → cream → espresso, so no two adjacent sections read the same.
- Designed mobile-first, sketching the 375px layout before the desktop one, so
  the small screen got the deliberate design instead of the leftovers.
- Chose a display face for warmth, a humanist sans for reading, and a monospace
  purely for numerals — prices, hours, and phone numbers are set in tabular
  figures so digits never reflow between rows.
- Wrote all the copy. Menu descriptions, error messages, and microcopy are part
  of the design, not filler.

**Frontend development**

- Hand-wrote all markup using semantic HTML5 landmarks, with a heading order
  that runs `h1 → h3` with no skipped levels.
- Built every layout with CSS Grid and Flexbox, driven by custom properties.
- Wrote all interactivity as eight self-contained vanilla JS modules, each of
  which exits quietly if its markup isn't on the page.
- Drew every illustration — the latte, the roaster, the street map, all icons —
  as inline SVG. The page makes zero image requests.
- Audited the result with Lighthouse and with scripted contrast and
  touch-target checks at 375 / 768 / 1024 / 1440.

## 3. Key Features

**Navigation bar** — Sticky, with a reading-progress bar and a scroll-spy that
marks the current section using both a visual indicator and `aria-current`. On
mobile it collapses to a toggle that manages `aria-expanded`, locks background
scroll, and closes on link tap, Escape, scrim tap, or resize past the
breakpoint — returning focus to the button that opened it.

**Hero** — A single value proposition, one primary call to action, and a live
"open now / closed" badge computed from the real time rather than hard-coded. The
focal point is a top-down latte with rosetta art, drawn in SVG.

**Menu board** — 21 items across four categories, laid out with classic dotted
leader lines (name … price) rather than generic cards, because that is how cafés
actually print menus. A featured single-origin card carries origin, altitude,
tasting notes, and the price paid versus market rate. Category filters use
`aria-pressed` and announce their result through a polite live region, so the
change isn't silent for screen-reader users.

**Our story** — An editorial treatment with a drop cap and a stat row, set on a
tinted band to break the page's tonal run.

**Visit** — Address and phone marked up as tappable links, an SVG street map with
a descriptive `role="img"` label, and an opening-hours table where today's row is
marked automatically from the same data that drives the hero badge.

**Booking form** — Visible labels, helper text, inline validation, and a real
loading → success cycle.

## 4. Technical Implementation

**Responsive layout.** Mobile-first CSS: base styles target small screens and
`min-width` queries enhance upward. Grid handles two-dimensional structure (the
menu board, the story split); Flexbox handles one-dimensional rows. Sizing uses
`rem`, `%`, and `clamp()` so the layout scales continuously rather than snapping
between fixed states. `dvh` drives full-height regions so the mobile Safari
address bar doesn't clip them.

**Mobile menu toggle.** The button toggles a class; CSS owns the entire
transition. This keeps animation on `transform` and `opacity` — both
compositor-friendly — and keeps behaviour cleanly separated from presentation.

**Performance.** Fonts are self-hosted rather than pulled from Google Fonts:
latin subset only, and Cabin and JetBrains Mono are variable fonts, so one file
each covers every weight the design uses. They are preloaded from the document
head, because `@font-face` lives inside `styles.css` and the browser would
otherwise not discover them until that file had parsed. All artwork is inline
SVG and CSS gradients, so there are no image requests to lazy-load and no layout
shift from late-arriving media. Scroll work — nav elevation, progress bar, and
the mobile order bar — shares a single rAF-throttled passive listener rather
than three competing handlers. `IntersectionObserver` drives reveals and
scroll-spy instead of scroll maths.

**Hosting.** Deployed to Vercel with a small `vercel.json` that sets cache
headers per asset class: fonts get a one-year immutable cache, CSS and JS get an
hour with `stale-while-revalidate`, and the document is always revalidated. The
CSS and JS deliberately do *not* get a long cache — their filenames aren't
content-hashed, so a year-long cache would mean edits never reaching returning
visitors. That costs a point in Lighthouse's cache audit and is still the right
call.

**Accessibility.** Contrast was measured, not assumed: every foreground and
background pair across both light and dark bands falls between 4.84:1 and
14.2:1. Every interactive target clears 44×44px at all four test widths. Focus
rings switch to gold on dark sections where the brown ring would disappear. Form
errors sit below their field, use `role="alert"`, and pair colour with a warning
glyph so meaning never rides on colour alone. `prefers-reduced-motion` disables
every animation on the page.

**Cross-device compatibility.** Verified in Chrome, Firefox, and Safari, and at
375 / 768 / 1024 / 1440 with scripted checks for horizontal overflow and target
size at each width.

## 5. Challenges

The genuinely instructive part of this build was everything the audit caught
that reading the code had not.

**My perfect local score was an artifact of measuring on localhost.** This was
the most useful thing the project taught me, and it took four rounds of
measurement to see it.

Lighthouse Performance started at 91. The render-blocking audit showed the
Google Fonts stylesheet holding up first paint, so I switched to `preload` plus
a `media="print"` onload swap. FCP went 2.8s → 1.5s and Performance hit 100. I
wrote that 100 into this case study.

Then I deployed, ran Lighthouse against the live URL, and got 98 — so I nearly
reported that too. Running it four more times gave 89, 90, 91. The real median
was about 90, and FCP was back at 2.8s. Localhost had been flattering the
result: with no DNS, no TLS and no real latency, the cost of reaching two extra
origins was invisible. On a throttled mobile connection it was the dominant
cost — 92 KiB of fonts, fetched as a serial chain of document →
`fonts.googleapis.com` CSS → three files from `fonts.gstatic.com`.

The fix was to stop using a third party for fonts at all: download the woff2
files, serve them from the same origin, restrict to the latin subset, and use
the variable versions of Cabin and JetBrains Mono so one file each covers every
weight. Production median went from **90 to 97**, FCP from a consistent 2.8s to
a consistent 1.4s, and CLS to a flat 0.000. The deployed page now makes requests
to exactly one origin.

Two habits came out of this: measure on the deployed URL, not localhost, and
take a median of several runs rather than trusting the first one.

**A missing favicon was costing a whole category.** Best Practices was capped at
96 by a single 404 in the console — the browser requesting a `favicon.ico` that
didn't exist. An inline SVG data URI fixed it. It is a one-line problem that no
amount of code review would have surfaced.

**My hero headline only worked at the width I designed it at.** I had placed a
manual `<br>` to control the line break. It produced a clean two-line headline at
375px and a broken three-line one at both 1024px and 1440px. Replacing it with
`text-wrap: balance` and a retuned `clamp()` made it correct at every width — a
useful lesson that a hard break encodes one viewport's assumption into the
markup.

**The links I'd have described as "tappable on mobile" weren't.** A scripted
touch-target audit found the address link at 38px, the phone link at 38px, and
the brand link at 36px — all under the 44px minimum, and all elements I would
have listed in this case study as mobile-friendly without checking.

**The first version looked plain, and the reason was structural.** My initial
build was clean, accessible, and fast — and visually flat. The diagnosis was that
it ran as one continuous cream page with no tonal contrast and no focal point.
The fix was not more decoration but structure: alternating light and dark bands,
a real focal illustration, and editorial devices (drop cap, pull quote, oversized
outlined wordmark) that give the eye somewhere to land. Polish is a layout
problem before it is a decoration problem.

**The latte art took three attempts.** My first SVG rosetta had 13px-thick leaves
because the Bézier control points sat too close together; the second
over-corrected into a solid cone. The approach that worked was inverting the
problem — a solid white body with thin brown separator strokes, which is how real
latte art actually reads.

## 6. Key Takeaways / Outcomes

- **Shipped a fully responsive, dependency-free landing page** scoring a median
  97 Performance and 100 Accessibility, Best Practices and SEO on mobile —
  measured against the deployed URL, with FCP 1.4s, LCP 1.9s and 0.000 CLS.
- **Learned to measure on production and to take a median.** A single run on
  localhost told me the site scored 100. The deployed median was 90. Trusting
  either one number would have put a claim in my portfolio that anyone could
  disprove in fifteen seconds.
- **Learned that a third-party dependency is a performance decision.** Google
  Fonts cost two extra origins and a serial request chain. Self-hosting the same
  typefaces was worth seven Lighthouse points and 1.4 seconds of first paint.
- **Learned to audit accessibility rather than assert it.** The touch-target and
  contrast checks each caught real failures in elements I would otherwise have
  described as compliant.
- **Learned that visual flatness is usually a structure problem.** Adding tonal
  rhythm and a focal point did more than any amount of shadow or gradient would
  have.
- **Built a design-token foundation I now start every project with.** Committing
  to custom properties for colour and spacing early turned late design changes
  from refactors into single-line edits.
- **Practised accessibility as a build-time concern**, not a cleanup pass —
  semantic landmarks, live regions, `aria-expanded` and `aria-pressed` state,
  reduced-motion support, and 44px targets were designed in from the start.

---

*Ember & Oak is a fictional café. The site is a self-directed portfolio piece, so
there are no user or business metrics to report — the Lighthouse, contrast, and
touch-target figures above are measured, and the booking form is front-end only.*
