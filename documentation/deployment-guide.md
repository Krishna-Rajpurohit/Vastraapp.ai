# Deployment Guide

**Status: Authored 2026-07-17.** How to ship VastraApp.ai correctly. Host: **Vercel** (assumed — any static host works; only the fallback/header syntax changes).

## The build

```
npm run build
```

runs `vite build` **and then** `scripts/generate-route-html.js`, which writes a real
`dist/<route>/index.html` for every route in `src/seo/seoConfig.js` with that page's
title, meta description, canonical, Open Graph/Twitter tags, and JSON-LD baked in.
Social scrapers don't execute JavaScript — these files are what make WhatsApp/LinkedIn
previews correct per page. **Never deploy a `dist/` produced by `vite build` alone.**

## Routing model (why there is no SPA rewrite)

- Every known route is a physical file → served directly, correct head, HTTP 200.
- Unknown paths are **not** rewritten to the app → the host serves `public/404.html`
  with a real 404 status (no soft-404 pollution). The in-app `<Route path="*">`
  covers client-side navigation misses only.
- Consequence: **a route added to `App.jsx` but not `seoConfig.js` will 404 on
  direct visits in production.** Always register new routes in both places.

## Domain & canonical

- Production origin: `https://vastraapp.ai` — defined once as `SITE_ORIGIN` in
  `src/seo/seoConfig.js`, repeated as literals in `public/robots.txt` and
  `public/sitemap.xml`. Change all three together if the domain ever changes.
- At the host, enforce one canonical host (apex, no `www` — or flip it, but pick one)
  with a 301, and HTTPS only.

## vercel.json (already in repo)

- `trailingSlash: false` — `/ai-model-photoshoot/` 308s to the canonical no-slash URL.
- Hashed `/assets/*` → `Cache-Control: immutable, 1 year`; unhashed
  `/assets/images-webp/*` and `/assets/audio/*` → 1 day (they are not content-hashed —
  a replaced gallery image can take up to a day to propagate).
- Security headers: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
  HSTS. CSP is deliberately deferred (framer-motion needs `style-src 'unsafe-inline'`;
  design it when there's time to test, not by default).

## Launch checklist (once, at first deploy)

1. Point the domain, confirm HTTPS + canonical host redirect.
2. `curl -I` every sitemap URL → 200; a garbage path → 404.
3. Share `/` and `/ai-model-photoshoot` to WhatsApp → correct per-page preview card.
4. Google Search Console: verify the domain (DNS TXT), submit `sitemap.xml`.
   Bing Webmaster Tools: import from GSC.
5. Analytics: not yet installed — decision pending (recommendation: Plausible,
   cookieless, no consent banner; track `tel:` clicks + demo launches).
6. `/launch-assistant` is `noindex` by design (placeholder page). Flip its `robots`
   entry in `seoConfig.js` when the real product page ships.
