# VastraApp.ai — The Complete Engineering Handbook

> A frozen, read-only map of how this repository works. Written for a developer
> who has never seen the codebase, and for the owner learning software
> engineering from it. Nothing here changes the code — it only explains it.
>
> Where something is inferred rather than stated in the code, it is labelled
> **(inference)**.

---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Technology stack](#2-technology-stack)
3. [Project folder map](#3-project-folder-map)
4. [Every file documentation](#4-every-file-documentation)
5. [Component hierarchy](#5-component-hierarchy)
6. [Routing documentation](#6-routing-documentation)
7. [State management](#7-state-management)
8. [Hooks documentation](#8-hooks-documentation)
9. [Utility files](#9-utility-files)
10. [Animation system](#10-animation-system)
11. [Styling system](#11-styling-system)
12. [Assets](#12-assets)
13. [Data flow (walkthroughs)](#13-data-flow-walkthroughs)
14. [Imports graph](#14-imports-graph)
15. [Dependency graph](#15-dependency-graph)
16. [Build process](#16-build-process)
17. [Learning notes](#17-learning-notes)
18. [Story mode](#18-story-mode)
19. [Glossary](#19-glossary)
20. [Final architecture summary](#20-final-architecture-summary)

---

## 1. Project overview

### What this website is

**VastraApp.ai** is a marketing/product website for an **"AI Workforce for
textile businesses."** It presents six AI "employees" — each a specialist that
automates a repetitive part of running a textile trade (photoshoots, business
reporting, data entry, phone calls, image search, workflow planning) — and lets
a visitor *watch each one work* through richly animated, self-running demos.
The commercial goal is to get a textile-business owner to **book a live demo**
(delivered over WhatsApp / phone), so almost every scene ends in a call-to-action.

It is part of a larger company product called **VastraApp** (the parent site at
`vastraapp.com`, "digitizing India's textile trade"). The legal entity is
*Charmeuse Technologies Pvt. Ltd.*

### What problem it solves

For the *business* it markets: textile SMEs in India spend enormous manual
effort on cataloguing, reporting, order entry, customer calls, and lookups.
The site's promise is that AI specialists do that work.

For the *engineering* it demonstrates: it is a **premium, cinematic single-page
React application** where the product itself is the animation. There is no
real AI backend on this site — every "AI" is a carefully choreographed
front-end simulation (finite-state machines, timed phase clocks, canned data).
The engineering problem the code actually solves is *making pre-scripted
sequences feel alive, responsive, and trustworthy*, while staying fast,
accessible, and SEO-visible for a JavaScript app.

### Overall architecture

- **Client-side React SPA** built with **Vite**, using **React Router** for
  navigation and **Framer Motion** for animation.
- **No application backend.** All "data" is static JavaScript modules bundled
  at build time. The one real outbound action — booking a demo — is delivered
  by opening a **pre-filled WhatsApp link** (`wa.me/...`) or a `tel:` link.
  No server, no database, no API calls at runtime.
- **Static hosting** (Vercel, per `vercel.json`). A **post-build Node script**
  emits a real `index.html` per route so social scrapers and crawlers (which
  don't run JS) still see correct metadata.
- **Two kinds of pages:**
  1. The **landing page** (`/`) — a long, continuously scrolling sequence of
     "showcase" sections, one per AI specialist, each with an embedded
     self-running mini-demo.
  2. **Dedicated feature pages and full-screen interactive experiences**
     (`/ai-model-photoshoot`, `/ai-model-photoshoot/studio`, `/ai-mis-assistant`,
     `/mis-assistant-demo`, `/ai-data-entry-demo`, …) — the "click to try it"
     destinations, opened in new tabs.

### Frontend architecture

Layered, from outermost to innermost:

```
index.html  →  main.jsx  →  <BrowserRouter> → <App>
                                              ├── <BookingProvider>  (global modal context)
                                              ├── <AmbientCanvas>     (fixed background light rig)
                                              ├── <ScrollManager>     (route/hash scroll behaviour)
                                              ├── <Seo>               (runtime <head> updates)
                                              ├── <Navbar>
                                              └── <main> → <Routes>   (lazy-loaded pages)
```

Each **page** composes **sections** (`src/sections/*`). Each **section**
composes **components** (`src/components/<feature>/*`). Cross-cutting behaviour
lives in **hooks/utilities** (`src/utilities/*`), animation constants in
`src/animations/*`, and *all* visual styling flows through **CSS custom
properties (design tokens)** defined in `src/index.css` plus Tailwind utility
classes.

### Is there a backend?

**No runtime backend.** The only build-time "server" work is the Node scripts
in `scripts/` (SEO HTML emission and image optimization). The only runtime
network egress is: loading bundled assets, and the user-initiated WhatsApp /
`tel:` / social links.

### API structure

There is **no internal HTTP API**. The closest thing to "APIs" are:

- **Module APIs** — data files export typed constants and resolver functions
  (`resolveAssetPath.js`, `imageSearchData.js`, `misData.js`, `contact.js`).
- **The WhatsApp hand-off** — `buildWhatsappBookingUrl()` in
  `src/content/contact.js` composes a `https://wa.me/<number>?text=...` URL.
- **schema.org JSON-LD** — emitted into route HTML for search engines.

### Build system

**Vite 5** with `@vitejs/plugin-react`. `npm run build` runs `vite build`
followed by `node scripts/generate-route-html.js` (per-route static HTML).
**Tailwind CSS 3** (+ PostCSS + autoprefixer) processes utility classes.
Images are pre-optimized to WebP by standalone `sharp` scripts.

### Routing system

**React Router v6** (`BrowserRouter`, `Routes`, `Route`). Route-level **code
splitting** via `React.lazy` — only the landing page ships in the main chunk;
every other page loads on first visit. A custom `ScrollManager` handles
scroll-reset, hash smooth-scroll, and focus management on navigation.

### Rendering method

**Client-side rendering (CSR).** There is no SSR/SSG of the React tree itself.
Instead, first-paint SEO correctness is achieved by **baking each route's
`<head>` into a static HTML file at build time** (`generate-route-html.js`),
while the React app hydrates the `<body>` on the client. This is a pragmatic
"static-shell + CSR body" approach, not hydration of server-rendered markup.

### Folder philosophy

- `src/pages/` — one file per route; thin composition only.
- `src/sections/` — the big landing-page chapters; own their scroll
  choreography and local state.
- `src/components/<feature>/` — feature-scoped building blocks, grouped by AI
  specialist (`hero`, `photoshoot`, `mis`, `dataentry`, `calling`,
  `imagesearch`, `booking`, `navigation`).
- `src/utilities/` — reusable hooks and pure helpers (the site's "standard
  library").
- `src/animations/` — named motion tokens and Framer variants (single source
  of truth for timing/easing).
- `src/seo/` — SEO config + runtime head manager.
- `src/content/` — editable copy/contact constants.
- `documentation/` — the design "bibles" and QA reports that govern the code.
- `scripts/` — build-time Node tooling.
- `assets/` (source masters) + `public/` (served files).

The recurring principle: **data and copy are separated from choreography.**
A section is "pure animation"; the words and numbers live in a sibling
`*Data.js` / `*Script.js` file so they can be edited without touching motion code.

---

## 2. Technology stack

| Technology | Version | Purpose | Why it exists | Where used |
|---|---|---|---|---|
| **React** | ^18.3.1 | UI library | Component model + hooks for all interactive scenes | Everywhere (`src/**/*.jsx`) |
| **react-dom** | ^18.3.1 | React DOM renderer | Mounts React to the `#root` element | `src/main.jsx` |
| **react-router-dom** | ^6.30.4 | Client-side routing | Multiple URLs (landing, feature pages, demos) in one SPA | `App.jsx`, `main.jsx`, `Navbar`, `Footer`, page files |
| **framer-motion** | ^11.3.0 | Animation library | Declarative motion, springs, `AnimatePresence`, motion values, `useAnimationFrame`, layout animations | ~all sections/components |
| **Vite** | ^5.4.1 | Build tool + dev server | Fast dev, ESM, code splitting, `import.meta.glob` asset bundling | `vite.config.js`, whole build |
| **@vitejs/plugin-react** | ^4.3.1 | React fast-refresh + JSX | Enables JSX transform & HMR in Vite | `vite.config.js` |
| **tailwindcss** | ^3.4.10 | Utility-first CSS | Layout/spacing/typography without bespoke CSS per element | Every JSX `className`, `tailwind.config.js` |
| **postcss** | ^8.4.41 | CSS transform pipeline | Runs Tailwind + autoprefixer | `postcss.config.js` |
| **autoprefixer** | ^10.4.20 | Vendor prefixing | Cross-browser CSS (`-webkit-` etc.) | `postcss.config.js` |
| **@fontsource-variable/plus-jakarta-sans** | ^5.2.8 | Self-hosted variable font | Exact in-between weights (`font-[280]`, `font-[680]`); no Google Fonts dependency | `src/index.css` `@font-face`, `public/fonts/` |
| **sharp** | ^0.33.5 | Image processing (Node) | Convert PNG masters → optimized WebP at build/prep time | `scripts/*.js` |
| **puppeteer-core** | ^25.3.0 | Headless browser (Node) | Headless testing / screenshotting tooling (dev-time only) | dev tooling (not in runtime bundle) |

**Not used** (deliberately, per the code's minimalism): TypeScript, Redux/Zustand
or any global state library (React Context + `useReducer`/`useState` only),
GSAP, Three.js, any data-fetching library, any component/UI kit. State
management is entirely React built-ins.

---

## 3. Project folder map

```
vastraapp.ai/
├── index.html                     # HTML shell + default (homepage) SEO head
├── package.json                   # scripts + dependencies
├── vite.config.js                 # Vite config (React plugin, dev port 3000)
├── tailwind.config.js             # Tailwind theme extension (colors, font, screens)
├── postcss.config.js              # Tailwind + autoprefixer
├── vercel.json                    # Host headers (caching, security)
├── public/                        # Served as-is at site root
│   ├── 404.html                   # Real 404 for unknown deep links
│   ├── fonts/                     # Self-hosted Plus Jakarta Sans woff2
│   ├── assets/                    # Runtime WebP images, audio, logo
│   ├── favicon*, apple-touch-icon.png, site.webmanifest, robots.txt, sitemap.xml, og/
├── assets/                        # SOURCE masters (imported via Vite, not served directly)
│   ├── images/                    # PNG masters + fabrics + fabrics-webp
│   ├── ai-search-images/          # PNG product photos (1..19)
│   ├── ai-search-images-webp/     # optimized WebP (bundled by import.meta.glob)
│   └── audio/sam_audio.mp3
├── scripts/                       # Build-time Node tooling
│   ├── generate-route-html.js     # per-route static <head> emitter (runs after vite build)
│   ├── optimize-images.js         # PNG → WebP (showcase masters)
│   ├── convert-showcase-images.js
│   ├── convert-ai-search-images.js
│   └── convert-fabric-images.js
├── documentation/                 # Design "bibles" + QA reports (governance, not shipped)
└── src/
    ├── main.jsx                   # React entry: mounts <App> in <BrowserRouter>
    ├── App.jsx                    # Root shell: providers, routes, scroll manager, SEO
    ├── index.css                  # 3,500+ lines: design tokens + every bespoke animation/class
    ├── pages/                     # One component per route
    ├── sections/                  # Landing-page chapters (one per AI specialist + hero + closers)
    ├── components/
    │   ├── AIEmployeeTitle.jsx    # Shared two-line editorial section title
    │   ├── AmbientCanvas.jsx      # Global fixed light rig ("one sky, many rooms")
    │   ├── AmbientIntelligence.jsx# Reusable circuit-board underlay
    │   ├── FeatureDetails.jsx     # Below-hero steps/FAQ/cross-links for feature pages
    │   ├── Footer.jsx             # Global footer (links, contact, socials, Saturn logo)
    │   ├── GlowWave.jsx           # CTA energy-ribbon SVG + cursor tracker
    │   ├── booking/               # Global "Book a Demo" modal system
    │   ├── navigation/Navbar.jsx  # Fixed header, scrollspy, theme toggle, mobile menu
    │   ├── hero/                  # Hero section building blocks
    │   ├── photoshoot/            # AI Model Photoshoot studio (FSM-driven)
    │   ├── mis/                   # AI MIS Assistant (charts, dashboards, report)
    │   ├── mis/charts/            # 7 hand-built SVG chart components + utils
    │   ├── dataentry/             # AI Data Entry Operator full-screen experience
    │   ├── calling/               # AI Calling Agent "Sam"
    │   └── imagesearch/           # AI Image Search experience
    ├── utilities/                 # Hooks + pure helpers
    ├── animations/                # motionTokens.js, variants.js
    ├── seo/                       # Seo.jsx, seoConfig.js
    └── content/contact.js         # Phone/WhatsApp constants + URL builder
```

**Why each folder exists / what belongs there / how it connects:**

- **`pages/`** — Route endpoints. Belongs: thin composition + route-unique copy.
  Connects: imported (lazily) by `App.jsx`; compose `sections/` and feature
  components.
- **`sections/`** — Landing-page chapters. Belongs: scroll choreography, local
  interaction state, the section's own layout. Connects: composed by `HomePage`
  (and reused as heroes of feature pages via a `titleAs` prop).
- **`components/<feature>/`** — Feature-scoped parts. Belongs: presentational
  and interactive units used by exactly one specialist. Connects: imported by
  that specialist's section/experience.
- **`utilities/`** — Cross-feature hooks & pure functions. Belongs: anything
  reused across features (theme, scroll, reduced-motion, count-up, the
  photoshoot FSM, asset path resolution). Connects: imported anywhere.
- **`animations/`** — Named timing/easing constants and Framer variants. Belongs:
  every raw curve/duration value, so none is hard-coded elsewhere. Connects:
  imported by photoshoot components (tokens) and a few sections (variants).
- **`seo/`** — Metadata. Belongs: per-route title/description/robots/OG/JSON-LD.
  Connects: read at runtime by `<Seo>` and at build time by the route emitter.
- **`content/`** — Editable business copy/contact. Belongs: phone numbers,
  WhatsApp builder. Connects: imported by CTAs, Navbar, booking modal.
- **`documentation/`** — The governing design specs ("bibles") and QA reports.
  Not shipped; the *source of truth the code obeys* (motion-design-bible,
  ui-design-bible, architecture, project-lock, atmosphere bibles, etc.).

---

## 4. Every file documentation

> Files are grouped by subsystem. Truly parallel leaf files that follow one
> identical pattern (the 7 chart components, the small photoshoot presentational
> parts) are documented as a group with their shared contract, then any
> per-file specifics. This keeps the handbook faithful without repeating
> boilerplate seven times.

### 4.1 Configuration & shell files

---

**`index.html`** — Language: HTML.
**Purpose:** The single HTML document Vite serves and builds from.
**Responsibilities:** declares charset/viewport; holds the **homepage default
SEO block** between `<!-- seo:start -->` and `<!-- seo:end -->` markers (these
markers are what `generate-route-html.js` rewrites per route); links favicons,
web manifest, theme-color (light/dark), and **preloads the primary WebP font**;
provides `<div id="root">` and loads `/src/main.jsx` as a module.
**Connected files:** `main.jsx` (script), `seoConfig.js` (source of truth for
the SEO block), `generate-route-html.js` (rewrites the marker block).

---

**`src/main.jsx`** — Language: JS/JSX. Libraries: React, react-dom, react-router-dom.
**Purpose:** application entry point.
**Responsibilities:** `ReactDOM.createRoot(...).render(...)` mounting `<App/>`
inside `<React.StrictMode>` and `<BrowserRouter>`; imports the global stylesheet
`./index.css`.
**Exports:** none (side-effecting).
**Lifecycle:** runs once at page load; StrictMode double-invokes effects in dev
only (a thing to know when reading the timers/observers).

---

**`src/App.jsx`** — Language: JSX. Libraries: React (`lazy`, `Suspense`,
`useEffect`, `useRef`), react-router-dom (`Routes`, `Route`, `useLocation`).
**Purpose:** the root shell that wires up every cross-cutting system and the route table.
**Responsibilities:**
- Wraps everything in `<BookingProvider>` (global demo-modal context).
- Renders the skip-link (a11y), `<AmbientCanvas>`, `<ScrollManager>`, `<Seo>`,
  `<Navbar>`, and the `<main id="main-content">` landmark.
- Declares the `<Routes>`, with all non-home pages **code-split via `lazy()`**
  behind a blank `<Suspense>` fallback.
- Reads theme via `useTheme()` and passes `theme`/`toggle` to `Navbar`.
**Components:** `App` (default export) and the internal `ScrollManager`.
**`ScrollManager` (internal):** reads `{ pathname, hash, key }` from
`useLocation`; on real page changes it focuses `#main-content` (screen-reader
announcement), and either smooth-scrolls to a hash target (using a **double
`requestAnimationFrame`** so the destination sections are laid out first) or
resets scroll to top. `key` is a dependency so re-clicking the same nav item
re-runs the scroll.
**States/Refs:** `prevPathname` ref tracks whether navigation crossed pages.
**Connected files:** everything at the top of the tree — providers, canvas,
seo, navbar, all pages, `useTheme`, `smoothScrollToSection`.

---

**`vite.config.js`** — Language: JS. Config only.
**Purpose:** Vite configuration. Registers `@vitejs/plugin-react`; sets dev
server `port: 3000, open: true`. **Affects:** dev + build behaviour.

**`tailwind.config.js`** — Language: JS. Config only.
**Purpose:** Tailwind theme. `content` globs (`index.html`, `src/**/*.{js,jsx}`);
`darkMode: 'class'` (theme toggled by adding `.dark` to `<html>`); extends the
`sans` font family to Plus Jakarta Sans, adds semantic color aliases (`gold`,
`gold-dark`, `silver`, `ivory`, `charcoal`) and extra `2xl`/`3xl` screens.
Note: most *real* theming is done with CSS variables in `index.css`, not these
Tailwind colors.

**`postcss.config.js`** — Language: JS. Config only. Runs `tailwindcss` then
`autoprefixer`.

**`vercel.json`** — Language: JSON. Host config. `trailingSlash: false`;
long-immutable caching for `/assets/*`, short caching for webp/audio; global
security headers (`X-Content-Type-Options`, `Referrer-Policy`,
`Permissions-Policy` denying camera/mic/geolocation, HSTS).

**`public/404.html`** — Static real-404 page for unknown deep links (the host
serves it with a genuine 404 status; the React `NotFoundPage` only covers
in-app navigation).

---

### 4.2 Entry pages (`src/pages/`)

All pages are thin. `motion.div`/`motion.section` fade-in wrappers are common.

**`HomePage.jsx`** — Composes the landing page in scroll order:
`HeroSection → PhotoshootHeroSection → MISAssistantSection → DataEntrySection →
CallingAgentSection → ImageSearchSection → SmartBusinessPlanningSection →
FinalConversionSection → Footer`. No state. This ordering **is** the site's
narrative and matches the hero dashboard's card order.

**`PhotoshootPage.jsx`** (`/ai-model-photoshoot`) — Renders
`<PhotoshootHeroSection titleAs="h1" />` (the showcase reused as the page hero)
then `<FeatureDetails>` with local `STEPS`, `PHOTOSHOOT_FAQ`, a demo link to
`/ai-model-photoshoot/studio`, and a cross-link to the MIS page. Wrapped in a
fade-in `motion.div`.

**`PhotoshootStudioPage.jsx`** (`/ai-model-photoshoot/studio`) — Wraps the
interactive `<PhotoshootSection>` in `<PhotoshootErrorBoundary>`. Exists solely
to give the studio a standalone URL that "Style a Model / Try it Now" opens in
a new tab.

**`MISAssistantPage.jsx`** (`/ai-mis-assistant`) — Mirror of PhotoshootPage:
`<MISAssistantSection titleAs="h1" />` + `<FeatureDetails>` (MIS steps/FAQ,
demo link to `/mis-assistant-demo`).

**`MISExperiencePage.jsx`** (`/mis-assistant-demo`) — `<MISExperience>` inside
`<MISErrorBoundary>`. The full interactive MIS demo.

**`DataEntryExperiencePage.jsx`** (`/ai-data-entry-demo`) —
`<DataEntryExperience>` inside `<DataEntryErrorBoundary>`.

**`LaunchAssistantPage.jsx`** (`/launch-assistant`) — A placeholder "the live
app is almost here" page (glass card, Book-a-Demo `tel:` CTA, back-link).
`robots: noindex` via seoConfig. To be swapped for a real redirect when the SaaS
product ships.

**`NotFoundPage.jsx`** (`*`) — In-app 404 (glass card, link home). `noindex`.

---

### 4.3 Cross-cutting infrastructure

**`src/animations/motionTokens.js`** — Language: JS. **The single source of
truth for raw motion values** (motion-design-bible §1). Exports named easing
CSS strings (`EASE_PREMIUM`, `EASE_SETTLE`, `EASE_DISSOLVE`, `EASE_SNAP`), their
Framer array equivalents (`EASE_*_FRAMER`), duration constants
(`DURATION_INSTANT`=150 … `DURATION_CINEMATIC`=1400 ms), springs
(`SPRING_POP`, `SPRING_CONSOLE`), stagger scale (`STAGGER_TIGHT/RELAXED/SECTION`),
and the fabric-weave transition windows (`WEAVE_DISSOLVE_OUT`,
`WEAVE_PARTICLE_FLOW`, `WEAVE_IN`, `WEAVE_SETTLE`, `WEAVE_PARTICLE_COUNT`=48).
**Used by:** the photoshoot subsystem primarily.

**`src/animations/variants.js`** — Language: JS. Framer Motion **variant
objects** reused across sections: `fadeUp`, `fadeIn`, `scaleIn`,
`staggerContainer(delay, childDelay)`, `cardVariant`, and the shared `EASE`
expo-out curve `[0.16, 1, 0.3, 1]`. (Many sections redefine `EASE`/`fadeUp`
locally too — this file is the canonical version.)

**`src/seo/seoConfig.js`** — Language: JS (no JSX, so Node can import it).
**The one place every route's metadata lives.** Exports `SITE_ORIGIN`,
`SITE_NAME`, `DEFAULT_OG_IMAGE`; the `ORGANIZATION` + `service()` + `faqPage()`
JSON-LD builders; `PHOTOSHOOT_FAQ` and `MIS_FAQ` (used *both* on-page by
`FeatureDetails` *and* as FAQPage schema, so copy and schema can never drift);
`SEO_CONFIG` keyed by pathname (title, description, optional `robots`, optional
`jsonLd`); and `seoFor(pathname)` which tolerates trailing slashes and falls
back to `'*'`. **Consumed twice:** at runtime by `Seo.jsx`, at build time by
`generate-route-html.js`.

**`src/seo/Seo.jsx`** — Language: JSX. Libraries: React, react-router-dom.
**Purpose:** keep `<title>`/description/robots/canonical correct across
*client-side* navigation (first paint is already correct from the baked HTML).
**Logic:** `useEffect` on `pathname` calls `seoFor`, sets `document.title`,
upserts/removes the `description` and `robots` meta tags via `upsertMeta`, and
adds/updates/removes the canonical `<link>` (only for known, indexable routes).
Deliberately does **not** manage OG/Twitter/JSON-LD (scrapers don't run JS, so
those live only in baked HTML). Returns `null`.

**`src/content/contact.js`** — Language: JS. **Single source of truth for the
demo CTA contact details.** Exports `BOOK_DEMO_PHONE_DISPLAY`, `BOOK_DEMO_HREF`
(`tel:`), `WHATSAPP_NUMBER`, `WHATSAPP_HREF`, and
`buildWhatsappBookingUrl({name, company, businessType, whatsapp, email, message})`
which URL-encodes a friendly multi-line message into a `wa.me` link. The
`ponytail:` comment notes this is where you'd swap in a real POST endpoint later.

---

### 4.4 Shared components

**`components/AIEmployeeTitle.jsx`** — The **product title system**: every AI
Workforce section heading is this component — a two-line editorial heading with
a light first line and a **gold second word** that runs a slow brushed-metal
shimmer (armed via `onAnimationComplete` after the entrance completes).
**Props:** `line1`, `gold` (the gold word), `as` (heading tag, default `h2`;
pass `h1` on dedicated pages), `standalone` (make it its own scroll trigger),
`className`, `goldEffect` (`"scan"` swaps the shimmer for the per-letter
AI-vision scan used by Image Search). Internal helpers `ScanLetters` and
`AiScanBlueprint` render the scan variant. **State:** `shimmerPlay`.

**`components/AmbientCanvas.jsx`** — The **global background light rig** ("one
sky, many rooms", atmosphere bible §9). A fixed layer of `amb-light`/`amb-fill`/
`amb-vignette` + a grain overlay. A scroll listener (rAF-throttled) finds which
registered section owns the viewport mid-line and writes that section's hue/
position into CSS variables (`--amb-h/x/y`) so the light **interpolates as you
scroll** between sections. Light-theme only (CSS-gated). `SECTION_LIGHTS` maps
each section id to a daylight-family hue and position.

**`components/AmbientIntelligence.jsx`** — A **reusable "the AI is still working"
underlay**: a breathing glow, faint grid, and an SVG blueprint circuit with tiny
premium-blue pulses travelling it via **SMIL `<animateMotion>`** (free while
offscreen, skipped under reduced motion). Fully data-driven via props
(`viewBox`, `circuits`, `guides`, `nodes`, `marks`, `pulses`) so each call site
supplies its own geometry. Reference call site: `DataEntrySection`'s workflow chapter.

**`components/FeatureDetails.jsx`** — The below-hero content of dedicated feature
pages: a "How it works" 3-step grid, an FAQ built from `<details>` elements, and
cross-links (demo `<a target=_blank>` + sibling `<Link>`). **Props:** `steps`,
`faqs`, `demo`, `crossLink`. FAQ copy comes from `seoConfig.js` so page text and
FAQPage schema stay identical.

**`components/Footer.jsx`** — The global footer. Four columns: brand + the
**Saturn logo** (a bluish planet with two counter-rotating orbit rings and a
breathing वस्त्र mark, linking to `vastraapp.com`), AI Workforce links (smooth-
scroll) + Live Demos (`<Link>`), verified registered-office contact block, and
official social links (each brand glyph on its brand-color tile). Internal
components: `ColumnTitle`, `OrbitRing`, `SaturnLogo`. Data: `WORKFORCE_LINKS`,
`DEMO_LINKS`, `CONTACT_ITEMS`, `CONNECT_LINKS`.

**`components/GlowWave.jsx`** — Tiny CTA helper. Default export `GlowWave` is an
SVG "energy ribbon" (`preserveAspectRatio="none"` to stretch across any button)
used with the `.btn-glow` class. Named export `trackCursor(e)` writes cursor
`--mx/--my` CSS vars for the cursor-following button glow. Used by every premium
"Try it Now" / climax CTA.

---

### 4.5 Booking system (`components/booking/`)

The one "real action" on the site, and the only React Context in the codebase.

**`BookingProvider.jsx`** — Creates `BookingContext`, holds `open` state, exposes
`openBooking`/`closeBooking` via `useBooking()` (throws if used outside the
provider), and renders one `<BookDemoModal>` at app root. Wraps the whole app
in `App.jsx`, so any component can raise the same single modal.

**`BookDemoButton.jsx`** — The one "Book Live Demo" button used everywhere.
Renders the premium button (calendar glyph), calls `openBooking()` on click.
**Props:** `className`, `label`, `glow` (adds the `GlowWave` energy ribbon +
`trackCursor`), `children` (override the icon).

**`BookDemoModal.jsx`** — The booking modal + form. **State machine:** `status`
∈ `form | loading | success | error`. Validates name/company/WhatsApp
(≥10 digits)/business-type (email optional but format-checked). On submit it
builds the WhatsApp URL (`buildWhatsappBookingUrl`), waits a short honest beat,
`window.open`s the `wa.me` link, and shows the success state (with a manual
fallback link if the popup was blocked). Handles ESC-to-close, body-scroll lock,
and reduced-motion. Internal components: `Field`, `Spinner`, `SuccessState`,
`ErrorState`.

---

### 4.6 Navigation (`components/navigation/Navbar.jsx`)

Fixed header. Turns glassy on scroll (`scrolled` state, `scrollY > 48`). Nav
links: **Home** (router `<Link>` with special `handleHomeClick`), **AI
Workforce** (smooth-scroll to the first section; highlights via **scrollspy**
`useActiveSection` while any workforce section is in view), **Join Us**. Shows
the phone number and a `ThemeToggle` (animated thumb, calls `useTheme().toggle`).
Mobile menu via `AnimatePresence`. Internal components: `Logo` (periodic
shimmer), `ThemeToggle`.
**Notable logic — `handleHomeClick`:** on the standalone experience tabs
(`EXPERIENCE_PATHS`), "Home" tries to `window.opener.focus()` + `window.close()`
to return to the tab that opened it (which is why the launch `<a>`s use
`rel="opener"`, not `noopener`); otherwise it routes or scrolls to top.
**Note (inference):** this file currently contains `console.log('[home-debug]…')`
temporary debugging statements, explicitly marked `TEMP DEBUG — remove once the
Home/opener bug is root-caused`.

---

### 4.7 Hero section (`sections/HeroSection.jsx` + `components/hero/`)

**`sections/HeroSection.jsx`** — The landing hero. Two columns: `HeroContent`
(headline + CTAs) and `AIWorkforceDashboard` (the live "6 agents deployed"
panel). Adds pointer **parallax** (mouse position → spring → `useTransform`
offsets for headline/dashboard/background), a decorative `SilkThread`, a
`ScrollIndicator`, and the **golden-thread weave** interaction:
`handleWatchFeatures` measures the button and panel, sets `threadGeometry`, and
fires `FeatureThreadWeave` (thread travels button→panel) then an
`illuminateSignal` timestamp that ripples the dashboard cards. Uses
`useActiveSection(FEATURE_SECTION_IDS)` to tell the dashboard which card is
currently in view. Cleans up all `scheduledTimeouts` on unmount.

**`hero/HeroContent.jsx`** — The left column: eyebrow pill, the word-by-word
clip-path headline "Meet Your **AI** Workforce." (each word an internal
`RevealWord`; "AI" wrapped in `AISparkle`), supporting line, description, and
the CTAs (`BookDemoButton` + a "Watch AI Features" button wired to
`onWatchFeatures`).

**`hero/HeroBackground.jsx`** — The hero's atmosphere: vignette, ambient sweep,
parallax-driven gradient layers, animated `mesh-blob`s, 12 floating `particle`s,
and a **hover-responsive spotlight** whose position keys off the currently
hovered dashboard card (`hoveredCard` → `SPOTLIGHT_POSITIONS`).

**`hero/AIWorkforceDashboard.jsx`** — The glass dashboard panel. Holds the six
`AGENTS` (id, title, description, icon component, a live "activity"
descriptor, and `scrollTo` target). Staggers each agent "coming online"
(`onlineCount` state), shows the panel arrival glow on `illuminateSignal`, and
renders one `AIAgentCard` per agent, passing `active` (from scrollspy) and hover
callbacks. Icon set defined inline as small SVG components.

**`hero/AIAgentCard.jsx`** — One dashboard card. Three variants chosen at
runtime: a route `<Link>` (`agent.href`), an in-page smooth-scroll `<button>`
(`agent.scrollTo` *and the target exists in the DOM*, checked in a
`useLayoutEffect`), or a static `<article>`. Animates a per-index "coming
online" reveal, an online-flash border, the weave illumination pulse, a status
dot, and a live **`ActivityIndicator`** (internal, switches on
`activity.type`): `sparkline` (`MiniSparkline` + `AnimatedCounter`), `progress`
(`ProgressBar`), or `counter` (`LoadingDots` + `AnimatedCounter`). `active`
(scrollspy) gives the resting card the same gold accent as hover.

**`hero/AISparkle.jsx`** — Wraps children (the "AI" word) and periodically
flashes a sparkle SVG + a light sweep every ~9s (`startDelay` first fire).

**`hero/FeatureThreadWeave.jsx`** — The golden thread fired by "Watch AI
Features." Given `origin`/`target` points and a `weaveId`, it computes a
quadratic bezier, draws glow+core+highlight paths (`pathLength` animation), a
travelling glowing head (sampled bezier points), and an arrival bloom at the
panel. Exports `THREAD_DURATION` (0.6s) so the hero can schedule the hand-off.

**`hero/SilkThread.jsx`** — Decorative desktop-only SVG: a main silk thread that
draws itself, branches to six endpoints, with a travelling head and endpoint
pulses (mix of Framer `pathLength` and SMIL `<animateMotion>`), plus a hub node.
Parallax-linked, fades to low opacity after intro.

**`hero/ScrollIndicator.jsx`** — The bottom "Explore Our AI Workforce" arrow;
click/Enter smooth-scrolls to `ai-model-photoshoot`.

---

### 4.8 AI Model Photoshoot (the FSM subsystem)

This is the most architecturally elaborate feature — a **finite state machine**
drives an interactive studio.

**`sections/PhotoshootHeroSection.jsx`** — The *landing showcase* (NOT the
interactive studio). A click-to-transform demo: a fabric card → (click) →
`processing` build sequence → `revealed` model. Internal components:
`Caption`, `TransformFlow` (the luminous connecting thread with idle/hot/dim
states and a comet), `FabricVisual` (cursor-tilt fabric card that triggers the
transform), `ModelVisual` (blueprint construction lines, gathering particles,
studio scan light, then the model materialising out of blur). Right column: a
problem→solution→experience→outcome story rail + `WhyBusinessesLoveIt`. The
"Try it Now" `<a target=_blank rel="opener">` opens `/ai-model-photoshoot/studio`.
Re-arms itself when scrolled out of view (IntersectionObserver → `idle`).
`titleAs` prop switches h1/h2. Uses images from `assets/images/AI Model
Photoshoot Main Website WebP/`.

**`sections/PhotoshootSection.jsx`** — The **interactive studio** (rendered at
`/ai-model-photoshoot/studio`). Orchestrates the FSM (`usePhotoshootMachine`)
plus orthogonal `useState` (active fabric, camera code, session flags,
transition-in-flight). Two IntersectionObservers: one fires the one-time
`awaken()` at 40% visibility, one gates ambient animation when off-screen.
Composes `PhotoshootBackground`, `PhotoshootIntro`, `FabricRail`, `StudioStage`,
`GenerateCTA`, and — **lazily** — `AIConsole` and `GalleryReveal` (only loaded
after the first Generate). Guards all interaction while the stage is locked
(Consoling/Revealing). Applies a blur/dim style to the stage while the console
is open. `handleConsoleComplete` flips `hasGeneratedThisSession` *after* the
first console finishes (a subtle batching correctness note documented in the code).

**`utilities/usePhotoshootMachine.js`** — see §8 (the FSM hook). Central to this
subsystem.

**`components/photoshoot/photoshootData.js`** — The studio's data: `FABRICS`
(9 fabrics with slug/name/category/`thumbStem`; thumbs bundled via
`import.meta.glob` + `fabricThumbUrl()`), `GALLERY_TYPES` (7 shot types),
`CAMERA_PRESETS` (5 angles with intent copy), `FULL_CONSOLE_STAGES` (the 5-stage
first-run AI console checklist with per-stage stagger; the last is a progress
stage), and `ABBREVIATED_CONSOLE_STAGE` (the shorter repeat-run sequence).

**Photoshoot component group** (`components/photoshoot/`), each a focused piece
of the studio:
- **`PhotoshootBackground.jsx`** — studio ambient (mesh blobs, edge particles,
  vignette), tinted by active fabric category and reactive to FSM status;
  pauses when off-screen.
- **`EnvironmentBackdrop.jsx`** — per-category tinted studio light (architecture
  §7 mood table); `color` is a low-opacity hue for the light temperature.
- **`WeaveParticles.jsx`** — canvas particle field for the fabric-weave
  transition (`active` prop; uses `useWeaveParticles`).
- **`PhotoshootIntro.jsx`** — static section header (never re-renders after mount).
- **`FabricRail.jsx`** — the fabric picker column; `React.memo` so it re-renders
  only on `activeFabricId`/`onSelect`/`disabled`, not on every FSM tick. Renders
  `FabricSwatch`es.
- **`FabricSwatch.jsx`** — one selectable fabric thumbnail (real WebP or SVG
  fallback via `fabricThumbUrl`).
- **`StudioStage.jsx`** — the central stage: holds `ModelViewport`, the
  `CameraRail`, and `StageStatusLine`; reports transition-in-flight up.
- **`ModelViewport.jsx`** — displays the model still for the current camera +
  fabric (resolved via `resolveSequenceStill`), runs the fabric-weave dissolve
  when the fabric changes (dissolve masks from `createDissolveMask`).
- **`CameraRail.jsx`** — the 5 camera-angle buttons (from `CAMERA_PRESETS`).
- **`StageStatusLine.jsx`** — the "Dormant/Dressing/…" status text derived from
  FSM state.
- **`GenerateCTA.jsx`** — the "Generate" button; disabled while locked/in-flight.
- **`AIConsole.jsx`** — the lazy-loaded AI console overlay that plays the console
  stages (first-run 5-stage vs abbreviated), dispatching `onStageAdvance` per
  stage and `onComplete` at the end. Renders `ConsoleStage`s.
- **`ConsoleStage.jsx`** — one console checklist stage (staggered item reveal, or
  the final progress-bar stage).
- **`GalleryReveal.jsx`** — the lazy-loaded gallery: reveals the 7 `GalleryCard`s
  on a stagger schedule (`onRevealNext`), fires `onComplete` when all 7 are in.
- **`GalleryCard.jsx`** — one campaign shot card (image via `resolveGallerySrc`,
  or a placeholder when no asset exists, e.g. the removed rear-view).
- **`WhyBusinessesLoveIt.jsx`** — a progressive-disclosure "benefits" dropdown
  (the pattern later mirrored in Data Entry / Image Search / Calling).
- **`PhotoshootErrorBoundary.jsx`** — class error boundary; a render error inside
  the studio must not white-screen the site.

---

### 4.9 AI MIS Assistant (`sections/MISAssistantSection.jsx` + `components/mis/`)

**`sections/MISAssistantSection.jsx`** — Two "chapters." Chapter 1: hero copy +
the live self-looping `MISLiveDashboard` + a "Try it Now" link to
`/mis-assistant-demo`. Chapter 2 (revealed on scroll): "Key Capabilities" cards
(`FeatureBlock` × 2 from `FEATURE_BLOCKS`), a decorative AI "core" that beams to
the cards, the emotional-close `AskAnythingCard`, and a `BookDemoButton`.
Internal components: `FeatureBlock`, `AskAnythingCard`. `titleAs` prop.

**`components/mis/misData.js`** — **The MIS "business brain."** ~1,100 lines: an
array of `QUESTIONS` (20 askable business questions), each with `id`, `emoji`,
`label`, `question`, `thinking` messages, a `kpis` row (value + format + delta +
`chartId` link), a `charts` pair (typed configs matching the chart components), an
`insight` (why/action/expected), and an `outcome` metric grid. All figures are
realistic Indian textile-trade numbers (₹ raw rupees, rendered L/Cr by the
formatters). Also exports `LIBRARY_QUESTIONS` and `THINKING_MESSAGES`. This is
the data the interactive demo and the live dashboard draw from.

**`components/mis/misChartTheme.js`** — Chart **color roles** as CSS-var
references (`SERIES`, `SEQ` sapphire ramp, `GOOD/BAD/WARN/GRID/AXIS/CONTEXT`) so
theme switching needs no JS, plus the **Indian-units formatters**
(`formatINR` → L/Cr, `formatNum` → K/L, `formatPct`, the `FORMATTERS` lookup, and
`fmt(kind, value)`). Series color follows the *entity, never the rank* (CVD
safety) — the ordering must not be re-sorted.

**`components/mis/charts/chartUtils.js`** — Scale helpers: `niceMax(v)` (round
up to a clean axis ceiling), `ticks(max, count)`, `splitLabel(label, maxChars)`
(two-line x-axis labels).

**`components/mis/charts/*` — the 7 hand-built SVG charts.** They share one
contract: each takes a `{ chart }` config (and `linked` for hover-linking to
KPIs), draws itself with inline SVG using the theme roles from `misChartTheme`,
respects reduced motion, and is wrapped by `ChartCard` (glass frame, title,
optional legend, **and a screen-reader `<table>` twin so every value is
reachable without hover/color**). `MISChart.jsx` is the **dispatcher**: it maps
`chart.type` → component (`line→LineChart`, `hbar→HBarChart`, `column→ColumnChart`,
`donut→DonutChart`, `progress→ProgressBars`, `heatmap→Heatmap`,
`timeline→Timeline`). `ChartCard.jsx` also carries an in-view flag so each chart
animates when scrolled into view. Individual files: `LineChart` (optional area +
annotation), `HBarChart`, `ColumnChart` (stacked/grouped), `DonutChart`,
`ProgressBars` (status-colored bars vs a max), `Heatmap` (row×col sequential
ramp), `Timeline` (per-order stage/status with `STATUS_COLOR`).

**`components/mis/MISLiveDashboard.jsx`** — The self-running BI dashboard shown
in the landing showcase. A timed scene loop (`ASK_HOLD → think → kpi → charts →
insights → report`, ~18s/cycle) that cycles through canned analyses (question,
thinking beats, KPI row, three charts, insight set). Uses `useCountUp`,
`useInView`, and `fmt`.

**`components/mis/MISExperience.jsx`** — The **full interactive demo**
orchestrator. Scene machine `library → thinking → dashboard → report → library`.
The visitor picks a question in `QuestionLibrary`; `AIThinking` overlays while
the library blurs beneath (so it reads as the interface dissolving, not a page
swap); then `MISDashboard` answers (dwells `DASHBOARD_MS`=16s), then `MISReport`
compiles, then it returns to the library. Manages scroll-to-top between scenes.

**Supporting MIS components:**
- **`QuestionLibrary.jsx`** — the clickable grid of `LIBRARY_QUESTIONS`; calls
  `onAsk(question)`.
- **`AIThinking.jsx`** — the "AI is thinking" overlay (thinking-message beats),
  fires `onComplete`.
- **`MISDashboard.jsx`** — assembles a question's answer: `KPISection`,
  `MISChart`s (the pair), `AIInsightPanel`, `BusinessOutcome`, and a back action.
- **`KPISection.jsx`** — the KPI tile row (count-up values, deltas, hover-links
  to charts via `chartId`).
- **`AIInsightPanel.jsx`** — the why/action/expected written explanation.
- **`BusinessOutcome.jsx`** — the outcome metric grid (toned gold/good/warn/bad).
- **`MISReport.jsx`** — the "monthly report compiling itself" scene; `onComplete`
  returns to the library.
- **`LaunchCTA.jsx`** — the contextual conversion CTA after the demo.
- **`MISErrorBoundary.jsx`** — class error boundary for the MIS experience.

---

### 4.10 AI Data Entry Operator (`sections/DataEntrySection.jsx` + `components/dataentry/`)

**`sections/DataEntrySection.jsx`** — The landing showcase. Chapter 1: a
self-looping **simulated screen recording** (`ScreenDemo` — an internal phase
machine `IDLE→TYPING→THINKING→FILLING→DOCS→SUCCESS→RESET`, typewriter command,
fields filling, documents generating, success banner; pauses when off-screen).
Chapter 2: the **"What Happens Next" workflow rail** driven by a **`useAnimationFrame`
flow clock** — a golden particle travels a measured SVG path (geometry computed
from real DOM measurements via `ResizeObserver`), lighting each stage node as it
passes (`WorkflowRail`), then a comet descends into the closing `BookDemoButton`
card. Also the Key Benefits progressive-disclosure dropdown. Uses
`AmbientIntelligence` as its backdrop (the reference call site). Heavy use of
refs + imperative attribute setting to avoid per-frame re-renders.

**`components/dataentry/experienceScript.js`** — The **full experience's data**:
`PROMPT_TEXT` (the multi-line instruction), `RECOGNITIONS` (entities recognised
*while typing*, each with the char index `at` where its token completes),
`MEMORY_TOKENS`, `REASONING_STEPS` (7 timed reasoning nodes), `DOCUMENT_CASCADE`
(5 generated documents with inspectable `details`), `TIME_SAVED_SECONDS`,
`BACKGROUND_NOTIFICATIONS`, and `SALES_ORDER_FIELDS` (11 ERP fields with control
types: text/select/checks/date, values, options, per-field `validation`).

**`components/dataentry/DataEntryExperience.jsx`** — The **full-screen workspace
orchestrator** (rendered at `/ai-data-entry-demo`). A three-column workspace
(`ConversationPanel | IntelligenceCore | ERPWorkspace`) driven by a long staged
clock: `conversation → reasoning → complete`, with sub-states for the AI memory
(`idle → orbit → flying → absorbed`), form filling, document cascade, celebration,
and finally an **invisible loop** that dissolves and replays the whole story
(pausing when the visitor inspects a document). Reduced motion jumps to the
finished state. Lifts conversation typing state up so the intelligence layer can
"understand while reading."

**Supporting data-entry components:**
- **`ConversationPanel.jsx`** — types the instruction; reports `onProgress`
  (typed count) and `onPhase` up so recognitions fire mid-typing.
- **`IntelligenceCore.jsx`** — the central AI "brain": live recognitions,
  orbiting memory chips, the reasoning-node walk, and the beams that fly memory
  into the ERP. Driven by many props from the orchestrator.
- **`ERPWorkspace.jsx`** — the ERP side: absorbs memory, then fills the Sales
  Order (`SalesOrderForm`), cascades the remaining documents (`DocumentCascade`),
  and shows the `SuccessStack`. Reports `onFilled`/`onCascadeDone`/`onInspect`.
- **`SalesOrderForm.jsx`** — the AI-cursor form-fill of `SALES_ORDER_FIELDS`
  (typing text, opening selects, ticking checkboxes, opening a date picker, with
  per-field confidence indicators); `onAllDone` when finished.
- **`DocumentCascade.jsx`** — chains the remaining paperwork one document at a
  time; `onDone` at the end.
- **`SuccessStack.jsx`** — the final restacked, inspectable documents;
  `onInspect(open)` pauses/resumes the loop.
- **`DataEntryErrorBoundary.jsx`** — class error boundary.

---

### 4.11 AI Calling Agent "Sam" (`sections/CallingAgentSection.jsx` + `components/calling/`)

**`sections/CallingAgentSection.jsx`** — The showcase. Left: title, story,
"What Sam Handles" dropdown (`FEATURES`), `BookDemoButton`. Right: `SamStage`
(the living character stage) + `SamChatPanel`. The **"Listen to Sam"** feature
plays the real `sam_audio.mp3`, highlighting each transcript sentence in sync
(`SENTENCE_ENDS` computed by proportional length across the audio duration; a
timer fallback if audio can't play), animating Sam's mouth. Stops fully when the
section leaves the viewport.

**`components/calling/callingData.js`** — All Sam copy: `IDLE_BUBBLES` (rotating
idle speech), `CALL_SCENARIOS` (4 simulated calls: customer/samLine/customerLine/
outcome/followUp), `FEATURES` (capability checklist), `SAM_AUDIO_SRC`,
`SAM_INTRO` (10-sentence narration transcript), `TEXT_PROMPTS` + `GENERIC_REPLY`
(text-mode canned replies).

**`components/calling/SamStage.jsx`** — The living stage: a phase loop
`IDLE→RING→TALK→RESPONSE→LOGGED` cycling through `CALL_SCENARIOS`, with an idle
speech bubble rotator, a call timer, ambient connection lines/nodes/particles,
and a floating `CallCard` that walks through ring→talk→response→logged. Pauses
off-screen; holds idle while `talking` (narration). Exports `Waveform`. Renders
`SamCharacter`.

**`components/calling/SamCharacter.jsx`** — Sam himself: a hand-tuned golden
line-art SVG (not a 3D model) with layered idle motion (breathing, blinking,
head tilt, headset LED) and a distinct calm "speaking" posture where only the
mouth/head nod move. `reduced` freezes him into a static portrait. Props:
`reduced`, `talking`, `className`.

**`components/calling/SamChatPanel.jsx`** — The talk panel with a Voice/Text
tab switch. Voice mode: a mic pulse + waveform preview (visual only). Text mode
(`TextMode`): suggestion chips + a chat input matching `TEXT_PROMPTS` (or
`GENERIC_REPLY`), with thinking dots. The single action is "Listen to Sam"
(`onListen`). Internal: `ThinkingDots`, `Bubble`, `MicIcon`, `VoiceMode`, `TextMode`.

---

### 4.12 AI Image Search (`sections/ImageSearchSection.jsx` + `components/imagesearch/`)

**`sections/ImageSearchSection.jsx`** — The showcase (in-page, no separate demo
page). Left: title (with `goldEffect="scan"`), the "never searches the internet /
your catalog only" differentiator card, Key Benefits dropdown, `BookDemoButton`.
Right: the self-running `ImageSearchExperience` + three **live metric tiles**
(avg search time / products searched / top-match accuracy) that update each
search cycle via an `onMetrics` callback.

**`components/imagesearch/imageSearchData.js`** — Real catalog + loop script.
Bundles product WebP via `import.meta.glob` (`WEBP_BY_STEM`, `imageFor(stem)`);
`COLOR_HEX` swatches; `PRODUCTS` (19 real garments with code, image stem,
silhouette, tint, colors, sizes, stock); `buildCycles()` (each cycle = one
garment auto-uploaded as the top exact match + 2 rotating others) shuffled once
per load (Fisher–Yates); `AI_THOUGHTS` (scan status lines); `CATALOG_SIZE`.

**`components/imagesearch/ImageSearchExperience.jsx`** — The self-running search
window. Phase loop `UPLOAD→SCAN→SEARCH→RESULTS→FADE` cycling through `CYCLES`.
Internal components: `GarmentArt` (real WebP or SVG `SILHOUETTES` fallback on a
tinted tile), `ScanOverlay` (AI-vision grid/beam/brackets/detection points),
`SearchShuffle` (blurred tile wall + racing counter), `SimilarityPct`
(count-up), `ResultCard` (ranked match with colors/sizes/stock). Reports headline
metrics up via `onMetrics`. Pauses off-screen; reduced motion holds finished
results.

---

### 4.13 Smart Business Planning & Final Conversion

**`sections/SmartBusinessPlanningSection.jsx`** — A cinematic section: a
`TechnologyCanvas` (blueprint node/link network with self-drawing lines, forever
idle light pulses, and converging light streaks) behind a title that
"materializes out of the converged energy," then four static `FEATURES` cards
(Smart Delivery Planner / Purchase Order / QR Generator / Job Slip). One scroll
trigger drives the whole timeline via variant propagation (timing map `T`).

**`sections/FinalConversionSection.jsx`** — The closing band. Recaps the six
specialists (`TEAM`) as cards, then the climax `BookDemoButton` (with `glow`),
the phone fallback, and the parent-brand credit. (This file is currently
untracked — new work in progress.)

---

### 4.14 Utilities (`src/utilities/`) — see §8 & §9 for full detail

`useTheme.js`, `smoothScroll.js`, `useActiveSection.js`, `useCountUp.js`,
`useMagnetic.js`, `useMousePosition.js`, `usePrefersReducedMotion.js`,
`usePhotoshootMachine.js`, `useWeaveParticles.js`, `createDissolveMask.js`,
`resolveAssetPath.js`. Each documented in the Hooks (§8) and Utilities (§9)
sections.

---

### 4.15 Build scripts (`scripts/`)

**`generate-route-html.js`** — Runs after `vite build`. Reads `dist/index.html`
as a template, and for every route in `SEO_CONFIG` (except `*`) replaces the
`<!-- seo:start -->…<!-- seo:end -->` block with that route's full head
(`headBlock()`: title, description, robots/canonical, OG, Twitter, JSON-LD),
writing `dist/<route>/index.html` (homepage rewritten in place). Because every
known route becomes a real file, the static host needs no SPA rewrite — unknown
paths fall through to `public/404.html`. Fails loudly if markers are missing or
a route lacks title/description.

**`optimize-images.js`, `convert-showcase-images.js`, `convert-ai-search-images.js`,
`convert-fabric-images.js`** — Standalone `sharp` PNG→WebP converters, each
targeting a specific asset folder (showcase masters, the 19 product photos, the
9 fabric thumbnails). Run via the matching `npm run convert-*` scripts. They
produce the WebP that `import.meta.glob` later bundles. **(inference)** they are
idempotent asset-prep tools, not part of `npm run build`.

**`src/index.css`** (3,523 lines) — see §11 (Styling system).

---

## 5. Component hierarchy

**App shell:**

```
main.jsx
└── BrowserRouter
    └── App
        └── BookingProvider (context)
            ├── AmbientCanvas
            ├── ScrollManager
            ├── Seo
            ├── Navbar (Logo, ThemeToggle, mobile menu)
            ├── main
            │   └── Suspense
            │       └── Routes → (one page)
            └── BookDemoModal (single global instance)
```

**Landing page (`/` → HomePage):**

```
HomePage
├── HeroSection
│   ├── HeroBackground
│   ├── SilkThread
│   ├── FeatureThreadWeave
│   ├── HeroContent (RevealWord, AISparkle, BookDemoButton)
│   ├── AIWorkforceDashboard → AIAgentCard × 6 (ActivityIndicator: sparkline/progress/counter)
│   └── ScrollIndicator
├── PhotoshootHeroSection (FabricVisual, TransformFlow, ModelVisual, story rail, WhyBusinessesLoveIt)
├── MISAssistantSection (MISLiveDashboard, FeatureBlock × 2, AskAnythingCard, BookDemoButton)
├── DataEntrySection (ScreenDemo, WorkflowRail, AmbientIntelligence, BookDemoButton)
├── CallingAgentSection (SamStage → SamCharacter, SamChatPanel, BookDemoButton)
├── ImageSearchSection (ImageSearchExperience → GarmentArt/ScanOverlay/ResultCard, metric tiles)
├── SmartBusinessPlanningSection (TechnologyCanvas, feature cards)
├── FinalConversionSection (team recap, BookDemoButton)
└── Footer (SaturnLogo, OrbitRing, link columns)
```

**Interactive studio (`/ai-model-photoshoot/studio`):**

```
PhotoshootStudioPage
└── PhotoshootErrorBoundary
    └── PhotoshootSection (usePhotoshootMachine)
        ├── PhotoshootBackground (EnvironmentBackdrop, particles)
        ├── PhotoshootIntro
        ├── FabricRail → FabricSwatch × 9
        ├── StudioStage → ModelViewport (WeaveParticles), CameraRail, StageStatusLine
        ├── GenerateCTA
        ├── AIConsole [lazy] → ConsoleStage
        └── GalleryReveal [lazy] → GalleryCard × 7
```

**MIS demo (`/mis-assistant-demo`):**

```
MISExperiencePage → MISErrorBoundary → MISExperience
├── QuestionLibrary
├── AIThinking
├── MISDashboard (KPISection, MISChart → {Line/HBar/Column/Donut/Progress/Heatmap/Timeline} via ChartCard, AIInsightPanel, BusinessOutcome)
└── MISReport
```

**Data-entry demo (`/ai-data-entry-demo`):**

```
DataEntryExperiencePage → DataEntryErrorBoundary → DataEntryExperience
├── ConversationPanel
├── IntelligenceCore
└── ERPWorkspace (SalesOrderForm, DocumentCascade, SuccessStack)
```

---

## 6. Routing documentation

Defined in `src/App.jsx` with React Router v6. All non-home routes are
`React.lazy`-loaded.

| Path | Component | Renders | Notes |
|---|---|---|---|
| `/` | `HomePage` (eager) | Full landing page (8 sections + footer) | The only eager route — hash-scroll/scrollspy/ambient-canvas assume its sections exist at load |
| `/ai-model-photoshoot` | `PhotoshootPage` | Photoshoot showcase as h1 + FeatureDetails | Crawlable feature page |
| `/ai-model-photoshoot/studio` | `PhotoshootStudioPage` | Interactive FSM studio | Opened in a new tab from the showcase |
| `/ai-mis-assistant` | `MISAssistantPage` | MIS showcase as h1 + FeatureDetails | Crawlable feature page |
| `/mis-assistant-demo` | `MISExperiencePage` | Interactive MIS demo | New tab |
| `/launch-assistant` | `LaunchAssistantPage` | Placeholder "coming soon" | `noindex`; reached from MIS demo |
| `/ai-data-entry-demo` | `DataEntryExperiencePage` | Full-screen data-entry workspace | New tab |
| `*` | `NotFoundPage` | In-app 404 | `noindex`; real 404s served by `public/404.html` |

- **Nested routes:** none (studio is a flat path, not a nested `<Route>`).
- **Protected routes:** none (no auth anywhere).
- **Dynamic routes:** none (no `:params`).
- **Fallback route:** `*` → `NotFoundPage`.
- **Scroll/focus behaviour:** handled by `ScrollManager` (scroll reset, hash
  smooth-scroll with double-rAF, focus to `#main-content` on page change).
- **SEO coupling:** any new `<Route>` **must** also be added to
  `SEO_CONFIG`, or the build emits no static HTML for it and the deep link 404s
  in production (the code says so in a comment on the route table).
- **New tab return path:** experience pages returned to their opener via
  `Navbar.handleHomeClick` + `window.opener`, which is why launch links use
  `rel="opener"`.

---

## 7. State management

**No global state library.** State is React built-ins, kept as local as possible.

**The one Context:** `BookingContext` (`BookingProvider.jsx`) — holds the
booking modal's open/closed boolean and exposes `openBooking`/`closeBooking`.
Consumed via `useBooking()`. It exists because a *single* modal is raised from
*many* CTAs across the app.

**The one reducer:** `usePhotoshootMachine` (`useReducer`) — the photoshoot
FSM (7 states + 2 sub-fields). See §8.

**Everything else is `useState`/`useRef`/`useEffect`**, owned by the section or
component that needs it. Notable state clusters:

| Owner | State | Where it changes | Where it's consumed |
|---|---|---|---|
| `HeroSection` | `hoveredCard`, `isWeaving`, `weaveId`, `threadGeometry`, `illuminateSignal`, mouse motion values | pointer move, "Watch AI Features" click | `HeroBackground` (spotlight), `FeatureThreadWeave`, `AIWorkforceDashboard` |
| `PhotoshootSection` | FSM state + `activeFabricId`, `cameraCode`, `hasGeneratedThisSession`, `isTransitionInFlight`, `isSectionVisible` | user selects fabric/camera, Generate, IntersectionObservers | FabricRail, StudioStage, AIConsole, GalleryReveal |
| `MISExperience` | `scene`, `question` | question pick, timers, completions | QuestionLibrary/AIThinking/MISDashboard/MISReport |
| `DataEntryExperience` | `stage`, `reasonStep`, `memPhase`, `orderDone`, `cascading`, `cascadeDone`, `celebrate`, `cycle`, `inspecting`, `typedCount`, `convPhase` | a long chain of timed `useEffect`s | ConversationPanel, IntelligenceCore, ERPWorkspace |
| `SamStage` / `CallingAgentSection` | `phase`, `scenarioIdx`, `bubbleIdx`, `seconds`, `playing`, `sentenceIdx`, `handlesOpen` | phase clocks, audio `timeupdate`, IntersectionObserver | SamCharacter, SamChatPanel, transcript |
| `ImageSearchExperience` | `phase`, `cycle`, `thoughtIdx`, `running` | phase clock, IntersectionObserver | the window + metric tiles (via `onMetrics`) |
| `BookDemoModal` | `values`, `errors`, `status`, `waUrl` | form input, submit | the modal's own render |

**Pattern:** "phase clock" — a `useState` phase index advanced by a
`setTimeout`/`setInterval` in `useEffect`, gated by an `IntersectionObserver`
`running` flag and a `usePrefersReducedMotion` flag. This drives nearly every
self-running demo. State starts at an initial phase, changes on the clock, and
is consumed to decide what each frame renders.

---

## 8. Hooks documentation

### Custom hooks

**`useTheme()`** (`utilities/useTheme.js`)
- **Purpose:** light/dark theme. **Inputs:** none. **Outputs:** `{ theme, toggle }`.
- **Logic:** initial value from `localStorage['vastra-theme']` (default `light`);
  `useEffect` toggles `.dark` on `<html>` and persists; `toggle` flips it.
- **Used by:** `App` (→ `Navbar`).

**`useActiveSection(sectionIds)`** (`utilities/useActiveSection.js`)
- **Purpose:** scrollspy — the id of the section in the viewport's middle band.
- **Inputs:** stable array of ids. **Output:** `activeId | null`.
- **Logic:** `IntersectionObserver` with `rootMargin: '-40% 0px -45% 0px'`;
  sets active on intersect, clears only when the *active* one leaves.
- **Used by:** `Navbar` (nav highlight), `HeroSection` (dashboard active card).

**`useCountUp(target, { duration, start })`** (`utilities/useCountUp.js`)
- **Purpose:** animated number that glides from previous to `target`.
- **Logic:** Framer `animate()` with expo-out ease; reduced motion snaps.
- **Used by:** MIS (KPIs, similarity), Image Search similarity, etc.

**`useMagnetic(max)`** (`utilities/useMagnetic.js`)
- **Purpose:** subtle magnetic hover (element leans toward pointer, springs back).
- **Output:** `{ style: {x,y}, onMouseMove, onMouseLeave }` to spread onto a
  motion element. **(inference)** available helper; low usage.

**`useMousePosition()`** (`utilities/useMousePosition.js`)
- **Purpose:** global `{x,y}` cursor position (passive `mousemove`). Simple helper.

**`usePrefersReducedMotion()`** (`utilities/usePrefersReducedMotion.js`)
- **Purpose:** OS reduced-motion preference, shared efficiently.
- **Logic:** one module-level `matchMedia` listener + a subscriber `Set`, so
  every component shares a single OS listener. Returns a boolean.
- **Used by:** nearly every animated component to gate/short-circuit motion.

**`usePhotoshootMachine()`** (`utilities/usePhotoshootMachine.js`) — **the FSM.**
- **Purpose:** the photoshoot studio's finite state machine.
- **States (`STATUS`):** `Dormant → Awakened → Dressing → Framing → Consoling →
  Revealing → Reviewing`.
- **Sub-fields:** `consoleStageIndex`, `revealedCardCount`.
- **Reducer actions:** `AWAKEN` (one-time), `SELECT_FABRIC`→Dressing,
  `SELECT_CAMERA`→Framing, `GENERATE`→Consoling, `ADVANCE_CONSOLE_STAGE`,
  `CONSOLE_COMPLETE`→Revealing (resets both counters — comment explains why the
  card reset lives here, not in `GALLERY_COMPLETE`), `REVEAL_CARD` (cap 7),
  `GALLERY_COMPLETE`→Reviewing. `STAGE_LOCKED = {Consoling, Revealing}` blocks
  fabric/camera/generate.
- **Selectors** (components never compare status strings inline):
  `isConsoleVisible`, `isGalleryVisible`, `isStageDimmed`.
- **Output:** `{ ...state, awaken, selectFabric, selectCamera, generate,
  advanceConsoleStage, consoleComplete, revealCard, galleryComplete }` — all
  dispatchers memoized with `useCallback`.
- **Used by:** `PhotoshootSection`.

**`useWeaveParticles(canvasRef, active, particleCount)`** (`utilities/useWeaveParticles.js`)
- **Purpose:** the fabric-weave canvas particle field (gold/silver particles
  redirected along the garment's leading edge). Runs entirely on `<canvas>` via
  `requestAnimationFrame`; reads `--gold`/`--silver` from computed styles;
  gated by `active`. **Used by:** `WeaveParticles` (photoshoot).

### Built-in React hooks (where the important ones live)

- `useReducer` — the FSM (`usePhotoshootMachine`).
- `useRef` — every phase clock's timers, DOM measurement, avoiding per-frame
  re-render (Data Entry flow clock, Image Search counter).
- `useLayoutEffect` — DOM measurement before paint (Data Entry path geometry;
  AIAgentCard target existence).
- `useMemo`/`useCallback` — stable callbacks to memoized children
  (`PhotoshootSection`), derived active fabric.
- `useInView` (Framer) — chart/dashboard entrance triggers.
- `useMotionValue`/`useSpring`/`useTransform`/`useAnimationFrame` (Framer) —
  parallax, magnetic hover, the Data-Entry flow clock.

---

## 9. Utility files

**`smoothScroll.js`** — Premium in-page smooth scrolling. Exports
`smoothScrollToSection(id)`: replaces native `scroll-behavior:smooth` (linear,
inconsistent across engines) with a `requestAnimationFrame` ease-in-out-cubic
scroll whose duration scales with distance (clamped 550–1300ms). The visitor's
own wheel/touch cancels it instantly (never fights the user); honours reduced
motion (jumps). Returns `false` if the target isn't on the page. Module-level
`current` tracks the active animation so a new call cancels the old. **Used by:**
`App` (ScrollManager), `Navbar`, `Footer`, `ScrollIndicator`, `AIAgentCard`.

**`createDissolveMask.js`** — Generates (once, cached) two PNG data-URL noise
alpha masks used by the fabric weave so a plain opacity ramp reads as a
grain-by-grain dissolve. `createDissolveMasks()` → `{ mask, maskInverted }`.
SSR-safe (returns empty strings without `document`).

**`resolveAssetPath.js`** — **The single source of truth for image path
resolution.** The on-disk folder/filenames are inconsistent (mixed casing,
typos like "brush botanical print", double spaces, "Pure" inserted), so every
quirk is encoded in explicit maps (`FOLDER`, `CAMERA_STEM`, `GALLERY_STEM`) and
this file is the only place that knows them. Exports `DEFAULT_FABRIC`,
`resolveSequenceStill(cameraCode, fabric)` → `{avif, webp, src}` for a
`<picture>`, and `resolveGallerySrc(galleryTypeId, fabric)` → URL or `null`
(components render a placeholder for null, e.g. rear-view). Only ever produces
`/assets/images-webp/...` paths (space-encoded); never references the PNG masters.

(The hooks in `utilities/` are documented in §8.)

---

## 10. Animation system

**Library:** almost everything is **Framer Motion**; the rest is **CSS
keyframes** (in `index.css`) and **SVG SMIL** (`<animateMotion>`/`<animate>`) for
"free while offscreen" ambient pulses. No GSAP, no Canvas animation library
(the two canvas effects — weave particles, dissolve masks — are hand-rolled
`requestAnimationFrame`).

**Timing is centralized.** `animations/motionTokens.js` holds every raw curve/
duration/spring/stagger/weave-window value; `animations/variants.js` holds the
reusable Framer variants. The canonical premium ease is expo-out
`[0.16, 1, 0.3, 1]` (redefined locally as `EASE` in many files for convenience).

**Animation techniques in use:**
- **Entrance reveals** — `whileInView` + `fadeUp`/`fadeIn`/`scaleIn` variants,
  with `viewport={{ once: true, margin: ... }}`, staggered via
  `staggerChildren`/`delayChildren`.
- **Motion values + springs + transform** — pointer parallax (Hero), magnetic
  hover (`useMagnetic`), theme-toggle thumb.
- **`pathLength` draw-on** — every thread/circuit/construction-line SVG (Silk
  thread, feature weave, blueprint lines, MIS charts, workflow path).
- **`AnimatePresence`** — modal, mobile menu, gallery collapse, chat bubbles,
  scene swaps (MIS/Data-Entry), console/gallery exit dissolves.
- **`useAnimationFrame` imperative clocks** — the Data-Entry workflow particle
  (measured arc-length traversal without per-frame re-render) and Image-Search
  inventory counter.
- **`layoutId`** — the Sam chat panel's Voice/Text tab thumb.
- **SVG SMIL** — `AmbientIntelligence` pulses, `SilkThread` head, hero-panel
  ambient — chosen because SMIL animations don't cost anything while off-screen.
- **CSS keyframes** — the bespoke breathing glows, shimmer sweeps, particle
  floats, scanning beams, `dotPulse`, `active-dot`, etc. (all in `index.css`).
- **Reduced motion** — `usePrefersReducedMotion` (and the CSS query in
  `smoothScroll`) short-circuits loops and jumps demos to their finished state.

**The signature "AI is working" effects:**
- **Fabric weave** (photoshoot) — dissolve masks + canvas particles + timed
  weave windows.
- **Golden thread weave** (hero) — button→panel bezier thread + card ripple.
- **Workflow flow particle** (data entry) — measured path clock lighting nodes.
- **AI-vision scan** (image search + `AIEmployeeTitle goldEffect="scan"`) —
  grid/beam/brackets/detection points; per-letter scan on the title.
- **Circuit underlay** (`AmbientIntelligence`) — reusable blueprint pulses.

---

## 11. Styling system

**Two layers working together:**

1. **Tailwind utility classes** for layout, spacing, sizing, typography, flex/
   grid — used directly in `className`. Config in `tailwind.config.js`
   (`darkMode: 'class'`, extended font/colors/screens).
2. **CSS custom properties (design tokens) + bespoke classes** in
   `src/index.css` (3,523 lines) for *everything visual that must be
   theme-aware or animated*. Inline `style={{ color: 'var(--text-primary)' }}`
   is the dominant coloring method — components reference tokens, not raw hexes.

**Design tokens (`:root` and `.dark` in `index.css`):**

| Token | Light | Dark | Meaning |
|---|---|---|---|
| `--bg-primary` | `#F6F7F9` | `#0F0E0C` | page background |
| `--bg-secondary` | `#F0F2F5` | `#1C1A17` | panels/stages |
| `--bg-glass` | `rgba(252,253,255,.66)` | `rgba(20,18,15,.78)` | frosted glass surfaces |
| `--bg-elevated` | `#FCFDFE` | `#201E1A` | raised surfaces |
| `--text-primary/secondary/muted` | dark neutrals | warm off-whites | text hierarchy |
| `--gold` / `--gold-bright` | `#2A5B96` / `#4A7FC0` | `#6FA8DC` / `#8FC1EE` | the brand accent (blue, despite the name) |
| `--gold-rgb` / `--gold-bright-rgb` | raw triplets | raw triplets | so JSX can build theme-correct `rgba(var(--gold-rgb), a)` glows |
| `--silver` | `#A8A29C` | `#B8B2AA` | secondary accent |
| `--border` / `--border-subtle` | blue-tinted alphas | blue-tinted alphas | hairlines |
| `--shadow-sm/md/lg/card` | skylight+contact+ambient | black-based | elevation (light theme: blue-tinted = "air", not "dirt") |
| `--studio-light` | warm blue glow | warm blue glow | photoshoot/MIS stage light |
| `--misx-*` | (chart palette) | (chart palette) | MIS chart series/sequential/status/grid/axis colors |

**Theme system:** the `.dark` class on `<html>` (toggled by `useTheme`) swaps
the entire token set — no JS re-styling needed anywhere. **The brand "gold" is
actually blue** — the token names are historical; the palette shifted to a
sapphire/daylight system (per the atmosphere bibles). Light theme is
deliberately "paper white under soft daylight" (neutral-cool, never pure white),
with blue arriving as *light* (shadows/borders/ambient), governed by
`documentation/light-theme-atmosphere-bible.md`.

**Typeface:** self-hosted **Plus Jakarta Sans** variable font (200–800 axis),
declared via `@font-face` in `index.css` with `latin` + `latin-ext` subsets
(latin-ext carries ₹). The variable axis is why the design can use in-between
weights like `font-[280]` and `font-[680]`.

**Bespoke class families in `index.css`** (named prefixes tell you the owner):
`btn-primary/secondary/glow`, `glass`, `ambient-sweep`, `hero-*`, `mesh-blob`,
`particle`, `mis-*`/`misx-*` (MIS), `de-*`/`dex-*` (data entry), `ca-*`
(calling), `ais-*` (image search), `ps-*` (photoshoot showcase), `sbp-*` (smart
planning), `amb-*`/`amb-intel-*` (ambient canvas/intelligence), `footer-*`,
`logo-*`, `theme-*`, `skip-link`. Light-mode and dark-mode variants of ambient
rigs are CSS-gated.

**Global base:** `box-sizing: border-box`, `scroll-behavior: smooth`, skip-link,
`#main-content:focus { outline:none }`.

---

## 12. Assets

| Type | Location | Who uses it | How |
|---|---|---|---|
| **Product WebP (photoshoot stills/gallery)** | `public/assets/images-webp/<Fabric>/<shot>.webp` | ModelViewport, GalleryCard | resolved by `resolveAssetPath.js` (space-encoded URLs) |
| **PNG masters (photoshoot)** | `assets/images/<Fabric>/*.png` | source only | never referenced at runtime; converted to WebP |
| **Fabric thumbnails** | `assets/images/fabrics-webp/*.webp` (masters in `fabrics/`) | FabricSwatch | bundled via `import.meta.glob` + `fabricThumbUrl()` (`photoshootData.js`) |
| **Showcase hero images** | `assets/images/AI Model Photoshoot Main Website WebP/{fabric,model}_photo.webp` | PhotoshootHeroSection | direct `import` |
| **Image-search product photos** | `assets/ai-search-images-webp/1..19.webp` (masters in `ai-search-images/`) | ImageSearchExperience | bundled via `import.meta.glob` + `imageFor()` (`imageSearchData.js`) |
| **Sam narration audio** | `public/assets/audio/sam_audio.mp3` | CallingAgentSection | `new Audio(SAM_AUDIO_SRC)` |
| **Parent-brand logo** | `public/assets/footer/vastra-logo.webp` | Footer SaturnLogo | `<img src=...>` |
| **Fonts** | `public/fonts/plus-jakarta-sans-*.woff2` | `@font-face` in index.css | preloaded in `index.html` |
| **Icons/logos (favicons)** | `public/favicon*`, `apple-touch-icon.png`, `og/` | `index.html`/manifest | link tags |
| **Inline SVG icons** | in components | everywhere | hand-drawn (agent icons, Sam, silhouettes, glyphs) — no icon library |

**Two-tree convention:** `assets/` holds **source masters** consumed by Vite
(`import` / `import.meta.glob`), which bundles + hashes them. `public/` holds
files **served verbatim** at the site root (referenced by literal `/assets/...`
paths, resolved by `resolveAssetPath.js` or written directly). WebP everywhere;
PNG masters are never shipped.

---

## 13. Data flow (walkthroughs)

### Flow A — First paint of the landing page
1. Browser requests `/`; host serves `dist/index.html` (its `<head>` already
   correct for the homepage, baked by `generate-route-html.js`).
2. `main.jsx` mounts `<App>` inside `<BrowserRouter>`.
3. `App` renders providers + `AmbientCanvas` + `Navbar` + the `/` route
   (`HomePage`, eager — no Suspense wait).
4. `Seo` runs its effect (title already correct; keeps it correct on future nav).
5. `AmbientCanvas` attaches a scroll listener and sets the hero's light hue.
6. Each section's `whileInView` entrance fires as it enters the viewport; each
   self-running demo's `IntersectionObserver` flips its `running` flag and its
   phase clock starts.

### Flow B — "Watch AI Features" (hero golden thread)
1. User clicks the button → `HeroSection.handleWatchFeatures(e)`.
2. It measures the button and the workforce panel, computes `threadGeometry`,
   bumps `weaveId`, sets `isWeaving=true`.
3. `FeatureThreadWeave` draws the bezier thread button→panel over
   `THREAD_DURATION` (0.6s).
4. A scheduled timeout sets `illuminateSignal = Date.now()`; the dashboard's
   panel glow fires and each `AIAgentCard` ripples on a per-index stagger.
5. A later timeout sets `isWeaving=false`; `AnimatePresence` exits the thread.
6. Timeouts are tracked in a ref and cleared on unmount.

### Flow C — Photoshoot studio (FSM), a full generate
1. Section scrolls to ≥40% → IntersectionObserver dispatches `AWAKEN`
   (Dormant→Awakened, observer disconnects).
2. User clicks a fabric → guard checks `locked`; `setActiveFabricId` +
   `selectFabric()` → Dressing; `ModelViewport` runs the weave dissolve.
3. User clicks a camera → `selectCamera()` → Framing; `ModelViewport` swaps the
   still via `resolveSequenceStill`.
4. User clicks Generate → `generate()` → Consoling; `AIConsole` **lazy-loads**,
   plays 5 stages (first run) dispatching `advanceConsoleStage`, ends with
   `handleConsoleComplete` → sets `hasGeneratedThisSession`, dispatch
   `consoleComplete` → Revealing (counters reset).
5. `GalleryReveal` **lazy-loads**, reveals 7 cards on a stagger (`revealCard`),
   then `galleryComplete` → Reviewing. Cards stay visible.
6. Selecting a new fabric while Reviewing soft-collapses the gallery
   (`AnimatePresence` exit) and returns to Dressing.

### Flow D — Book a demo (the only real egress)
1. Any `BookDemoButton` → `useBooking().openBooking()` → `BookingProvider`
   sets `open=true` → `BookDemoModal` animates in.
2. User fills the form; `validate()` checks required fields on submit.
3. On valid submit: `status='loading'`, `buildWhatsappBookingUrl(values)`
   composes a `wa.me?text=...` URL, a short beat, then `window.open(url)`.
4. `status='success'` shows a confirmation with a manual fallback link (in case
   the popup was blocked) and the phone number.

### Flow E — Client-side navigation to a feature page
1. A `<Link>`/nav click changes the route; `Suspense` shows a blank fallback
   while the lazy chunk loads (sub-second).
2. `ScrollManager` focuses `#main-content`, resets scroll (or smooth-scrolls to
   a hash), `Seo` updates title/description/canonical.
3. The page's fade-in `motion.div` plays; its demo's phase clock starts on view.

---

## 14. Imports graph

**Entry points:** `index.html` → `main.jsx` → `App.jsx`.

**Central hubs (imported by many):**
- `usePrefersReducedMotion` — imported by ~all animated components.
- `content/contact.js` — Navbar, booking, launch page, closers.
- `booking/BookDemoButton` + `BookingProvider` — App + most sections.
- `AIEmployeeTitle` — every workforce section.
- `smoothScroll` — App, Navbar, Footer, ScrollIndicator, AIAgentCard.
- `GlowWave`/`trackCursor` — every premium CTA.
- `motionTokens` / `variants` — photoshoot subsystem / several sections.
- `misChartTheme` — every MIS chart + KPI + live dashboard.
- `seoConfig` — `Seo.jsx` (runtime) **and** `generate-route-html.js` (build).

**Leaf nodes (imported by ~nobody, they only consume):** `SamCharacter`, the 7
chart components, `FabricSwatch`, `GalleryCard`, `ScrollIndicator`, `AISparkle`,
error boundaries.

**Everything depends on:** `react`, `framer-motion`, `index.css` (design
tokens), and the design bibles conceptually.

**Notable cross-tree reuse:** sections are imported by both `HomePage` and their
dedicated pages (via `titleAs`); `PhotoshootHeroSection` imports showcase images
directly; `import.meta.glob` in `imageSearchData.js`/`photoshootData.js` pulls
whole asset folders into the bundle.

---

## 15. Dependency graph (key files)

| File | Depends on | Imports | Exports | Relationship |
|---|---|---|---|---|
| `App.jsx` | booking, canvas, seo, navbar, pages, useTheme, smoothScroll | many | `App` | root composition hub |
| `usePhotoshootMachine.js` | react | `useReducer/useCallback` | FSM hook + `STATUS` + selectors | brain of the studio |
| `PhotoshootSection.jsx` | FSM, photoshootData, motionTokens, ~13 photoshoot components | many | `PhotoshootSection` | studio orchestrator |
| `resolveAssetPath.js` | — (pure) | none | `resolveSequenceStill`, `resolveGallerySrc`, `DEFAULT_FABRIC` | only place that knows disk paths |
| `misData.js` | — (pure data) | none | `QUESTIONS`, `LIBRARY_QUESTIONS`, … | MIS content source of truth |
| `misChartTheme.js` | index.css tokens | none | color roles + formatters | every chart/KPI |
| `MISChart.jsx` | 7 chart components | them | dispatcher | maps `type`→component |
| `seoConfig.js` | — (pure) | none | `SEO_CONFIG`, `seoFor`, FAQs, builders | used at runtime + build |
| `generate-route-html.js` | seoConfig, fs/path | node builtins + seoConfig | (script) | build-time HTML emitter |
| `contact.js` | — (pure) | none | phone/WA constants + URL builder | every demo CTA |
| `BookingProvider.jsx` | BookDemoModal | react context | `useBooking`, provider | single global modal |
| `imageSearchData.js` | `import.meta.glob` assets | none | `PRODUCTS`, `CYCLES`, `imageFor`, … | image-search content |
| `experienceScript.js` | — (pure) | none | prompt/recognitions/fields/cascade | data-entry content |
| `callingData.js` | — (pure) | none | scenarios/features/intro/prompts | calling content |

---

## 16. Build process

**`npm install`** — installs the deps in §2. Sets up Vite, React, Tailwind,
Framer, sharp, etc.

**`npm run dev`** (`vite`) — starts the dev server on port 3000 (auto-opens).
Serves `index.html`, transforms JSX on the fly, HMR for instant updates, resolves
`import.meta.glob` asset maps, processes Tailwind/PostCSS. The homepage default
SEO block is what you see in dev (per-route rewriting only happens at build).

**`npm run build`** (`vite build && node scripts/generate-route-html.js`):
1. **`vite build`** — Rollup-bundles the app: tree-shakes, minifies,
   **code-splits** each `React.lazy` page into its own chunk, hashes and copies
   assets (including `import.meta.glob`-imported WebP), processes CSS, and writes
   `dist/` with `dist/index.html` (the homepage shell).
2. **`generate-route-html.js`** — reads `dist/index.html` as a template and, for
   each route in `SEO_CONFIG`, writes `dist/<route>/index.html` with that route's
   full baked `<head>` (title/desc/robots/canonical/OG/Twitter/JSON-LD). Now
   every known deep link is a real file.

**How React loads at runtime:** the static HTML loads the hashed main JS module;
React mounts into `#root` (CSR). Visiting a lazy route triggers a dynamic
`import()` that fetches that page's chunk (blank Suspense fallback meanwhile).

**How assets are processed:** PNG masters → WebP via the `sharp` scripts
(pre-build, manual); Vite bundles/hashes `import`ed and `import.meta.glob`ed
assets; `public/` files are copied verbatim.

**Deployment (inference, per `vercel.json`):** deploy `dist/` to Vercel as a
static site. `trailingSlash:false`, long-cache immutable `/assets/*`, security
headers globally. No SPA catch-all rewrite is needed because every route is a
real file and unknowns fall through to `public/404.html`.

**Image-prep scripts** (`npm run optimize-images`, `convert-showcase-images`,
`convert-ai-search-images`, `convert-fabric-images`) are run manually when new
source art lands; they are not part of `npm run build`.

---

## 17. Learning notes (concepts taught by this repo)

- **Component** — a function returning JSX (UI). This app is ~120 of them.
- **JSX** — HTML-like syntax compiled to `React.createElement` calls by
  `@vitejs/plugin-react`.
- **Hook** — a `use*` function letting a component "hook into" React features
  (state, lifecycle). See §8.
- **`useState`** — local reactive state; changing it re-renders. The phase index
  of every demo is `useState`.
- **`useEffect`** — run side effects after render (timers, observers, listeners);
  the returned function cleans up. This app's cleanup discipline (clearing
  timeouts/observers on unmount) is worth studying.
- **`useRef`** — a mutable box that survives renders without causing them; used
  for DOM nodes and for driving animation imperatively (no per-frame re-render).
- **`useReducer`** — state via `(state, action) => newState`; ideal for a state
  machine (the photoshoot FSM).
- **Context** — pass data without prop-drilling; here just the booking modal.
- **Render / re-render** — React recomputes the tree when state/props change,
  diffs against the previous **Virtual DOM**, and patches only what changed.
- **Virtual DOM** — React's in-memory tree; makes updates cheap.
- **Prop** — read-only input to a component (e.g. `titleAs`, `phase`).
- **Lazy loading (`React.lazy` + `Suspense`)** — defer a component's code until
  needed; here, non-home pages and the photoshoot console/gallery. Shrinks the
  initial bundle.
- **Code splitting** — Vite emits those lazy imports as separate chunks.
- **Tree shaking** — the bundler drops unused exports; why importing one helper
  from a big file is cheap.
- **`IntersectionObserver`** — a browser API firing when an element enters/leaves
  the viewport; the site's scrollspy, "awaken," and "pause offscreen" logic.
- **`requestAnimationFrame`** — schedules work before the next paint; the basis
  of `smoothScroll`, the weave canvas, and the Data-Entry flow clock.
- **Finite state machine** — explicit states + guarded transitions; the
  photoshoot studio. Prevents impossible states (e.g. selecting fabric mid-render).
- **Design tokens** — CSS custom properties as the single palette; theme switch
  = swap the token set on `<html>`.
- **Variable font** — one font file spanning a weight range, enabling exact
  in-between weights.
- **CSR vs baked SEO** — React renders on the client, but each route's `<head>`
  is baked into static HTML so non-JS crawlers see correct metadata.
- **JSON-LD / schema.org** — structured data for search engines (Organization,
  Service, FAQPage).
- **Reduced motion** — respecting `prefers-reduced-motion`; the site jumps demos
  to their end state instead of animating.

---

## 18. Story mode

When a visitor arrives, **`main.jsx`** is the stagehand who opens the theatre and
hands the keys to the **`BrowserRouter`** — the usher who decides which room the
guest may enter. **`App.jsx`** is the theatre manager: before the show it turns
on the house systems — it wakes the **`BookingProvider`** (who keeps a single
"book a demo" telephone in his pocket for the whole building), rolls out the
**`AmbientCanvas`** (a vast sky-light rig that quietly changes hue as the guest
walks from room to room), posts the **`ScrollManager`** at the door (to seat
each guest gently at the top of every new room), whispers to **`Seo`** to keep
the marquee accurate, and raises the **`Navbar`** overhead.

For the guest who enters the main hall (`/`), **`HomePage`** is the tour guide,
walking them past six exhibits in a deliberate order. First the **Hero** — a
grand foyer where the words "Meet Your **AI** Workforce" unfurl letter-band by
letter-band, and a live dashboard shows six specialists "coming online" one by
one. Pull the lever marked *Watch AI Features* and a **golden thread** leaps from
your hand to the dashboard and lights each card in turn — the building announcing
its staff.

Walk on and each specialist performs *for you, by itself*: the **Photoshoot**
turns a fabric into a model before your eyes; the **MIS Assistant** thinks, then
paints dashboards and writes a report; the **Data Entry Operator** reads a spoken
order and fills five documents while a golden particle traces the workflow; **Sam
the Calling Agent** places calls, notes feedback, and can even introduce himself
aloud; **Image Search** scans a garment and finds its lookalikes inside your own
catalogue; **Smart Business Planning** assembles a workflow out of converging
light. None of them wait for instructions — each has its own inner clock
(`IntersectionObserver` + phase machine), and each politely goes still when you
scroll away, so the theatre never wastes electricity on an empty room.

Should you want to *touch* one, a door marked *Try it Now* opens a private studio
in a new tab (the **PhotoshootStudioPage**, **MISExperiencePage**, or
**DataEntryExperiencePage**), and — cleverly — the *Home* button in that private
room remembers which door you came through (`window.opener`) and simply walks you
back, rather than rebuilding the whole foyer.

At the end of the tour, the **FinalConversionSection** gathers all six
specialists into one line-up and offers the single telephone the manager kept in
his pocket. However you reach it — a card CTA, the closing band, the navbar —
it's always the *same* phone (`BookingProvider`), and picking it up composes a
tidy WhatsApp message with your details already written. The **Footer** dims the
lights like a closing chapter, a small blue Saturn breathing in the corner.

---

## 19. Glossary

- **DOM** — the browser's live tree of page elements.
- **Virtual DOM** — React's in-memory copy used to compute minimal updates.
- **JSX** — HTML-like syntax inside JS, compiled to function calls.
- **Component** — a reusable UI function returning JSX.
- **Render** — producing the UI description from current state/props.
- **Re-render** — running a component again after state/props change.
- **State** — data a component owns that, when changed, triggers a re-render.
- **Prop** — a read-only value passed into a component.
- **Hook** — a `use*` function exposing React features to components.
- **Context** — React's prop-drilling-free shared value (here: booking modal).
- **Reducer** — a `(state, action) → state` function; powers the photoshoot FSM.
- **Memo / `useMemo` / `useCallback` / `React.memo`** — caching a value/function/
  component to avoid needless recomputation or re-render.
- **Ref** — a mutable container that persists across renders without causing them.
- **Suspense** — React boundary that shows a fallback while lazy code loads.
- **Lazy loading** — deferring a component's code until first needed.
- **Bundle / chunk** — the JS files the bundler emits; chunks are split-out
  pieces loaded on demand.
- **Module** — one JS file's exports.
- **Tree shaking** — removing unused exports from the bundle.
- **Hydration** — attaching React to server-rendered HTML. *This app does not
  hydrate server-rendered markup; it renders client-side into a static shell.*
- **CSR (Client-Side Rendering)** — the browser builds the UI with JS.
- **FSM (Finite State Machine)** — explicit states + guarded transitions.
- **Motion value / spring / variant** — Framer Motion primitives for animated
  values, physics easing, and named animation states.
- **`pathLength`** — an SVG stroke fraction (0→1) used to "draw" a line.
- **SMIL** — SVG's built-in animation (`<animateMotion>`), free while offscreen.
- **IntersectionObserver** — viewport-entry/-exit callback API.
- **`requestAnimationFrame`** — schedule work before the next repaint.
- **Design token** — a named CSS custom property acting as the single source for
  a color/shadow/etc.
- **Variable font** — one font file covering a continuous weight range.
- **JSON-LD / schema.org** — machine-readable structured data for search engines.
- **`prefers-reduced-motion`** — an OS accessibility setting the site honours.
- **`import.meta.glob`** — Vite feature that bundles a whole folder of files.

---

## 20. Final architecture summary — the city

If VastraApp.ai were a city:

- **The roads** are **React Router** — the streets connecting the districts
  (`/`, the feature pages, the interactive studios). Most streets are *paved on
  demand* (`React.lazy`), so the city loads its downtown first and builds side
  streets only as you drive to them. The **`ScrollManager`** is the traffic cop
  who resets you to a sensible spot at every intersection.

- **The buildings** are the **sections and pages** — the Hero foyer, the six
  specialist pavilions, the studios. Each building has its own interior life.

- **The electricity** is **React state + Framer Motion** — the current that makes
  everything move. Most buildings run on their own **phase-clock generators**
  (`IntersectionObserver` + `useState` + timers), and they *shut off the power
  when nobody's inside* to save the grid.

- **The transport** moving goods around is the **props + Context** system —
  parents hand values down to children; the one city-wide utility line is the
  **BookingProvider** (a single telephone exchange every building taps into).

- **The control room** is **`App.jsx`** — where the manager boots the sky-lights,
  the marquee, the traffic cop, and the route table before opening the doors.
  Beside it, the **`usePhotoshootMachine` FSM** is the signal-box that keeps the
  studio's trains from colliding.

- **The workers** are the **~120 components** — from the headline-revealer and
  the sparkle to Sam the calling agent and the seven hand-built chart-makers.
  Each does one job.

- **The warehouses** are the **data/asset stores** — `misData.js`,
  `imageSearchData.js`, `experienceScript.js`, `callingData.js`, `photoshootData.js`
  (the goods/copy), and the `assets/`+`public/` image/audio/font depots. Workers
  fetch from the warehouse; they never manufacture goods themselves. The
  **`resolveAssetPath.js`** clerk is the only one who knows the warehouse's messy
  shelf labels.

- **The communication network** is two-part: internally, **CSS design tokens**
  are the shared language every worker speaks (change one word — a token — and
  the whole city re-paints, light or dark); externally, the **SEO layer**
  (`seoConfig` + the build-time HTML emitter + JSON-LD) is the city's press
  office, making sure crawlers and social scrapers see the right billboard even
  though they never step inside.

- **The citizens** are the **visitors** — and every road, building, and worker
  exists to walk them, unhurried and impressed, toward one door: **Book a Live
  Demo**, where the city hands them a pre-written note and points them to
  WhatsApp.

The city's founding law is written in `documentation/` — the motion, UI, and
atmosphere "bibles" that every worker obeys. Read those next; this handbook is
the map, and they are the constitution.

---

*End of handbook. Generated as a documentation-only exercise — no source code was
modified.*
