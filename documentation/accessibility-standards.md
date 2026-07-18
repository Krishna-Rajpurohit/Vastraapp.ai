# Accessibility Standards

**Status: Authored 2026-07-17** against what is actually shipped. Target: WCAG 2.1 AA.

## What the site already does (verified in source)

- **Reduced motion** — `usePrefersReducedMotion` (one shared OS listener) gates every heavy animation; `smoothScroll` jumps instantly under reduced motion.
- **Heading outline** — exactly one `h1` per page (`AIEmployeeTitle` defaults to `h2`; dedicated pages pass `titleAs="h1"` — see seo-solution-design.md §6).
- **Landmarks** — `<main id="main-content">`, `<nav aria-label>` ×2, `<footer aria-label>`, `<section>` per feature.
- **Skip link** — first focusable element, jumps to `#main-content` (index.css `.skip-link`).
- **Route-change focus** — `ScrollManager` moves focus to `main` on SPA navigation so the new page (announced via the `<Seo>` title change) is perceivable to screen readers.
- **Charts** — every MIS chart has a screen-reader table twin (`ChartCard`); values are never conveyed by color alone (direct labels, status words).
- **Images** — meaningful images carry descriptive alt (products, gallery, showcase); decorative art is `aria-hidden` / `alt=""`.

## Rules for new work

1. Every interactive element is reachable and operable by keyboard; visible focus is never removed without a replacement.
2. New sections keep the one-`h1` rule: sections use `AIEmployeeTitle` defaults; only a dedicated page's hero passes `h1`.
3. New data visualizations follow the ChartCard pattern: SR table twin + value labels, color never the sole channel.
4. Animations added anywhere must check `usePrefersReducedMotion`.
5. Contrast: text on glass surfaces must pass 4.5:1 in **both** themes — check the light theme especially (`--text-secondary` on `--surface`).

## Known gaps (accepted, revisit on touch)

- `<details>`-based FAQ (FeatureDetails) relies on native disclosure semantics — fine, but if it's ever restyled into a custom accordion, add `aria-expanded` handling.
- No automated a11y test runs in CI (there is no CI). Run axe DevTools manually on changed pages.
