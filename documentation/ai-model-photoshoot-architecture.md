# AI Model Photoshoot — Section Architecture

**Status: FINAL — frozen.** [project-lock.md](./project-lock.md) is the final, audited, cross-document-verified summary of this entire documentation chain and is the single source of truth for implementation. This document remains the authoritative rationale and detail behind that freeze. Every decision below is locked.

This is the architecture for `src/sections/PhotoshootSection.jsx`, the signature interactive experience of VastraApp.ai. It is registered as entry #1 in [section-blueprints.md](./section-blueprints.md)'s Sections Index. Every duration, curve, and spring value referenced below (§6, §10) is a named token defined in [motion-design-bible.md](./motion-design-bible.md) — that document is the authority on motion values; this document is the authority on what triggers them. [frontend-blueprint.md](./frontend-blueprint.md) is the authority on how it's all actually built — React architecture, component files, state management, and performance/accessibility implementation.

---

## 0. Design Foundation

This section inherits the design language already shipped in `src/sections/HeroSection.jsx`, `src/index.css`, and `tailwind.config.js`. No new design tokens are introduced except where explicitly stated. [ui-design-bible.md](./ui-design-bible.md) is the full, authoritative catalogue of every visual element (typography, spacing, glass, shadows, gradients, borders, radius, icons, cards, buttons) — the table below is an abridged summary for this document's own context.

| Token | Light | Dark |
|---|---|---|
| `--bg-primary` | `#FAFAF8` (ivory) | `#0F0E0C` (charcoal) |
| `--gold` / `--gold-bright` | `#C8A96E` / `#E2C98A` | `#D4AF70` / `#E8C880` |
| `--silver` | `#A8A29C` | `#B8B2AA` |
| `--text-primary` / `--text-secondary` | `#0A0908` / `#706B63` | `#F5F2EC` / `#9E9890` |
| Font | Plus Jakarta Sans throughout | |
| Surface | `.glass` — 20px blur, 160% saturate, 1px gold-tinted border | |
| Parallax spring | `{ stiffness: 40, damping: 22, mass: 0.6 }` (Hero's `SPRING`) | |
| Premium easing | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | |
| Ambient loop cadence | 13–32s, very low amplitude ("breathing," not animating) | |

`ModelViewport` is a pre-rendered sequence player. It plays produced photographic/AI-rendered sequences — one sequence per (fabric × camera angle), plus one micro-gesture clip per fabric — composited with the live weave-transition and environment layers described below. There is no Three.js, React Three Fiber, or live 3D rendering in this section. `ModelViewport` exposes a fixed interface — `setFabric()`, `setCamera()`, `playGesture()` — and every system in this document is written against that interface. Asset production (the sequences and gesture clips) is Roadmap phase 1 and is a content task that precedes all component code.

---

## 1. Complete UX Flow

The section sits as its own full-viewport-height block below Hero, entered via scroll. It is a single continuous stage — fabric rail, model stage, and camera rail are all visible and interactive simultaneously. "Generate Photoshoot" is the section's terminal CTA, not a gate in front of the interactive part.

**Layout:** fabric rail left, model stage center, camera rail right, feature strip + Generate CTA below — matching the approved moodboard composition (`ai photoshoot idea.png`).

**Governing rule:** only one high-intensity animation runs at a time. Fabric change and camera change run concurrently with each other (a visitor swiping fabrics while parked on the close-up angle is normal). AI Console and Gallery Reveal are modal-weight moments — they suspend fabric/camera interaction until dismissed.

**Generate during an in-flight transition:** the Generate button is briefly disabled — not hidden, not queued — for the duration of an in-flight fabric weave (up to 1.4s) or camera dolly (up to 1.2s), re-enabling automatically the instant the transition settles. This was previously unspecified; the alternative (letting Generate fire mid-transition) would either cut the weave or dolly off abruptly, which directly violates "never abrupt," or silently queue Console behind it, which is confusing without the disabled affordance telling the visitor why their click didn't register yet. A ~1.2–1.4s disabled window is short enough that it reads as the button "catching up," not as broken.

---

## 2. User Journey

1. Visitor scrolls past Hero. The section crests into view; the studio wakes — soft light bloom, the model's idle breathing animation fades in (600ms).
2. Attention goes to the model first (center, largest element), then to the fabric rail once she reads as static-but-alive.
3. Visitor hovers a fabric swatch — micro-preview glow + label tooltip confirms intent.
4. Visitor clicks a fabric. The weave transition (§6) begins; the model performs that fabric's signature micro-gesture; the environment shifts (§7); the active swatch takes a gold ring + checkmark, matching the active-card pattern in `AIWorkforceDashboard`.
5. Visitor explores 2–4 fabrics this way, optionally changing camera angle (§5) mid-exploration to inspect drape and print closer.
6. Visitor clicks **Generate Photoshoot**.
7. The stage blurs, the AI Console slides up (§8), five stages animate in ~3.6s with checkmarks ticking off.
8. The console dissolves and the gallery reveals card-by-card (§9): hero shot, lifestyle, editorial, marketplace, Instagram, detail, walking, rear.
9. Visitor scans the gallery, hovers cards for a subtle lift, optionally reopens Dressing by picking a new fabric (the gallery soft-collapses), or continues scrolling with the campaign idea fully landed.

Emotional arc: calm confidence → tactile curiosity → anticipation (console) → payoff (gallery).

---

## 3. State Machine

`PhotoshootSection` runs a single explicit finite state machine. Orthogonal selections (active fabric, active camera angle) are independent `useState`s read by the machine — they are not states themselves, since fabric and camera are simultaneously active per §1's governing rule.

**States:**

1. **Dormant** — section below the fold, nothing animating, model paused mid-pose.
2. **Awakened** — section ≥40% in viewport: ambient studio loop starts, model breathes, lights idle-drift.
3. **Dressing** — a fabric is selected: weave transition + environment transition + micro-performance run concurrently.
4. **Framing** — a camera angle is selected: dolly transition runs, independent of Dressing.
5. **Consoling** — Generate is clicked: stage blurs, AI Console mounts, the five-stage sequence runs.
6. **Revealing** — console dismisses, gallery mounts and staggers in.
7. **Reviewing** — gallery is fully revealed; selecting a new fabric from here re-enters Dressing and soft-collapses the gallery.

**Implementation:** a `useReducer`-based machine, colocated in `PhotoshootSection.jsx` or extracted to `src/utilities/usePhotoshootMachine.js` if it exceeds ~80 lines, consistent with the `useTheme.js` / `useMousePosition.js` precedent already in the codebase. No external state-machine library is used. Animation orchestration (weave + gesture + environment firing off one fabric click) runs through Framer Motion's `AnimatePresence` / `useAnimate`, keyed off machine state and fabric id.

**Ambient-motion visibility rule (not a state):** the FSM above only ever moves forward from Dormant — it never explicitly returns there. That's intentional; adding an eighth "re-Dormant" state to handle scrolling away would overcomplicate a machine that's otherwise clean. Instead, ambient motion (the resting-state breathing transform, weave particle layer if mid-animation, background mesh-blob/ambient-sweep loops) is gated by a separate, simpler signal: an `IntersectionObserver` pauses all of it the moment the section leaves the viewport entirely, regardless of `status`, and resumes it on re-entry. This is a visibility concern, not a state transition, and is specified in full in asset-production-bible.md §14.

---

## 4. Component Hierarchy

```
PhotoshootSection
├── PhotoshootBackground            (ambient mesh-blobs/vignette, environment-aware — reuses HeroBackground patterns)
├── PhotoshootIntro                 (eyebrow + headline + subhead, fades in on Awakened)
├── StudioStage
│   ├── ModelViewport                (pre-rendered sequence player — §0)
│   ├── EnvironmentBackdrop          (lighting/backdrop, driven by §7)
│   ├── CameraRail                   (Front / 45° / Side / Back / Close-up — §5)
│   └── StageStatusLine              (active fabric name / status label)
├── FabricRail
│   └── FabricSwatch × N             (hover preview + selected state)
├── GenerateCTA                      (primary button, reuses .btn-primary)
├── AIConsole                        (mounted only during Consoling)
│   └── ConsoleStage × 5             (label, checklist, progress)
└── GalleryReveal                    (mounted only during Revealing/Reviewing)
    └── GalleryCard × 8
```

State lives in `PhotoshootSection` and flows down; children are presentational. No child reaches into global state — this section is self-contained, consistent with `src/sections/` being page-specific, non-shared compositions.

**One active-fabric-name display, not two:** an earlier draft of this tree had both a `FabricLabel` under `FabricRail` and `StageStatusLine` under `StudioStage` independently showing the active fabric's name — the same information rendered twice in two places, with no locked interaction that needed both. `StageStatusLine` is the single source, matching the moodboard's status-line placement directly above the stage; `FabricLabel` is removed.

---

## 5. Camera System

Five fixed cinematic presets. No free-orbit control.

| Preset | Framing intent |
|---|---|
| Front | default, full figure |
| 45° | three-quarter, shows drape and silhouette depth |
| Side | profile, shows garment fall and movement |
| Back | back detailing, neckline-back, pattern continuity |
| Close-up | fabric texture and embroidery/print detail, chest-height crop |

Every switch is a simulated dolly, never a hard cut: a crossfade between the two pre-rendered angle sequences with a directional motion-blur veil, 1200ms, with a 1–2% overshoot-then-settle so it reads as physical camera movement rather than a slide. `CameraRail` mirrors the moodboard's pose-thumbnail list, styled with the gold active-ring treatment from `AIWorkforceDashboard`'s hover-card pattern.

Camera state is independent of fabric state. Switching fabric mid-close-up keeps the close-up framing; the weave transition and gesture both play correctly cropped for the active angle.

---

## 6. Fabric System

Fabric changes weave, they do not swap. Four layers, composited on top of `ModelViewport` regardless of the active camera angle:

1. **Dissolve-out** (0–300ms): the current fabric's opacity ramps down through a noise-based dissolve mask — edges break apart grain-by-grain, not as a flat fade.
2. **Particle flow** (200–900ms, overlapping): a sparse field of gold/silver particles (the existing `.particle` CSS primitive, `var(--gold)`, redirected along the garment's silhouette flow) sweeps across the garment, denser at the leading edge.
3. **Weave-in** (500–1100ms, overlapping with the particle tail): the new fabric ramps in through the same dissolve mask, inverted, so the new pattern reads as condensing out of the particles.
4. **Settle** (1100–1400ms): one soft specular sweep (the existing `.glass-reflection-sweep` pattern) crosses the new fabric once, then the stage returns to idle breathing.

Total duration: ~1.4s. This is a Canvas/CSS overlay system, independent of how `ModelViewport`'s base sequence is rendered.

**Fabric catalogue (v1):** nine swatches across six categories — Cotton, Silk, Wedding Collection, Floral, Office Collection, Casual — matching the environment moods in §7.

---

## 7. Environment System

Each fabric category carries an environment mood — backdrop, light color temperature, ambient density — not just its own texture.

| Fabric category | Backdrop | Light mood |
|---|---|---|
| Cotton | Bright minimal studio | Cool-neutral, high-key |
| Silk | Warm luxury studio | Warm gold rim light |
| Wedding Collection | Palace-inspired backdrop | Warm, directional, dramatic |
| Floral | Soft botanical | Diffuse, slightly green-warm |
| Office Collection | Modern luxury interior | Cool, crisp, architectural |
| Casual | Natural daylight studio | Neutral daylight |

The backdrop crossfades (900ms, `duration-moderate`) under the weave transition. Ambient light color shifts through a new `--studio-light` CSS custom property, tweened per environment and added to `index.css` `:root`/`.dark`, so it composes with the existing theme system rather than overriding it. The existing `mesh-blob` and `ambient-sweep` primitives are reused with per-environment color and opacity parameters — no new animation system is introduced.

---

## 8. AI Console

Mounted as an overlay only during the Consoling state: `.glass` surface, centered, over a blurred and darkened stage (`backdrop-filter: blur`, stage brightness reduced, model still faintly visible).

| Stage | Label | Checklist items | Duration |
|---|---|---|---|
| 1 | Analyzing Garment | Fabric Pattern, Color Palette, Garment Type, Sleeve Style, Neckline | ~700ms |
| 2 | Choosing AI Model | Indian Female, Commercial Styling, Fashion Pose Selection | ~550ms |
| 3 | Designing Studio | Studio Lighting, Background, Camera Position, Mood Selection | ~700ms |
| 4 | Creating Marketing Assets | Hero Banner, Lifestyle Campaign, Editorial Shoot, Marketplace Images, Instagram Content, Product Catalogue | ~900ms |
| 5 | Rendering Final Campaign | progress bar 0→100% | ~750ms |

Total: ~3.6s. Each checklist line enters dim, pulses active (gold dot, the existing `.active-dot`), then resolves to a checkmark with a 150ms scale-pop, staggered 80–120ms within its stage. Stage labels use the same headline weight as `PhotoshootIntro`. Stage 5's progress bar is a single gold gradient fill — not segmented.

The sequence is simulated (fixed/lightly-randomized per-item timing), not driven by a live backend job.

**First Generate vs. repeat Generate, within a session:** the full five-stage, ~3.6s sequence above plays in full exactly once per visit — on the first time a visitor clicks Generate. It exists to create the "the AI is actually thinking" moment, and that moment only lands once; replaying it identically on a second or third click (e.g. after trying a different fabric) is friction dressed as consistency, not magic repeated. Every subsequent Generate click in the same session plays a single abbreviated stage instead — "Updating Campaign" with its own short checklist (Fabric, Studio, Assets), ~1.2s total, same visual treatment (blur-in, glass console, checkmark pops) at compressed timing. This still honors "never instant" — it's a different, shorter sequence, not a skip button — while respecting a visitor's time on repeat engagement. Session resets (and the full sequence becomes eligible to play again) on a fresh page load.

---

## 9. Gallery Reveal

Eight cards: Hero Shot, Lifestyle, Editorial, Marketplace (white background), Instagram Portrait, Detail Close-up, Walking Pose, Rear View.

- Grid: 4-up desktop, 2-up tablet, 1-up mobile, using the `.glass` card language from `AIAgentCard`.
- Reveal: cards animate in one at a time — fade-up (16px → 0), 0.97→1 scale, 500ms each, 80ms stagger offset. Total reveal span ≈ 1.14s.
- Each card receives one specular sweep (`.glass-reflection-sweep`) timed to its own arrival.
- Hover: `translateY(-4px)` lift + deepened shadow, matching the existing `.btn-secondary`/card hover language.
- Selecting a new fabric while the gallery is open soft-collapses it (300ms fade+collapse) back to Dressing rather than hard-unmounting.

---

## 10. Motion Timeline (Master)

| Phase | Trigger | Duration | Easing/Spring | Concurrency |
|---|---|---|---|---|
| Section wake | scroll into view (40%) | 500ms (`duration-base`) | `ease-expo-out` (Framer mount) | — |
| Fabric weave transition | swatch click | 1100–1400ms | custom per-layer (motion-design-bible §3: `ease-dissolve`/`ease-premium`) | with gesture + environment |
| Model micro-gesture (full clip) | swatch click | 1.5–2.5s (full gesture clip, asset-production-bible §9) | `spring-pose` (trigger-blend only; the clip itself is pre-rendered) | with weave + environment |
| Environment transition | swatch click | 900ms (`duration-moderate`) | `ease-premium` | with weave + gesture |
| Camera dolly | camera-rail click | 1200ms (`duration-slow`) | `ease-settle` | independent |
| Stage blur-in | Generate click | 500ms (`duration-base`) | `ease-premium`, ease-out direction | — |
| Console slide-in | chained, +0ms | 450ms | `spring-console` | — |
| Console stages 1–5 | sequential | ~3.6s total (`duration-narrative`) | step-wise | sequential |
| Console dissolve | stage 5 complete | 400ms | `ease-dissolve` | — |
| Gallery stagger | +150ms after dissolve (`stagger-section`) | 80ms × 8 cards (`stagger-tight`), 500ms/card (`duration-base`) | fade-up, `ease-expo-out` (Framer stagger) | sequential |

No duration falls under 300ms or over 2.2s, except the deliberately paced console sequence and the gesture clip's own duration (1.5–2.5s, intentionally cinematic per asset-production-bible §9 — both are named exceptions, not violations of the rule).

---

## 11. Performance Strategy

- Sequences and clips served as compressed WebP/AVIF stills or short muted MP4/WebM loops, responsive `srcset` per breakpoint, `loading="lazy"` for off-screen gallery cards, `decoding="async"`. Only the active camera angle's sequence set is held in memory; others load lazily on selection.
- The weave-transition particle layer is capped at 40–60 particles, `will-change: transform, opacity` applied only while actively animating, and the layer is removed from the DOM when off-screen — matching the existing `.mesh-blob`/`.particle` discipline in `index.css`.
- `AIConsole` and `GalleryReveal` are code-split with `React.lazy` — neither is needed until Generate is clicked, keeping the initial section bundle light.
- Mobile fallback: reduced particle density, no specular-sweep micro-detail, weave transition runs as a straight cross-fade with no particle layer below a perf-tier threshold (`prefers-reduced-motion` plus a viewport-width/connection-type gate).
- Target: 60fps on desktop. The stage holds a fixed aspect-ratio box from first paint — zero layout shift.

---

## 12. Responsive Behavior

- **Desktop (≥1024px):** fabric rail left, stage center, camera rail right, feature strip + CTA below.
- **Tablet (640–1023px):** fabric rail becomes a horizontal scroll strip above the stage; camera rail becomes a horizontal pill-tab row below it.
- **Mobile (<640px):** stage is full-width and first; fabric swatches become a horizontal swipeable strip beneath it; camera presets become a compact icon-only segmented control; Console and Gallery go full-bleed, Gallery single-column.
- Breakpoints use the existing Tailwind scale (`tailwind.config.js`'s stock breakpoints plus `2xl`/`3xl`) — no new breakpoint system.
- Touch targets are ≥44px for swatches and camera buttons on touch devices.

---

## 13. Accessibility

- **Reduced motion:** weave transition, gesture, console stagger, and gallery stagger all check `prefers-reduced-motion` directly via a shared `usePrefersReducedMotion` hook. This matters for three distinct categories, not one — the global CSS override only reaches plain CSS `transition`/`@keyframes` properties; it reaches neither canvas/video-driven layers (weave particles, camera dolly veil) **nor any Framer Motion animation** (console stagger, gallery stagger, hover lifts), since Framer's `motion.*` components animate via JS, not CSS. All three categories require the explicit hook check. The camera dolly and weave particle flow — the two highest-intensity effects — are replaced with instant-cut equivalents under reduced motion; console and gallery staggers collapse to a simultaneous, non-staggered reveal rather than playing their full sequence.
- **Keyboard:** fabric swatches, camera presets, and the Generate CTA are real `<button>` elements, reachable via Tab and activated via Enter/Space, using the existing `:focus-visible` gold-outline treatment.
- **Screen readers:** AI Console stages announce through a polite `aria-live` region ("Analyzing garment — fabric pattern detected"). Gallery cards carry descriptive `alt` text per asset type ("Studio hero shot — wine embossed satin kurti, front view").
- **Color contrast:** gold text/icons never sit directly on bare `--bg-primary`/`--bg-secondary` in light mode — measured contrast there is only ~2.1:1, which fails WCAG AA even at the large-text threshold. Gold text/icons always sit on a tinted chip or glass surface instead (full detail and verified ratios in [ui-design-bible.md](./ui-design-bible.md) §3). Dark mode's gold-on-charcoal (~9.3:1) has no such restriction.

---

## 14. Future Scalability

- **Fabric catalogue growth:** the fabric system (§6) and environment system (§7) are both data-driven off a fabric-category mapping. Adding a new fabric or category means adding one entry to that mapping plus its sequence assets — no changes to the transition, console, or gallery systems.
- **Additional camera presets:** `CameraRail` and the dolly transition are built against an ordered list of presets, not hardcoded to five. New angles slot in without touching `ModelViewport`'s interface.
- **Live 3D upgrade path:** `ModelViewport`'s fixed interface (`setFabric()`, `setCamera()`, `playGesture()`) is the seam for a future real-time Three.js/React Three Fiber implementation, should a rigged model, garment mesh, and PBR fabric set be produced later. No other system in this document — weave, environment, console, gallery, state machine — depends on how `ModelViewport` renders internally.
- **Backend-driven generation:** the AI Console's five-stage sequence (§8) is currently simulated. Its stage/checklist data shape is structured so a future real generation job can drive the same UI by emitting the same stage-completion events, without a UI rebuild.
- **Localization:** all copy in `PhotoshootIntro`, `StageStatusLine`, console labels, and gallery alt text is treated as externalized strings, not inlined JSX text, so the section is translation-ready without structural change.

---

## 15. Implementation Roadmap

**Superseded by [implementation-roadmap.md](./implementation-roadmap.md).** That document is the authoritative ten-phase execution plan, with complexity estimates, dependencies, and risks per phase. The list below is left for historical reference only.

1. **Asset production** — produce the fabric × camera-angle sequences and per-fabric gesture clips per §0, to the full specification in [asset-production-bible.md](./asset-production-bible.md), stored per [asset-folder-architecture.md](./asset-folder-architecture.md). Precedes all component code.
2. **Static stage** — `StudioStage` + `ModelViewport` rendering one fabric, one camera angle, no interactivity.
3. **Camera system** — wire `CameraRail` and dolly transitions against all five presets.
4. **Fabric system** — wire `FabricRail` and the four-layer weave transition (§6), validated against 2–3 fabrics before scaling to all nine.
5. **Micro-performances** — attach each fabric's signature gesture, timed against the weave transition so both read as one motion.
6. **Environment system** — wire §7's mood table, add `--studio-light`, verify dark/light theme compatibility.
7. **AI Console** — build the five-stage sequence (§8) with `aria-live` wiring, as a standalone code-split component.
8. **Gallery Reveal** — build `GalleryReveal` and the eight card variants (§9), staggered reveal, soft-collapse on re-Dressing.
9. **State machine integration** — wire the §3 machine end-to-end; confirm console-cancel and fabric-change-mid-gallery edge cases.
10. **Responsive pass** — implement §12.
11. **Accessibility pass** — implement §13, screen-reader tested.
12. **Performance pass** — implement §11, profiled against targets on real mobile hardware.
13. **Review-checklist sign-off** before merge, per [section-workflow.md](./section-workflow.md)'s nine-step lifecycle.
