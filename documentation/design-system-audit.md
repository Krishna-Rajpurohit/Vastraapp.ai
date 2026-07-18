# Design Bible

**Status: Living reference.** This is the first full authoring of this document — it consolidates the visual system already shipped across Hero, AI Model Photoshoot, AI MIS Assistant, AI Data Entry Operator, AI Image Search, and AI Calling Agent. Every value below is verified directly against the current `src/index.css`, `tailwind.config.js`, and component source as of this writing — nothing is proposed or aspirational unless explicitly marked **Recommendation**.

This document is the site-wide umbrella. Where a deeper, section-specific authority already exists, it's credited and deferred to rather than duplicated:

- [ui-design-bible.md](./ui-design-bible.md) — the original extraction of this system from Hero, written to spec the Photoshoot build. Still accurate; this document broadens its scope to every section and adds what it didn't cover (Grid & Layout, Data Visualization, Logo, Imagery, Brand Identity).
- [motion-design-bible.md](./motion-design-bible.md) — authoritative for every easing curve, spring, duration, and stagger token. Motion is intentionally out of this document's scope.
- [photo-direction-guide.md](./photo-direction-guide.md) / [asset-production-bible.md](./asset-production-bible.md) — authoritative for photographic/generated-image creative direction and technical specs.
- `content-guidelines.md` — would own brand *voice*, tone, and copy; never authored (empty skeleton removed 2026-07-17); Brand Identity below covers only the *visual* expression of identity, not verbal tone.

---

## Brand Identity

VastraApp.ai presents itself as an **AI Workforce** — not a dashboard of tools, but a set of named AI employees (Photoshoot, MIS Assistant, Data Entry Operator, Image Search, Sam the Calling Agent), each demoed as a living, self-running scene rather than a static feature list. The product visually argues that AI-driven back-office work can look as considered as a luxury fashion brand, not as a utilitarian SaaS tool.

The target audience was never formally documented (the empty `project-charter.md` skeleton was removed 2026-07-17), but the product surface itself (garment photoshoot generation, textile ERP data entry, apparel sales dashboards, ₹-denominated lakh/crore reporting) points toward Indian textile and garment manufacturers/wholesalers as the intended buyer — a B2B trade audience, not end consumers. This should inform tone as premium and trustworthy rather than playful.

Four personality traits are already load-bearing in the shipped design, each backed by a concrete rule rather than an abstract adjective:

| Trait | How it's actually expressed |
|---|---|
| **Calm confidence** | Motion is never abrupt (motion-design-bible §0); only one high-intensity animation runs at a time; no ambient loop runs faster than a 13s cadence. |
| **Restraint over decoration** | One accent color exists in the entire palette (gold). It's never a large fill — only an edge, glow, ring, or single emphasis word. |
| **Precision** | Type, spacing, radius, and shadow all come from small, closed, named scales (below) — nothing in the shipped UI reaches for an arbitrary one-off value. |
| **Quiet intelligence** | The "AI thinking" moments (Console, MIS auto-typing, Sam's states) are the only places motion is allowed to take center stage — intelligence is dramatized, chrome is not. |

This section documents visual identity only. Verbal brand voice, tone-by-context, and terminology remain unauthored — the empty `content-guidelines.md` skeleton was removed 2026-07-17; author it fresh if verbal voice needs documenting.

---

## Color System

Every color is a CSS custom property on `:root` (light) and `.dark` (dark), toggled by `useTheme.js` adding/removing `.dark` on `<html>` and persisted to `localStorage` (`vastra-theme`). **No component hardcodes a hex value for text, background, or border — every use goes through a token.**

> **Don't reach for `tailwind.config.js`'s `gold` / `gold-dark` / `silver` / `ivory` / `charcoal` color utilities.** They're declared in config but wired to nothing — confirmed zero usages anywhere in `src`. They don't switch with the theme and will silently produce the wrong color in dark mode if ever used. Every color decision below routes through the CSS custom properties, consumed via `var(--token)` in inline `style`, never a Tailwind color class.

### Primary Palette

The one accent color in the entire system.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--gold` | `#2A5B96` | `#6FA8DC` | Accent — icons, active/selected states, focus ring, the logo's `.ai`, the one emphasis word per heading |
| `--gold-bright` | `#4A7FC0` | `#8FC1EE` | Gradient highlight stop, paired with `--gold`, never used alone |

**Verified contrast (updated post Gold Luxury → Blue AI Luxury re-color):** `--gold` (token name unchanged; value is now sapphire) on bare `--bg-primary` measures ~6.6:1 in light mode and ~7.6:1 in dark mode — both pass WCAG AA/AAA directly on the bare background. The previous gold value measured ~2.1:1 in light mode and failed even the relaxed large-text threshold, which is why every accent-text/icon placement was historically routed onto a tinted chip, pill, or glass surface (`rgba(42,91,150,0.08–0.1)` or `--bg-glass`) rather than the bare background. That routing is unchanged in the shipped components (a layout matter, out of scope for this color-only pass) and remains the reused convention, though it is no longer required purely for contrast.

### Secondary Palette

| Token | Light | Dark | Role |
|---|---|---|---|
| `--silver` | `#A8A29C` | `#B8B2AA` | Secondary accent — mesh-blob ambient glows, diagonal wash gradients only. Never used for text or interactive states. |

### Neutral Scale

The ivory/charcoal ramp everything else sits on.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg-primary` | `#FAFAF8` | `#0F0E0C` | Page background |
| `--bg-secondary` | `#F4F1EB` | `#1C1A17` | Secondary surface |
| `--bg-glass` | `rgba(250,250,248,0.72)` | `rgba(20,18,15,0.78)` | Glass surfaces (see Elevation & Shadow) |
| `--text-primary` | `#0A0908` | `#F5F2EC` | Headlines, primary copy |
| `--text-secondary` | `#706B63` | `#9E9890` | Body copy, subheads |
| `--text-muted` | `#9E9890` | `#6B6560` | Captions, micro-labels |
| `--border` | `rgba(42,91,150,0.18)` | `rgba(111,168,220,0.22)` | Default border — gold-tinted even in the "neutral" scale |
| `--border-subtle` | `rgba(0,0,0,0.07)` | `rgba(255,255,255,0.06)` | Low-emphasis dividers, secondary-button resting border |

**Dark mode rule:** only this table's right column changes between themes. Structure, spacing, radius, and typography never do — a component that looks structurally different in dark mode is a bug, not a design choice.

### Semantic Colors

The site's only status colors — currently defined for the MIS dashboards, written here as the canonical set for any future status UI (form validation, alerts, toasts):

| Token | Light | Dark | Role |
|---|---|---|---|
| `--misx-good` | `#1E7B34` | `#53B96E` | Positive status, upward trend |
| `--misx-bad` | `#B3402F` | `#E0785C` | Negative status, downward trend, error |
| `--misx-warn` | `#8A6116` | `#D9A94E` | Caution, at-risk status |

**Recommendation:** these three are the correct values for *any* success/error/warning state anywhere on the site, not only inside a chart. If a future form or toast needs a status color, reuse `--misx-good`/`--misx-bad`/`--misx-warn` rather than inventing a new red/green. Worth eventually promoting to unprefixed root tokens (`--color-good`, etc.) with `--misx-*` kept as an alias, since "good/bad/warn" are general-purpose, not MIS-specific — a naming change, not something this documentation pass makes unilaterally.

### Data Visualization Palette

Not in the original document skeleton — added because seven chart components (`src/components/mis/charts/`) already depend on this and no other document records it. Defined in `index.css`, consumed by *role* (not hex) from `src/components/mis/misChartTheme.js`, so theme switching needs no chart-side logic.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--misx-s1…s4` | `#A8760F` `#00836A` `#3B6FC0` `#BA4A2E` | `#BE8A33` `#25A38C` `#5F8FD8` `#CC6B47` | Categorical series — color follows the entity (e.g. always "Cotton"), never rank. Slot order is the colorblind-safety mechanism; never re-sort it. |
| `--misx-seq-1…7` | pale cream `#F1E6C8` → deep bronze `#6B4F0E` | dark bronze `#2E2817` → warm gold `#DABB6E` | Sequential gold ramp, low → high magnitude (heatmap cells only) |
| `--misx-grid` / `--misx-axis` | `rgba(10,9,8,0.06)` / `0.16` | `rgba(255,255,255,0.06)` / `0.16` | Chart gridlines / axis lines |
| `--misx-tip-bg` | `rgba(255,255,255,0.94)` | `rgba(28,26,23,0.94)` | Tooltip background |

Brand gold (`--gold`) is deliberately never used as a data mark — it stays reserved for chrome/accent so a chart never visually competes with the brand color.

---

## Typography

### Typefaces

**Plus Jakarta Sans, everywhere, no exceptions.** `system-ui, -apple-system, sans-serif` fallback. Set once on `body` in `index.css`, never redeclared per component. Loaded as a variable font — several weights below are arbitrary numeric values (`font-[280]`, `font-[350]`, `font-[680]`) rather than the standard 400/500/600/700 steps. This is intentional, not a rounding error to "fix."

### Type Scale

| Role | Size (mobile → desktop) | Weight | Tracking | Leading |
|---|---|---|---|---|
| Hero / section headline | 44–52px → 76px | 280 | `-0.03em` | `1.06` |
| Headline emphasis word (gold) | inherits | 680 | inherits | inherits |
| Supporting headline (subhead) | 17px → 21px | 350 | `-0.01em` | default |
| Body / description | 15px → 16px | 400 | default | `1.75` |
| Section eyebrow / badge | 12px | 500 | wide | default |
| Panel eyebrow (uppercase label) | 11px | 500 | widest | default |
| Panel heading | 14px | 600 | default | default |
| Card title | 13.5px | 600 | default | `snug` |
| Card description | 12px | 400 | default | `1.55` |
| Card micro-label | 10–11px | 500 | default | default |
| Logo wordmark | 17px | 600 / 300 / 400 per segment | tight | none |
| Nav link | 14px | 500 | default | default |
| Button label | 15px | 500 (primary) / 400 (secondary) | default / `-0.01em` | default |

Every one of the five "AI Workforce" sections (Photoshoot, MIS, Data Entry, Image Search, Calling Agent) reuses this exact scale through the shared `AIEmployeeTitle` component (headline row) — no section has introduced its own type size.

### Type Usage Rules

1. No new type size is introduced without matching an existing row above — a new component picks the nearest role, it doesn't invent a size between two rows.
2. The headline pattern is always two lines: a `--text-primary` line at weight 280, then one `--gold` emphasis word/phrase at weight 680 — this is `AIEmployeeTitle.jsx`, the one component every section's headline goes through.
3. Body copy is capped at a fixed measure (see Grid & Layout) — line length is controlled by container width, never by manually inserted line breaks.

---

## Spacing System

No custom spacing scale is declared in `tailwind.config.js` — every section uses Tailwind's stock 4px-based scale. The values below are the ones actually reached for; new components should reach for the same ones rather than picking an arbitrary pixel value.

| Use | Value |
|---|---|
| Section horizontal padding | `px-6 lg:px-10` |
| Opening-section vertical padding (Hero, Photoshoot Hero) | `pt-24 pb-28 lg:pt-32 lg:pb-32` / `pt-28 pb-24 lg:pt-36 lg:pb-32` |
| Standard-section vertical padding (MIS, Data Entry, Image Search, Calling Agent) | `pt-20 pb-20 lg:pt-24 lg:pb-28` |
| Container | `max-w-7xl mx-auto` |
| Body-copy measure | `560px` (Calling Agent, Data Entry, Image Search, MIS) — Hero runs narrower at `520px`, Photoshoot's intro copy runs wider at `540–640px` |
| Major grid gap | `gap-14 xl:gap-16` (Hero is the shipped exception — see Grid & Layout) |
| Card grid gap | `gap-3` |
| Compact stat/KPI grid gap | `gap-2` to `gap-5` |
| Card internal padding | `p-4` (small) / `p-5 sm:p-6` (panel) |
| Pill/badge padding | `px-3 py-1.5` |
| Button padding | `14px 28px` (primary) / `14px 24px` (secondary) |
| Nav height | `h-16` |
| Block margin rhythm | `mb-0.5` → `mb-1` → `mb-3` → `mb-4` → `mb-6` → `mb-7` → `mb-10` |

The margin rhythm is a deliberate sequence (eyebrow → headline → subhead → description → CTA), reused as-is by every new vertically-stacked content block rather than chosen freely per component.

---

## Grid & Layout

Not previously documented anywhere — compiled directly from every section file, since the pattern turned out to be consistent enough to name.

**Page container:** `max-w-7xl mx-auto px-6 lg:px-10`, identical in the nav and all seven sections. Nothing on the site uses a wider or narrower container.

**Two-column sections use a content-weighted split, not a strict 50/50** — the panel carrying the heavier visual (chat log, ERP form, dashboard) gets the larger fraction:

| Section | Split |
|---|---|
| Hero, Photoshoot Hero | `grid-cols-1 lg:grid-cols-2` (true 50/50 — the two sections with no asymmetric visual) |
| AI Calling Agent | `lg:grid-cols-[46fr_54fr]` |
| AI Image Search | `lg:grid-cols-[46fr_54fr]` |
| AI MIS Assistant | `lg:grid-cols-[55fr_45fr]` |
| AI Data Entry Operator | `lg:grid-cols-[54fr_46fr]` |
| AI Model Photoshoot | `grid-cols-1 lg:grid-cols-3` (fabric rail / stage / camera rail — the one three-way split on the site) |

All collapse to `grid-cols-1` below `lg`.

**Gap scale:** `gap-14 xl:gap-16` is the standard for every major two/three-column grid. Hero is the one shipped exception, at `gap-14 lg:gap-10 xl:gap-16` — the gap deliberately narrows at `lg` before widening at `xl`, because the two-column layout is tightest right at the breakpoint it first activates. New sections should use the standard `gap-14 xl:gap-16` unless a similarly-motivated exception applies.

**Compact grids** (KPI tiles, stat rows, mini dashboards) run independently of the major-grid scale: `grid-cols-2 lg:grid-cols-4` (KPI section), `grid-cols-2 sm:grid-cols-3` (workforce dashboard cards), `grid-cols-3` (inline metrics) — 2–5 `gap` units, never the major `gap-14+` scale.

**Breakpoints:** Tailwind's stock scale (`sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280) plus two project additions in `tailwind.config.js`: `2xl` 1536px, `3xl` 1920px. No inline media query exists anywhere in `src` — every responsive behavior is a Tailwind utility at one of these breakpoints.

---

## Elevation & Shadow

| Token | Light | Dark |
|---|---|---|
| `--shadow-sm` | `0 2px 8px rgba(0,0,0,0.05)` | `0 2px 8px rgba(0,0,0,0.3)` |
| `--shadow-card` | `0 4px 24px rgba(0,0,0,0.06)` | `0 4px 24px rgba(0,0,0,0.4)` |
| `--shadow-md` | `0 8px 32px rgba(0,0,0,0.08)` | `0 8px 32px rgba(0,0,0,0.4)` |
| `--shadow-lg` | `0 24px 64px rgba(0,0,0,0.10)` | `0 24px 64px rgba(0,0,0,0.5)` |

Resting state: `--shadow-card` for Card-tier surfaces, `--shadow-lg` for Panel-tier. Hover/elevated state always moves exactly one step up the scale (`--shadow-card` → `--shadow-md`) — never a custom one-off shadow. Dark-mode shadows carry up to 5× the alpha of their light equivalent, deliberately, because a dark background needs more shadow contrast to read as elevated at all.

**Glass** (the site's signature surface treatment) pairs with this scale in three tiers:

| Tier | Blur | Saturate | Radius | Shadow | Used for |
|---|---|---|---|---|---|
| Card | 16px | 150% | 16px (`rounded-2xl`) | `--shadow-card` | Dense repeated units — agent cards, gallery cards, fabric swatches |
| Standard (`.glass`) | 20px | 160% | — | — | Nav (scrolled), mobile menu |
| Panel | 24px | 160% | 24px (`rounded-3xl`) | `--shadow-lg` | The largest glass surface in a section — dashboard, AI Console |

All three share `background: var(--bg-glass)`, `border: 1px solid var(--border)`, and vendor-prefixed `backdrop-filter`. Every glass surface may carry a one-shot `.glass-reflection-sweep` — a diagonal highlight that crosses it on a ~19s loop or on entrance — reused wherever glass appears, never reinvented per component.

---

## Border Radius

| Radius | Value | Use |
|---|---|---|
| Pill | `rounded-full` | Badges, theme toggle track, status pills |
| Button | `10px` | `.btn-primary`, `.btn-secondary` |
| Icon chip | `12px` (`rounded-xl`) | Icon container inside a card |
| Card | `16px` (`rounded-2xl`) | Every Card-tier surface |
| Panel | `24px` (`rounded-3xl`) | Every Panel-tier surface |
| Focus outline | `4px` | `:focus-visible` |

Radius tracks the glass tier 1:1 — a new surface's radius is decided by which glass tier it belongs to (above), never chosen independently.

---

## Iconography

- **Style:** stroked only, never filled. `strokeLinecap="round"`, `strokeLinejoin="round"`. `strokeWidth` 1.6–2.5 — heavier for functional icons (hamburger, CTA arrow), thinner for decorative ones (theme toggle).
- **Color:** `currentColor` by default; `var(--gold)` for accent icons, `var(--text-muted)` for utility icons. Never a hardcoded hex.
- **Size scale:** 10–11px (toggle glyphs) · 15–16px (inline button icons) · 18px (scroll indicator) · 20px (card icons) · 22px (mobile menu toggle). New icons pick the nearest step.
- **Icon chip background:** `rgba(42,91,150,0.08)` — gold at 8% opacity — the standard backing for any icon sitting inside a card.

---

## Imagery Style

The site's imagery is almost entirely the AI Model Photoshoot's generated campaign photography, produced against two documents that remain the deeper authority and aren't repeated here: [photo-direction-guide.md](./photo-direction-guide.md) (art direction for all eight gallery shot types) and [asset-production-bible.md](./asset-production-bible.md) (technical specs, continuity rules, QA). The cross-cutting rules worth stating at the Design Bible level:

- **One continuity system:** one model identity, one garment silhouette, across all fabrics — only the fabric itself varies. Any drift in face, retouch, or fit between images breaks the premise.
- **One master color grade, eight deviations:** every shot type (Hero, Editorial, Lifestyle, Marketplace, Instagram, Close-up, Walking, Rear) is a defined deviation from a single base grade — never an independently-chosen look.
- **Environment follows fabric category**, not the reverse — six environment moods (Cotton, Silk, Wedding, Floral, Office, Casual), each locked to a lighting mood and backdrop, reused across every fabric in that category.
- **Delivery:** WebP primary, AVIF next-gen tier via `<picture>`, responsive `srcset` at four tiers — no image ships as a single fixed size.

**Gap:** there is no documented illustration or iconographic-imagery style beyond the Iconography section above — the `visual-language.md` skeleton (removed 2026-07-17) never defined an illustration style. If the product ever needs illustration (as opposed to photography or stroked icons), that direction doesn't exist yet and shouldn't be improvised per-component.

---

## Logo Usage

The logo is a **text wordmark only** — there is no separate icon/symbol mark. `Navbar.jsx`'s `Logo` component is the single implementation and is not rebuilt per page.

**Construction:** three flush-set spans, no gap between them, all `17px`, `tracking-tight`, `leading-none`:

| Segment | Weight | Color |
|---|---|---|
| "Vastra" | 600 (semibold) | `--text-primary` |
| "App" | 300 (light) | `--text-secondary` |
| ".ai" | 400 (normal) | `--gold` |

**Behavior:** an idle shimmer — a `::after` clone of each segment's text sweeps left-to-right per span, staggered 0/0.05s/0.1s, `2.4s`, `cubic-bezier(0.4,0,0.2,1)` (the motion bible's `ease-snap`) — fires once 1.8s after mount, then every 8s, matching the exact technique `AIEmployeeTitle`'s gold headline word reuses. On hover, all three segments pick up a soft gold `drop-shadow` glow (`rgba(42,91,150,0.28)`). Neither behavior is optional or section-specific — any future placement of the logo (footer, loading state) should reuse this component rather than re-implement it.

**Don'ts:** never split the three segments across a line break; never recolor "App" or "Vastra" to gold (gold is reserved for `.ai` only, matching the "one accent, used as the final emphasis" rule used everywhere else in the type system); never make the shimmer continuous — it's a rare, idle "alive" signal, not a loading indicator.

---

## Do's and Don'ts

**Do**
- Consume every color through its CSS custom property (`var(--token)`) — never a hardcoded hex or a Tailwind color utility.
- Put gold text/icons on a tinted or glass surface in light mode — never directly on `--bg-primary`/`--bg-secondary` (fails contrast, verified ~2.1:1).
- Reuse one of the five gradient recipes documented in `ui-design-bible.md` §6 (accent radial bloom, shimmer sweep, reflection sweep, diagonal wash, progress fill) rather than authoring a sixth.
- Move exactly one step up the shadow/glass scale on hover (`--shadow-card` → `--shadow-md`), and pick radius by glass tier, not independently.
- Reuse `--misx-good`/`--misx-bad`/`--misx-warn` for any future status color, chart-related or not.

**Don't**
- Don't reach for `tailwind.config.js`'s `gold`/`gold-dark`/`silver`/`ivory`/`charcoal` utilities — they're unwired dead config, confirmed unused anywhere in `src`.
- Don't introduce a new blur radius, border color, or radius value for a new surface — it always belongs to one of the three glass tiers already defined.
- Don't give dark mode a different layout, spacing, or type size than light mode — only color values and shadow alpha are allowed to differ.
- Don't use more than one accent color. Silver is ambient-only; gold is the only interactive/emphasis color on the site.
- Don't invent a new heading size — every headline on the site already goes through `AIEmployeeTitle`'s locked type scale.

**Known naming debt (flagged, not fixed here):** the shared heading component's CSS classes are still named `mis-hero-*` even though every section uses them. A future rename to a neutral name (e.g. `employee-title-*`) would remove a misleading reference to one specific section — that's a code change, not a documentation fix, and is out of scope for this pass.
