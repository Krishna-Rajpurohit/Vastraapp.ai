# Motion Design Bible

**Status: FINAL. This is the single source of truth for every animation on VastraApp.ai.** It documents motion already shipped in `src/sections/HeroSection.jsx` / `src/index.css`, and locks the motion spec for every system in [ai-model-photoshoot-architecture.md](./ai-model-photoshoot-architecture.md). No animation — existing or future — uses a curve, spring, duration, or delay that isn't named in §1. That constraint is what makes every animation on the site feel like one design language instead of a collection of effects.

---

## 0. Motion Philosophy

- Every animation is calm, confident, and premium. Nothing is robotic, flashy, exaggerated, or abrupt.
- Motion always implies physical cause: things ease because mass and friction are real, they don't snap because code is fast.
- Big moments (camera dolly, fabric weave, console sequence, gallery reveal) are paced for anticipation. Small moments (hover, button press, checkmark) are paced for responsiveness. Nothing sits between the two — there is no "medium-fast" tier that feels like neither.
- Only one high-intensity animation runs at full presence at a time. Ambient/idle motion (breathing, drifting mesh blobs, sweeping light) is permanently low-amplitude and runs underneath everything else without competing for attention.
- Every animation has a reduced-motion equivalent. None are exempt.

---

## 1. The Motion Toolkit

Every section below references these tokens by name. No new bezier curve, spring config, duration, or delay is introduced anywhere on the site without being added here first.

### 1.1 Bezier Curves

| Token | Value | Role |
|---|---|---|
| `ease-premium` | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | **CSS-transition curve.** Default for raw CSS `transition`/`@keyframes` timing — hover/focus micro-interactions, nav underline, spotlight repositioning, canvas/compositing timing (weave layers, environment crossfade). Already shipped (`.hero-spotlight`, nav underline). |
| `ease-expo-out` | `[0.16, 1, 0.3, 1]` | **Framer Motion curve.** Default for every Framer-orchestrated component reveal — `initial`/`animate` mount transitions, staggered children. Already shipped as `EASE` in `src/animations/variants.js` and reused directly in `AIWorkforceDashboard`/`AIAgentCard`. Quick start, graceful rest. |
| `ease-settle` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Slight overshoot-then-settle. Used wherever motion should read as physically arriving somewhere (camera dolly, console slide-in, selection ring). |
| `ease-dissolve` | `cubic-bezier(0.4, 0, 1, 1)` | Accelerating exit. Used for anything leaving/dissolving (fabric dissolve-out, console dismiss). |
| `ease-snap` | `cubic-bezier(0.4, 0, 0.2, 1)` | Fast, neutral. Reserved for the smallest CSS-driven UI feedback only (button press, border/shadow hover accents, focus-ring appearance). |

**Rule of thumb:** if it's a `motion.*` component's `initial`/`animate`/`exit` transition, use `ease-expo-out`. If it's a raw CSS `transition` or `@keyframes` declaration (including canvas/compositing timing), use `ease-premium`. These are not interchangeable — using the wrong one for the wrong system is how a codebase ends up with two competing "premium" feels.

### 1.2 Spring Presets (Framer Motion `{ stiffness, damping, mass }`)

| Token | Value | Role |
|---|---|---|
| `spring-parallax` | `{ stiffness: 40, damping: 22, mass: 0.6 }` | Already shipped as Hero's `SPRING`. Mouse-follow parallax, ambient drift. |
| `spring-pop` | `{ stiffness: 300, damping: 20, mass: 0.5 }` | Small UI pops — checkmarks, selection rings, card-hover lift settle. |
| `spring-console` | `{ stiffness: 260, damping: 24, mass: 0.8 }` | Console panel arriving on screen. |
| `spring-pose` | `{ stiffness: 120, damping: 18, mass: 1 }` | Governs the crossfade *into* a gesture clip from idle (the clip itself is pre-rendered; this spring only controls the trigger blend). |

### 1.3 Duration Scale

| Token | Value | Role |
|---|---|---|
| `duration-instant` | 150ms | Checkmark pop, button press feedback |
| `duration-quick` | 300ms | Hover states, focus rings, nav underline |
| `duration-base` | 500ms | Card fade-up, stage blur-in, section-wake fade |
| `duration-moderate` | 900ms | Environment/backdrop transition |
| `duration-slow` | 1200ms | Camera dolly |
| `duration-cinematic` | 1400ms | Full fabric weave sequence |
| `duration-narrative` | ~3600ms | Full AI Console sequence (sum of five stages) |

No animation on the site uses a duration outside this scale. If a new animation seems to need, say, 700ms, it takes the nearest token (`duration-base` or `duration-moderate`) rather than introducing a one-off value.

### 1.4 Delay / Stagger Scale

| Token | Value | Role |
|---|---|---|
| `stagger-tight` | 80ms | Gallery card stagger; console checklist item stagger (lower bound) |
| `stagger-relaxed` | 120ms | Console checklist item stagger (upper bound) |
| `stagger-section` | 150ms | Gap between one sequence finishing and the next beginning (e.g. console dissolve → gallery reveal start) |

---

## 2. Page Entrance

**Hero (shipped):** on load, headline and `AIWorkforceDashboard` are positioned under independent parallax transforms driven by `spring-parallax`, reacting to mouse position from first paint. Ambient layers (`mesh-blob`, `ambient-sweep`, `hero-vignette`) are present from first paint at their idle amplitude — they do not "play in," they're simply always breathing.

**Photoshoot section wake (locked):** triggers when the section crosses 40% viewport visibility (Awakened state, architecture §3). Studio ambient loop fades in, model's idle breathing animation fades in, light bloom rises softly. `duration-base` (500ms), `ease-expo-out` — this is a Framer-orchestrated mount, same family as `AIWorkforceDashboard`'s entrance. This is a one-time transition per section visit — re-scrolling past an already-awakened section does not replay it.

**Every other section entrance** (future sections beyond Hero and Photoshoot) follows the same pattern: fade + minor rise (8–12px) + slight blur-in (matches `AIAgentCard`'s `opacity/scale/filter` triple), `duration-base`, `ease-expo-out`, triggered at 40% viewport visibility. This is the standing rule for all future section entrances, not just these two.

---

## 3. Fabric Weave Transition

Four layers, composited on `ModelViewport`, total `duration-cinematic` (1.4s). Per architecture §6:

| Layer | Window | Curve | Notes |
|---|---|---|---|
| Dissolve-out | 0–300ms | `ease-dissolve` | Noise-mask opacity ramp-down, grain-by-grain, not a flat fade |
| Particle flow | 200–900ms (overlap) | n/a (procedural motion, not eased) | Particles follow garment silhouette flow, denser at leading edge |
| Weave-in | 500–1100ms (overlap) | `ease-premium` | Same noise mask, inverted; new fabric condenses out of the particle field |
| Settle | 1100–1400ms | `ease-premium` | One specular sweep (reuses `.glass-reflection-sweep`), then returns to idle breathing |

This sequence never runs partially — once triggered by a fabric click, it always completes its full 1.4s even if the visitor clicks a second fabric mid-transition (the second click queues, it does not interrupt).

---

## 4. Camera Movement

One transition type: the dolly. `duration-slow` (1200ms), `ease-settle` (1–2% overshoot then settle), crossfade between the two angle sequences with a directional motion-blur veil over the transition window. Per architecture §5.

Camera transitions are independent of fabric transitions and may run concurrently — both use their own duration/curve and do not borrow timing from each other.

---

## 5. Micro Poses (Model Gestures)

Gesture clips themselves are pre-rendered video (asset-production-bible §7) — their internal motion is not code-driven and has no bezier/spring values. The resting state they crossfade from/to is **not** a video loop — it's the `front`-camera sequence still with a CSS breathing transform (asset-production-bible §7's decision to reuse Hero's `bg-glow-breathe`-style pattern rather than commission a video idle loop). The only code-driven motion at the gesture boundary is the **trigger blend**: the resting still crossfades into the gesture clip's first frame using `spring-pose`, and the gesture clip's final frame crossfades back to the resting still the same way. This keeps the cut in and out from ever being visible, regardless of how the gesture itself was produced.

---

## 6. Background / Environment Transitions

Backdrop crossfade: `duration-moderate` (900ms), `ease-premium`. Runs concurrently with the fabric weave transition, not before or after it. Ambient light color shifts via the `--studio-light` custom property, tweened over the same 900ms window. `mesh-blob` and `ambient-sweep` primitives are reused with per-environment color/opacity parameters — their existing drift timing (13–32s loops) is untouched by environment switches; only color/opacity retarget.

---

## 7. AI Console

| Moment | Duration | Curve/Spring |
|---|---|---|
| Stage blur-in (pre-console) | `duration-base` (500ms) | `ease-premium`, ease-out direction |
| Console slide-in | 450ms | `spring-console` |
| Per checklist item: dim → active pulse → checkmark | `duration-instant` (150ms) for the pop | `spring-pop` |
| Checklist item stagger within a stage | `stagger-tight`–`stagger-relaxed` (80–120ms) | n/a |
| Stage 5 progress fill | matches stage 5's ~750ms allotment | linear fill, no easing (a progress bar that eases reads as fake) |
| Console dissolve | 400ms | `ease-dissolve` |

Total console sequence: `duration-narrative` (~3.6s), per architecture §8. Stages run strictly sequentially — never overlapping — which is the one deliberate exception to "nothing sits still," because the console's pacing *is* the anticipation device.

**Repeat-Generate sequence (architecture §8):** every Generate click after the first in a session uses the same primitives at a fifth of the run time — one stage ("Updating Campaign"), a 3-item checklist, ~1.2s total. It's `duration-base` for blur-in, the same `spring-console` slide-in, the same `spring-pop` checkmarks at `stagger-tight` spacing, and the same `ease-dissolve` dismiss — it is not a new visual language, only a shorter stage list. No new token is introduced for it.

---

## 8. Loading

There is no spinner and no generic progress bar anywhere in this project. The AI Console (§7 above) is the only loading experience tied to the Generate action. Everywhere else an async wait is possible (lazy-loaded images, code-split `AIConsole`/`GalleryReveal` chunks), the resolved content fades in at `duration-quick` (300ms), `ease-premium` — no skeleton shimmer, no spinner, just a clean fade once the asset is ready. If a fetch is slow, the previous frame holds rather than showing a loading state.

---

## 9. Gallery Reveal

Per architecture §9: cards animate in one at a time — fade-up (16px → 0) + scale (0.97 → 1) + blur-in, `duration-base` (500ms) each, offset by `stagger-tight` (80ms), `ease-expo-out` — directly reuses the `AIAgentCard` entrance pattern (`opacity/scale/filter` triple) and `staggerContainer` helper already shipped in `src/animations/variants.js`. Each card receives one `.glass-reflection-sweep` specular pass timed to its own arrival, not a shared sweep across all cards. Total reveal span ≈ 1.14s.

Gallery soft-collapse (when a new fabric is picked while gallery is open): 300ms, `ease-dissolve`, fade + height-collapse together — never a hard unmount.

---

## 10. Hover Effects

| Element | Effect | Mechanism | Timing |
|---|---|---|---|
| Fabric swatch | Glow ring + label tooltip | CSS transition | `duration-quick` (300ms), `ease-premium` |
| Camera preset / pose thumbnail | Gold active-ring (matches `AIWorkforceDashboard`'s `hoveredCard` pattern) | CSS transition | `duration-quick`, `ease-premium` |
| Gallery card / Fabric swatch / Camera preset | Lift (`y: -3` to `-4`, `scale: 1.015`) | Framer `whileHover` | `spring-pop` |
| Gallery card border/shadow accent | Border-color + box-shadow deepen | CSS transition (inline style, matches `AIAgentCard`'s `onMouseEnter`/`onMouseLeave` pattern) | `duration-quick`, `ease-snap` |
| Nav link | Underline width 0→100% (shipped) | CSS transition | 300ms, `ease-premium` |

The lift itself is always a Framer `whileHover` spring (`spring-pop`) — never a CSS-transitioned `transform`. The accompanying border/shadow/glow accent is always a separate CSS transition layered on top. This two-system split is exactly what `AIAgentCard` already does and is the standing pattern for every future hoverable element.

Every hover effect is fully reversible mid-animation — moving the pointer away at any point smoothly reverses rather than snapping or completing the animation first. No hover effect blocks input while it plays.

---

## 11. Buttons

Both button styles already exist and are not re-specified here, only re-confirmed as the locked standard for every future button on the site:

- **`.btn-primary`:** hover → `translateY(-2px) scale(1.01)`, 220ms, plus a one-shot diagonal shimmer sweep across the surface, 600ms `ease` (transform/box-shadow/background/color staggered at 220/220/500/500ms respectively, as shipped). Active press → `translateY(0) scale(0.99)`.
- **`.btn-secondary`:** hover → border/text color shift + icon gap widening 8px→14px + `translateY(-1px)`, 220ms.

`Generate Photoshoot` uses `.btn-primary` unmodified — no special-case button styling is introduced for the photoshoot section.

---

## 12. Cards

One card hover language across the site (`AIAgentCard`, `GalleryCard`, future card components): lift via Framer `whileHover` (`spring-pop`), shadow deepens from `--shadow-card` toward `--shadow-md` via a CSS transition (`duration-quick`, `ease-snap`) layered alongside it. Selected/active card state (fabric swatch, camera preset) adds a 1px gold ring (`var(--gold)`) rather than changing the lift — selection and hover are visually distinct states that can stack.

---

## 13. Interaction Rules

1. **Single-focus rule:** only one high-intensity animation (weave, dolly, console, gallery-stagger) runs at full presence at a time, except the explicitly allowed concurrent pair: fabric weave + environment transition + micro-gesture, which are one designed moment, not three competing ones.
2. **No animation under 150ms** anywhere (`duration-instant` is the floor) — anything faster reads as a glitch, not a motion.
3. **No ambient/idle loop runs under 13s** — anything faster reads as nervous rather than alive (matches the shipped `mesh-blob`/`ambient-sweep` cadence).
4. **All hover/focus animations are interruptible and reversible** — never let a hover effect "lock in" and force itself to complete.
5. **Sequenced animations (console, weave layers) always complete once triggered** — a second trigger mid-sequence queues rather than interrupts.
6. **Stagger never exceeds 8 items** at `stagger-tight`/`stagger-relaxed` spacing — beyond 8, the total reveal time grows unpleasantly long; longer lists batch instead of staggering individually.
7. **Every animation respects `prefers-reduced-motion` — and "every" means every Framer Motion animation too, not just CSS and canvas/video.** The global CSS rule in `index.css` (`animation-duration`/`transition-duration: 0.01ms !important`) only affects CSS `transition`/`@keyframes` properties. It has **no effect whatsoever** on Framer Motion's `animate`/`whileHover`/stagger animations, because those are JS-driven (the Web Animations API / `requestAnimationFrame`), not CSS-driven. This means console stagger, gallery stagger, card hover lifts, and every `motion.*` mount reveal in §2 of `frontend-blueprint.md`'s toolkit table are **not** automatically covered by the blanket CSS rule — exactly the same way canvas and video aren't. A single shared `usePrefersReducedMotion` hook gates all three categories (CSS-driven, Framer-driven, canvas/video-driven) — there are three categories needing explicit handling here, not one CSS-automatic category plus two manual ones. Under reduced motion: ambient loops and hover effects keep their easing but lose amplitude/duration; the camera dolly and weave particle flow — the two most intense effects — are replaced with instant cuts, not merely shortened; every Framer-driven stagger (console, gallery) collapses to a simultaneous, non-staggered reveal at `duration-instant` rather than playing its full staggered sequence.
8. **No new bezier curve, spring config, duration, or delay is introduced anywhere without being added to §1 first.** This rule is the entire point of this document.
9. **All ambient motion pauses when the section is fully scrolled out of view** — the resting-state breathing transform, weave particle layer, and background mesh-blob/ambient-sweep loops are gated by an `IntersectionObserver` independent of the FSM (architecture §3), not just throttled by `prefers-reduced-motion`. A visitor three sections further down the page should not be paying the decode/paint cost of motion they can't see.
