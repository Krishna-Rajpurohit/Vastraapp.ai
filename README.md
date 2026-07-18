# VastraApp.ai

Marketing site for VastraApp.ai — an AI workforce platform for Indian textile
businesses. React 18 + Vite 5 + Tailwind 3 + Framer Motion SPA with scripted
interactive demos of each AI "employee". No backend; the only conversion action
is the Book-a-Demo phone CTA.

## Run it

```
npm install
npm run dev        # dev server on :3000
npm run build      # vite build + per-route HTML emitter (see below)
npm run preview    # serve dist/ locally
```

**`npm run build` is two steps** — `vite build`, then `scripts/generate-route-html.js`
writes a real `dist/<route>/index.html` per route with that page's title/meta/OG/JSON-LD
baked in (social scrapers don't run JS). Never deploy a plain `vite build` output.
Deployment specifics: [documentation/deployment-guide.md](documentation/deployment-guide.md).

## Routes

| URL | Page | What it is |
|---|---|---|
| `/` | `HomePage` | Continuous-scroll landing: Hero + 5 AI feature sections + Footer |
| `/ai-model-photoshoot` | `PhotoshootPage` | Feature landing page (+ steps/FAQ) |
| `/ai-model-photoshoot/studio` | `PhotoshootStudioPage` | Interactive photoshoot studio (new tab) |
| `/ai-mis-assistant` | `MISAssistantPage` | Feature landing page (+ steps/FAQ) |
| `/mis-assistant-demo` | `MISExperiencePage` | Full-screen interactive MIS demo |
| `/ai-data-entry-demo` | `DataEntryExperiencePage` | Full-screen data-entry demo |
| `/launch-assistant` | `LaunchAssistantPage` | Pre-launch placeholder (noindex) |

**Adding a route:** register it in `src/App.jsx` *and* `src/seo/seoConfig.js` —
the build emits per-route HTML only for configured paths; a missing entry means
the deep link 404s in production.

## Repository map

```
documentation/   The project's decision record — design bibles, frozen specs,
                 QA reports, SEO audit + solution design, operational guides
assets/          PNG masters + WebP derivatives (never served directly;
                 see documentation/asset-pipeline.md — one manual copy step!)
public/          Served verbatim: robots.txt, sitemap.xml, favicons, OG image,
                 fonts/, 404.html, gallery WebPs (assets/images-webp/)
scripts/         Sharp image-conversion scripts + generate-route-html.js
src/
  pages/         One thin component per route
  sections/      Full-page sections composed on pages (Hero, Photoshoot, …)
  components/    Feature component trees (hero/, photoshoot/, mis/, dataentry/,
                 calling/, imagesearch/, navigation/) + shared pieces
  seo/           seoConfig.js (single source of all metadata) + Seo.jsx
  content/       contact.js — the Book-Demo phone number, one place
  animations/    Named motion tokens + shared Framer variants
  utilities/     Hooks and helpers (FSM, smooth scroll, scrollspy, themes)
```

## Key documentation

- [project-lock.md](documentation/project-lock.md) — **frozen** spec for the photoshoot experience (the architecture chain behind it: architecture, frontend blueprint, motion/ui bibles, asset bibles)
- [design-system-audit.md](documentation/design-system-audit.md) — the living Design Bible: every shipped visual value, code-verified
- [light-theme-atmosphere-bible.md](documentation/light-theme-atmosphere-bible.md) — the light theme's ambient design system
- [seo-solution-design.md](documentation/seo-solution-design.md) — every SEO/perf decision on this repo, with rationale and status
- [deployment-guide.md](documentation/deployment-guide.md) · [asset-pipeline.md](documentation/asset-pipeline.md) · [accessibility-standards.md](documentation/accessibility-standards.md) · [performance-guide.md](documentation/performance-guide.md)
