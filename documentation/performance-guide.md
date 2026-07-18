# Performance Guide

**Status: Authored 2026-07-17** against the shipped build. Budgets are for the landing page on throttled mobile (Lighthouse "Moto G Power" class).

## Current architecture decisions (why the build looks like this)

- **Route-level code splitting** — only the landing page is in the main chunk; the 6 other pages (`React.lazy` in `App.jsx`) load on first visit. Landing sections are deliberately **eager**: hash-scroll, scrollspy, and the ambient canvas assume sections exist in the DOM at load. Do not lazy-mount home sections (seo-solution-design.md §8 explains the regression trifecta).
- **Self-hosted variable font** — one 27 KB latin woff2 (+ 21 KB latin-ext for ₹), preloaded, `font-display: swap`, same-origin. Replaced 9 discrete Google Fonts weights and two third-party origins; also renders the design system's in-between weights (`font-[280]`, `font-[680]`) exactly.
- **Images** — WebP everywhere user-facing (Sharp q92 pipeline, see asset-pipeline.md); `loading="lazy"` on demo-loop images; gallery/audio served unhashed from `public/` with a 1-day cache (vercel.json).
- **Framer Motion stays in the main chunk** — the hero animates in the first frame; splitting it is negative-value.
- **Canvas over DOM** for particle systems (WeaveParticles, AmbientCanvas) — no DOM-node animation storms.

## Budgets (check before merging performance-relevant changes)

| Metric | Budget |
|---|---|
| Main JS chunk (raw) | ≤ 500 KB (measured 463 KB post-split on 2026-07-17; was 634 KB before) |
| LCP (mobile, throttled) | < 2.5 s |
| CLS | < 0.1 |
| New runtime dependency | Needs a reason a few lines can't cover |

## How to measure

`npm run build` prints chunk sizes. For CWV: Chrome DevTools → Lighthouse → Mobile on a production build (`npx vite preview`). After launch, prefer field data (Search Console CWV report) over lab runs.
