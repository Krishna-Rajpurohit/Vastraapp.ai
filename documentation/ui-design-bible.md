# UI Design Bible

**Status: FINAL. This is the visual source of truth for every UI element on VastraApp.ai.** Every value below is extracted directly from the shipped Hero implementation (`src/index.css`, `tailwind.config.js`, `src/components/hero/*`, `src/components/navigation/Navbar.jsx`) — nothing here is invented. Where the AI Model Photoshoot section needs a pattern Hero doesn't have yet (Fabric Selector, Gallery Card, AI Console), §11–§14 assemble it from these exact same primitives at the same intensity tiers, never a new ad hoc style. This is what "match the Hero section perfectly" means in practice: no new component invents its own blur value, border color, or radius — it picks from this document.

---

## 1. Typography

**Typeface:** Plus Jakarta Sans throughout, no exceptions. `system-ui, -apple-system, sans-serif` fallback stack. Set once on `body` in `index.css`, never redeclared per-component.

Plus Jakarta Sans is used as a variable font — several weights below are arbitrary numeric values (`font-[280]`, `font-[350]`, `font-[680]`), not the standard 400/500/600/700 steps. This is intentional and already shipped; new components are free to use the same intermediate weights, not restricted to round hundreds.

| Role | Size (mobile → desktop) | Weight | Tracking | Leading | Shipped in |
|---|---|---|---|---|---|
| Hero headline | 52px → 60px → 66px → 76px | 280 | `-0.03em` | `1.06` | `HeroContent` |
| Hero headline emphasis word | inherits size | 680 | inherits | inherits | `HeroContent` (gold) |
| Supporting headline (subhead) | 17px → 19px → 21px | 350 | `-0.01em` | default | `HeroContent` |
| Body / description | 15px → 16px | 400 | default | `1.75` | `HeroContent` |
| Logo wordmark | 17px | 600 / 300 / 400 (per syllable) | tight | none | `Navbar` |
| Nav link | 14px | 500 | default | default | `Navbar` |
| Nav utility (phone) | 13px | 400 | default | default | `Navbar` |
| Eyebrow badge | 12px | 500 | wide | default | `HeroContent` |
| Panel eyebrow (uppercase label) | 11px | 500 | widest | default | `AIWorkforceDashboard` |
| Panel heading | 14px | 600 | default | default | `AIWorkforceDashboard` |
| Card title | 13.5px | 600 | default | `snug` | `AIAgentCard` |
| Card description | 12px | 400 | default | `1.55` | `AIAgentCard` |
| Card micro-label (status/activity) | 10–11px | 500 | default | default | `AIAgentCard` |
| Scroll indicator label | 11px | 500 | widest, uppercase | default | `ScrollIndicator` |
| Button label | 15px | 500 (primary) / 400 (secondary) | default / `-0.01em` | default | `.btn-primary`/`.btn-secondary` |

**Photoshoot section mapping:** `PhotoshootIntro`'s eyebrow/headline/subhead reuse the Hero headline/subhead/eyebrow rows exactly (same component, new copy). `ConsoleStage` labels use the Panel heading row. Console checklist items and `StageStatusLine` (the section's single active-fabric-name display, per architecture §4) use the Card micro-label row. Gallery captions use the Card description row. No new type size is introduced anywhere in this document.

---

## 2. Spacing

No custom spacing scale is defined in `tailwind.config.js` — the section uses Tailwind's stock 4px-based scale throughout, exactly as Hero does. The values below are the ones Hero actually reaches for, and are the ones every new component should reach for too, rather than picking arbitrary pixel values.

| Use | Value |
|---|---|
| Section horizontal padding | `px-6 lg:px-10` |
| Section vertical padding | `pt-24 pb-28 lg:pt-32 lg:pb-32` |
| Container | `max-w-7xl mx-auto` |
| Major grid gap | `gap-10 lg:gap-14 xl:gap-16` (scales up, not down, at wider breakpoints) |
| Card grid gap | `gap-3` |
| Card internal padding | `p-4` (small card) / `p-5 sm:p-6` (panel) |
| Pill/badge padding | `px-3 py-1.5` |
| Button padding | `14px 28px` (primary) / `14px 24px` (secondary) |
| Nav height | `h-16` (64px) |
| Nav link gap | `gap-8` |
| Block margin rhythm | `mb-0.5` (micro) → `mb-1` → `mb-3` → `mb-4` → `mb-6` → `mb-7` → `mb-10` (major) |

The margin rhythm is a deliberate sequence, not a free choice per component — it's the exact stack Hero uses to separate eyebrow → headline → subhead → description → CTA. Any new vertically-stacked content block (Console stage list, Gallery caption block) reuses this same sequence.

---

## 3. Color Tokens — Light & Dark

All color is CSS custom properties on `:root` (light) and `.dark` (dark), swapped by toggling the `.dark` class on `<html>` via `useTheme.js`. No component ever hardcodes a hex color for text, background, or border — always the variable.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg-primary` | `#FAFAF8` | `#0F0E0C` | Page background |
| `--bg-secondary` | `#F4F1EB` | `#1C1A17` | Secondary surface |
| `--bg-glass` | `rgba(250,250,248,0.72)` | `rgba(20,18,15,0.78)` | Glass surfaces (§4) |
| `--text-primary` | `#0A0908` | `#F5F2EC` | Headlines, primary copy |
| `--text-secondary` | `#706B63` | `#9E9890` | Body copy, subheads |
| `--text-muted` | `#9E9890` | `#6B6560` | Captions, micro-labels |
| `--gold` | `#2A5B96` | `#6FA8DC` | Accent — icons, active states, focus ring |
| `--gold-bright` | `#4A7FC0` | `#8FC1EE` | Gradient highlight stop |
| `--silver` | `#A8A29C` | `#B8B2AA` | Secondary accent (mesh blobs) |
| `--border` | `rgba(42,91,150,0.18)` | `rgba(111,168,220,0.22)` | Default glass/card border (gold-tinted) |
| `--border-subtle` | `rgba(0,0,0,0.07)` | `rgba(255,255,255,0.06)` | Low-emphasis border (dividers, secondary button) |
| `--shadow-sm` / `-md` / `-lg` / `-card` | see §5 | see §5 | Elevation |

**Dark/light rule:** every color token shifts between modes; structure, spacing, radius, and typography never do. Dark mode is not a separate visual design — it's the same design with the token table's right column instead of the left. A new component is "dark-mode-correct" automatically the moment it uses tokens exclusively and never a literal hex value.

**Verified contrast — accent (sapphire) text/icons:** as of the Gold Luxury → Blue AI Luxury re-color, `--gold` (still the token name; the value is now sapphire) measured against the bare page background. Measured (WCAG relative-luminance method):

| Pairing | Contrast ratio | WCAG AA (text) |
|---|---|---|
| Light: `#2A5B96` on `#FAFAF8` (`--bg-primary`) | **~6.6:1** | Passes AA and AAA for normal text |
| Dark: `#6FA8DC` on `#0F0E0C` (`--bg-primary`) | **~7.6:1** | Passes AA and AAA comfortably |

**Historical note, no longer a failure case:** the previous gold value measured ~2.1:1 in light mode (a hard fail even at the relaxed 3:1 large-text/UI threshold), which is why every accent-on-bare-background placement was routed onto a tinted chip, pill, or glass surface (`--bg-glass`, or a low-opacity tint of `--border`) rather than the bare page background. The new sapphire value clears AA directly on bare background in both themes, so that placement restriction is no longer strictly required for contrast — but no existing component's surface treatment has been changed as part of this re-color (that would be a structural/layout change, out of scope for a color-only pass). The tinted-surface pattern remains shipped as-is and is still the reused convention for any new accent-text placement, now as a design-consistency choice rather than an accessibility necessity.

---

## 4. Glass

Three glass intensities are already in shipped use, distinguished only by blur radius and saturation — never by a different background recipe:

| Tier | Blur | Saturate | Used for |
|---|---|---|---|
| **Card** | 16px | 150% | `AIAgentCard` — small, dense surfaces |
| **Standard** (`.glass` utility class) | 20px | 160% | `Navbar` (scrolled), mobile menu |
| **Panel** | 24px | 160% | `AIWorkforceDashboard` container — the largest glass surface on the page |

All three share: `background: var(--bg-glass)`, `border: 1px solid var(--border)`, vendor-prefixed `backdrop-filter`/`-webkit-backdrop-filter`. A surface earns Panel tier by being the largest/primary glass container in its section, Card tier by being a repeated small unit inside that container — never an arbitrary choice.

**Photoshoot mapping:** `AIConsole` is a Panel-tier surface (it's the largest, most important glass moment in the section, same role as the dashboard). `GalleryCard` and `FabricSwatch` are Card tier. `CameraRail` thumbnails are Card tier.

Every glass surface optionally carries a one-shot `.glass-reflection-sweep` — a diagonal white highlight (`linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.05) 48%, rgba(255,255,255,0.06) 52%, transparent 62%)`, `mix-blend-mode: screen`) that sweeps across on a ~19s loop or on-demand on entrance. This is what gives glass surfaces their "freshly polished" quality and is reused, not reinvented, anywhere a glass surface appears.

---

## 5. Shadows

| Token | Light | Dark |
|---|---|---|
| `--shadow-sm` | `0 2px 8px rgba(0,0,0,0.05)` | `0 2px 8px rgba(0,0,0,0.3)` |
| `--shadow-card` | `0 4px 24px rgba(0,0,0,0.06)` | `0 4px 24px rgba(0,0,0,0.4)` |
| `--shadow-md` | `0 8px 32px rgba(0,0,0,0.08)` | `0 8px 32px rgba(0,0,0,0.4)` |
| `--shadow-lg` | `0 24px 64px rgba(0,0,0,0.10)` | `0 24px 64px rgba(0,0,0,0.5)` |

Resting state: `--shadow-card` for Card-tier surfaces, `--shadow-lg` for Panel-tier. Hover/elevated state moves one step up the scale (`--shadow-card` → `--shadow-md`) — never a custom one-off shadow value. Dark mode shadows are deliberately darker/heavier (up to 5× the alpha of light mode) because dark backgrounds need more shadow contrast to read as elevated at all — this is already the shipped behavior, not a new rule.

---

## 6. Gradients

Every gradient on the site is one of these five recipes — no new gradient is invented without matching one of these shapes:

| Recipe | Form | Example use |
|---|---|---|
| **Accent radial bloom** | `radial-gradient(circle, var(--gold|--silver|--gold-bright) 0%, transparent 68%)` | Mesh blobs, dashboard under-glow, hero spotlight |
| **Shimmer sweep** | `linear-gradient(90deg, transparent, accent/0.15, accent/0.3, accent/0.15, transparent)`, animated `background-position` | Logo shimmer, `.btn-primary` hover sweep |
| **Reflection sweep** | `linear-gradient(115deg, transparent 38%, white/0.05 48%, white/0.06 52%, transparent 62%)`, `mix-blend-mode: screen` | `.glass-reflection-sweep` on any glass surface |
| **Diagonal wash** | `linear-gradient(135deg, transparent 40%, accent/0.04 60%, transparent 80%)` | Hero background silver wash |
| **Progress fill** | `linear-gradient(90deg, var(--gold), var(--gold-bright))` | `AIAgentCard` progress bars |

**Photoshoot mapping:** the AI Console's Stage 5 progress bar (architecture §8) uses the Progress fill recipe unmodified. Any new ambient glow in `PhotoshootBackground` uses the Accent radial bloom recipe. The fabric weave transition's specular settle (architecture §6) reuses the Reflection sweep recipe exactly as `.glass-reflection-sweep` already defines it.

---

## 7. Borders

| Token | Value | Use |
|---|---|---|
| `--border` | gold-tinted, ~18–22% alpha | Default border for every glass/card surface |
| `--border-subtle` | black/white at ~6–7% alpha | Low-emphasis dividers, `.btn-secondary` resting border |
| Hover accent | `rgba(42,91,150,0.38)` | Card border on hover (escalates from `--border`) |
| Selection ring | `1px solid var(--gold)`, full opacity | Active/selected state (fabric swatch, camera preset) |
| Online-pulse ring | `1.5px solid var(--gold)` | One-shot status flash (`AIAgentCard`) |
| Focus ring | `2px solid var(--gold)`, `outline-offset: 3px` | Keyboard focus, see §16 |

Border width is 1px by default everywhere; 1.5–2px is reserved exclusively for temporary/emphasis states (selection, online-flash, focus) — never a resting-state border.

---

## 8. Corner Radius

| Radius | Value | Use |
|---|---|---|
| Pill | `rounded-full` | Badges, theme toggle track, status pills |
| Button | `10px` | `.btn-primary`, `.btn-secondary` |
| Icon chip | `rounded-xl` (12px) | Icon container inside a card |
| Card | `rounded-2xl` (16px) | `AIAgentCard`, and every Card-tier surface |
| Panel | `rounded-3xl` (24px) | `AIWorkforceDashboard`, and every Panel-tier surface |
| Focus outline | `4px` | `:focus-visible` |

The radius scale tracks the glass-tier scale (§4) one-to-one: Card tier is always 16px, Panel tier is always 24px. A new surface's radius is decided by which glass tier it belongs to, not chosen independently.

---

## 9. Icons

- **Style:** stroked, never filled, `strokeLinecap="round"`, `strokeLinejoin="round"`. `strokeWidth` 1.6–2.5 depending on icon weight/size — heavier icons (hamburger, CTA arrow) use 1.8–2.5, lighter decorative icons (theme toggle sun/moon) use thinner strokes.
- **Color:** `currentColor` wherever the icon inherits its parent's text color; otherwise an explicit `var(--gold)` (accent icons) or `var(--text-muted)` (utility icons).
- **Size scale:** 10–11px (theme toggle glyphs) · 15–16px (button inline icons) · 18px (scroll indicator) · 20px (card icons) · 22px (mobile menu toggle). New icons pick the nearest size in this scale, never an arbitrary pixel value.
- **Icon chip background:** `rgba(42,91,150,0.08)` — gold at 8% opacity — is the standard background for any icon sitting inside a card (`AIAgentCard`'s icon container). Reused for any future icon-in-card pattern (Console stage icons, if used).

---

## 10. Buttons

Both button classes are global CSS (`index.css`), not component-scoped, and are reused verbatim — never re-skinned per section.

**`.btn-primary`:** 14px/28px padding, `background: var(--text-primary)` / `color: var(--bg-primary)` (inverts with theme automatically), `border-radius: 10px`, 15px/500 weight/`-0.01em` tracking. Hover: `translateY(-2px) scale(1.01)` + a one-shot diagonal shimmer sweep (§6) across the surface + `box-shadow: 0 0 0 1px var(--gold), 0 12px 32px rgba(gold,0.22)`. Active: `translateY(0) scale(0.99)`.

**`.btn-secondary`:** 14px/24px padding, transparent background, `color: var(--text-secondary)`, `border: 1px solid var(--border-subtle)`, same radius/size. Hover: text color → `var(--text-primary)`, border → `var(--border)`, icon gap widens 8px→14px, `translateY(-1px)`, soft shadow.

`GenerateCTA` uses `.btn-primary` unmodified — this is locked already in frontend-blueprint.md §3 and restated here for completeness: no button anywhere in the Photoshoot section introduces a third button style.

---

## 11. Cards

One card language, three tiers (matches §4's glass tiers exactly):

| Tier | Radius | Glass | Resting shadow | Resting border |
|---|---|---|---|---|
| Card | 16px | 16px blur / 150% sat | `--shadow-card` | `--border` |
| Panel | 24px | 24px blur / 160% sat | `--shadow-lg` | `--border` |

**Hover (Card tier only):** lift via Framer `whileHover` (`y: -3, scale: 1.015`, per motion-design-bible's `spring-pop`) plus a CSS-transitioned border/shadow escalation (`border-color` → hover accent, `box-shadow` → `--shadow-md` + a 1px gold ring), 300ms.

**Selected/active state:** adds a 1px `var(--gold)` ring (§7) on top of whatever hover state is active — selection and hover are visually distinct and can stack, never substitute for each other.

**Entrance:** Card-tier items entering as a group (the `AIAgentCard` grid) animate in with `opacity/scale(0.92→1)/blur(4px→0)`, staggered ~150ms apart, `ease-expo-out` per motion-design-bible. This exact entrance pattern is what `GalleryCard` reuses (motion-design-bible §9).

---

## 12. Fabric Selector

`FabricSwatch` is a Card-tier element, sized smaller and denser than `AIAgentCard` (it's a grid of many items, not six), but built from the identical primitives:

- Shape: square swatch image, `rounded-2xl` (16px, matching Card tier), 1px `--border` resting.
- Hover: `spring-pop` lift identical to `AIAgentCard`'s `whileHover`, plus a soft gold glow (Accent radial bloom recipe, §6, low opacity) appearing behind the swatch — this is the "micro-preview glow" named in the architecture doc, built from an existing recipe rather than a new effect.
- Selected state: 1px `var(--gold)` ring at full opacity (§7) replaces the resting `--border`, plus a small checkmark badge in the icon-chip style (§9's icon chip background, gold icon) pinned to one corner.
- Label: appears on hover as a small pill (pill radius, §8), Card description type role (§1), `--bg-glass` background — i.e. a miniature Card-tier surface in its own right, not a plain tooltip.
- Layout: `FabricRail` arranges swatches with the Card grid gap (`gap-3`, §2).

---

## 13. Gallery Cards

`GalleryCard` is a Card-tier surface wrapping a photographic image (not an icon/text card like `AIAgentCard`), so it borrows the chrome but not the icon/text layout:

- Frame: `rounded-2xl` (16px), 1px `--border`, `--shadow-card` resting — identical chrome to every other Card-tier element.
- Hover: identical lift + border/shadow escalation to §11's Card hover spec — no gallery-specific hover invented.
- Entrance: the exact staggered fade-up-scale-blur entrance from §11, individually triggered per card per architecture §9 (not a single group stagger) — each card gets its own `.glass-reflection-sweep` (§4/§6) timed to its own arrival, which `AIAgentCard` does not currently do (Gallery is the first place this reflection-on-entrance pattern is used, extending the existing primitive rather than replacing it).
- Caption (if shown): Card description type role (§1), `--text-muted` color, positioned below the image within the same card padding (`p-4`).
- Image fill: the photographic image itself sits inside the card with no extra inner border or radius mismatch — the image's own corners are clipped to the card's `rounded-2xl`, never a separately-radiused inner frame.

---

## 14. AI Console

`AIConsole` is the section's one Panel-tier surface (matching `AIWorkforceDashboard`'s role exactly) — same radius, same glass intensity, same shadow:

- Container: `rounded-3xl` (24px), 24px blur / 160% saturate glass, `--shadow-lg`, 1px `--border` — bit-for-bit the same recipe as the dashboard panel.
- Header region: Panel heading type role (§1) for the stage title, separated from the checklist by a `--border-subtle` divider (§7), matching the dashboard's own header-to-body divider treatment.
- Checklist items: Card micro-label type role (§1) for each line, with a gold `.active-dot` (already-shipped pulsing dot primitive) during its active pulse and an icon-chip-style checkmark badge (§9) on completion.
- Progress bar (Stage 5): the Progress fill gradient recipe (§6), exactly as used in `AIAgentCard`'s activity indicators — same height, same rounded-full track.
- Status pill (if an overall "AI Workforce online"-style indicator is shown): reuses the dashboard header's online-count pill pattern (pill radius, green-tinted background when active, gold-tinted when idle) rather than inventing a new status-pill style.

---

## 15. Hover States

| Element | Effect | Mechanism |
|---|---|---|
| `.btn-primary` | lift + scale + shimmer sweep + glow ring | CSS |
| `.btn-secondary` | color/border shift + gap widen + lift | CSS |
| Card (any tier) | `spring-pop` lift + border/shadow escalation | Framer + CSS |
| Nav link | text color shift | CSS, 200ms |
| Nav underline | width 0→100% | CSS, 300ms, `ease-premium` |
| Fabric swatch | lift + gold glow bloom + label reveal | Framer + CSS |
| Scroll indicator | opacity → 0.75 | Framer `whileHover` |

Every hover effect is interruptible and reversible mid-animation (motion-design-bible §13 rule 4) — this document governs *what* the hover looks like, motion-design-bible governs *how* it's timed.

---

## 16. Focus States

One focus treatment, used everywhere, no exceptions:

```
:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 3px;
  border-radius: 4px;
}
```

This is a global rule in `index.css`, not reapplied per component. Every interactive element introduced in the Photoshoot section (fabric swatches, camera presets, gallery cards if made focusable, Generate CTA) inherits it automatically by being a real, focusable element — never a custom focus ring redrawn in a component's own styles.

---

## 17. Dark Mode / Light Mode

There is exactly one design — §1–§16 above — expressed through the §3 token table. Dark mode is not a parallel design pass; it is the same structure, spacing, radius, type scale, and component chrome with the `.dark` half of the token table substituted in via the existing `useTheme.js` hook (toggles `.dark` on `<html>`, persists to `localStorage` under `vastra-theme`, defaults to `light`).

**What is allowed to differ between modes:** color values only (§3), and shadow alpha intensity (§5 — dark mode shadows run heavier to stay visible against a dark background). Note §3's verified-contrast rule: this also means light and dark mode are *not* interchangeable for where gold text/icons are allowed to sit — light mode requires a tinted surface underneath, dark mode does not.

**What must never differ between modes:** font sizes, spacing, border-radius, glass blur radius, animation timing, or component layout. If a future component looks different in dark mode beyond color/shadow, that's a bug against this document, not a design choice.

Every new color introduced anywhere in the Photoshoot section (the `--studio-light` environment token from the architecture doc, any new accent) must be added to *both* halves of the token table in `index.css` at the same time — a token defined only in `:root` without a `.dark` counterpart is incomplete.
