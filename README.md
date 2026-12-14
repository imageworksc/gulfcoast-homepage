# Gulfcoast Boatworks – Homepage

Modernized homepage for **Gulfcoast Boatworks**, a boat repair company in Pinellas Park, FL.
It keeps the original site's look and feel: dark photo-driven sections, white logo, Onest and Inter type.

Static site (HTML, CSS and vanilla JS, no build step), published with GitHub Pages.

```
index.html               markup only (no inline styles or scripts, except JSON-LD)
assets/css/styles.css    numbered sections 1–18 (tokens → responsive → motion)
assets/js/main.js        numbered sections 1–17, one IIFE, const/let only
assets/img/              hero, logo, detail, gallery photos (optimized)
```

Run locally: `python3 -m http.server` then open http://localhost:8000

## Running inside Drupal

The page is built to be pasted into a Drupal "HTML code" field, following the same rules as
the other Drupal-hosted sites:

- **Wrapper.** Everything lives inside `<div class="field-html-code">`, the class Drupal gives the
  field. Element rules are scoped with `:where(.field-html-code)` so they never leak into the theme,
  and design tokens are declared on `:root, .field-html-code > *`.
- **No theme collisions.** The theme caps `#main` and `.section` at 1000px, so the page uses
  `#gc-main`, `.gc-section`, `.gc-wrap`, `#gc-nav`, `#gc-menu` and `#gc-footer`. Each top-level block
  carries `html-wrapper`. `#gc-main` clears floats (`display: flow-root`).
- **Theme guards.** Cropped images get `height: 100% !important` (the theme forces
  `img { height: auto !important }`), and list items in nav, main and footer reset the theme's
  20px `margin-bottom`.
- **Units.** `1rem = 10px` (`html { font-size: 62.5% }`). Above 1920px the root scales with the
  viewport, capped by its height, so 4K and 5K screens get a proportionally larger layout:
  `font-size: max(62.5%, min(0.520875vw, 0.9375vh))`.
- **No inline code.** No `style=""` attributes or inline handlers. JS only toggles classes
  (`open`, `scrolled`, `lit`, `in`, `gc-lock`, …) and sets custom properties
  (`--py` for the About parallax, `--cp` for the gallery progress bar).

## Responsive

| Breakpoint | Changes |
|---|---|
| > 1920px | root font scales (4K / 5K) |
| ≤ 1200px | tighter grids, service tags hidden |
| ≤ 1024px | hamburger menu, single-column layouts, floating call button, 44px touch targets |
| ≤ 820px  | tablet: stacked sections, smaller type |
| ≤ 560px  | phone: full-width buttons (min-height 5.6rem), wrapping labels |
| `hover: none` | no rolling labels |
| `prefers-reduced-motion` | animations off |

Tested at 390, 768, 1024, 1440, 1920, 2560, 3840 (4K) and 5120 (5K) px wide.

## Publishing

GitHub Pages caches CSS and JS for 10 minutes. `index.html` links them with `?v=<hash>`.
Bump the hash on every change, using the first 8 characters of
`cat assets/css/styles.css assets/js/main.js | shasum`.

Author: Sam Aponte
