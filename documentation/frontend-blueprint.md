# Frontend Blueprint — AI Model Photoshoot

**Status: FINAL. This is the engineering specification for `src/sections/PhotoshootSection.jsx`.** It contains no code — only the architecture a senior frontend engineer needs to implement the experience locked in [ai-model-photoshoot-architecture.md](./ai-model-photoshoot-architecture.md), using the motion tokens in [motion-design-bible.md](./motion-design-bible.md) and the assets addressed in [asset-folder-architecture.md](./asset-folder-architecture.md).

Every recommendation below is checked against what's already shipped in `src/sections/HeroSection.jsx`, `src/components/hero/*`, `src/animations/variants.js`, and `src/utilities/*` — this section extends the existing codebase's conventions, it does not introduce a second style of React app next to it. Visual chrome (glass tiers, radius, shadows, spacing) referenced throughout the Component Tree (§3) is specified in full in [ui-design-bible.md](./ui-design-bible.md) — this document does not repeat those values.

---

## 1. React Architecture

- **Functional components only**, no class components — matches every existing component in the repo.
- **No TypeScript.** The repo is `.jsx` throughout; this section stays `.jsx` for consistency, not introduced as an exception.
- **File-per-component**, colocated under `src/components/photoshoot/`, mirroring the existing `src/components/hero/` precedent. The section root stays at `src/sections/PhotoshootSection.jsx`, consistent with `src/sections/HeroSection.jsx`.
- **Props down, callbacks up. No React Context.** The component tree (§3) is at most three levels deep and the section is fully self-contained per the architecture doc's "no child reaches into global state" rule — Context would solve a problem this tree doesn't have.
- **No external state-management library** (Redux, Zustand, Jotai). `useReducer` plus a handful of `useState` hooks is sufficient for the state shape in §4, and the rest of the app has zero state-library dependency today — this section doesn't introduce a first one.
- **Hooks extraction threshold:** a piece of logic stays inline in its component until it's reused elsewhere or exceeds ~80 lines, at which point it's extracted to `src/utilities/`, exactly the precedent set by `useTheme.js` and `useMousePosition.js`. The FSM (§4) and the reduced-motion check (§10) both cross that threshold from day one and are extracted immediately.

---

## 2. Framer Motion Architecture

Two animation systems coexist in this codebase on purpose — this section uses both, deliberately, per the rule of thumb locked in motion-design-bible §1.1:

| System | Used for | Curve tokens |
|---|---|---|
| **Framer Motion** (`motion.*`, `AnimatePresence`, `useAnimate`) | Component mount/unmount, staggered reveals, hover lifts | `ease-expo-out`, `spring-pop`, `spring-console`, `spring-pose` |
| **Raw CSS** (`transition`, `@keyframes`, canvas) | Micro-interaction accents, ambient/idle loops, the weave/environment compositing layers | `ease-premium`, `ease-settle`, `ease-dissolve`, `ease-snap` |

**Existing-code note for the implementer:** `src/animations/variants.js` already exports `EASE = [0.16, 1, 0.3, 1]` (this is `ease-expo-out`). `AIWorkforceDashboard.jsx` and `AIAgentCard.jsx` currently re-declare that same array locally instead of importing it from `variants.js`. Photoshoot components must import `EASE` from `variants.js` rather than re-declaring it a fourth time — and consolidating Hero's two local duplicates to the same import is a worthwhile small cleanup while touching this area, though it's not required to ship this section.

**Where each Framer primitive is used:**
- `AnimatePresence` wraps every conditionally-rendered subtree that needs an exit animation: `AIConsole`, `GalleryReveal`, the fabric-swatch hover tooltip. Every one of these defines an explicit `exit` variant — an omitted `exit` causes an instant unmount, which directly violates the "never instant" rule in the original brief and in motion-design-bible §0.
- `useAnimate` drives the fabric weave transition (§5) — it's an imperative four-step timeline (dissolve → particle → weave → settle), not a single declarative state change, so a single `animate`/`whileHover` variant can't express it.
- `whileHover` (with `spring-pop`) drives every lift effect — fabric swatches, camera-preset thumbnails, gallery cards. It never carries an explicit `transition` override beyond selecting `spring-pop`, matching `AIAgentCard`'s existing `whileHover={{ y: -3, scale: 1.015 }}` pattern.
- Plain `initial`/`animate` (no `AnimatePresence`) drives one-time mount reveals that never unmount during the section's lifetime — `PhotoshootIntro`, `StudioStage`'s first paint.

**Orchestration model for the fabric weave + gesture + environment "single moment":** one user click dispatches one FSM action (§4) and sets `activeFabricId`. Three independent animations key off that same state change — the CSS-driven weave layer (`useAnimate`), the CSS-driven environment crossfade (`--studio-light` custom-property tween), and the gesture-clip crossfade (`spring-pose`). They are *not* chained or awaited against each other (no `await weaveAnimation; then playGesture()`); they share a trigger, not a callback chain. This avoids a waterfall where a slow weave delays the gesture, and matches the architecture's explicit "run concurrently" requirement.

---

## 3. Component Tree

| Component | File | Responsibility | Key Props | Animation System |
|---|---|---|---|---|
| `PhotoshootSection` | `src/sections/PhotoshootSection.jsx` | Owns the FSM and all section-level state | — | orchestrates both |
| `PhotoshootBackground` | `src/components/photoshoot/PhotoshootBackground.jsx` | Ambient mesh-blob/vignette layer, environment-aware | `environmentSlug` | CSS |
| `PhotoshootIntro` | `.../PhotoshootIntro.jsx` | Eyebrow + headline + subhead | — | Framer (mount only) |
| `StudioStage` | `.../StudioStage.jsx` | Composes viewport, backdrop, camera rail, status line | `fabricId`, `cameraCode`, `status` | both |
| `ModelViewport` | `.../ModelViewport.jsx` | Plays the active pre-rendered sequence/gesture, resolved via the asset registry | `fabricId`, `cameraCode`, `gestureTrigger` | CSS/canvas (weave overlay) over a plain `<picture>`/`<video>` |
| `EnvironmentBackdrop` | `.../EnvironmentBackdrop.jsx` | Backdrop plate + `--studio-light` tween | `environmentSlug` | CSS |
| `CameraRail` | `.../CameraRail.jsx` | Five angle controls, fires dolly transitions | `cameraCode`, `onSelect` | CSS (active ring) + Framer (`spring-pop` hover) |
| `StageStatusLine` | `.../StageStatusLine.jsx` | Active fabric name label | `fabricName` | Framer (fade) |
| `FabricRail` | `.../FabricRail.jsx` | Swatch list container | `fabrics[]`, `activeFabricId`, `onSelect` | layout only |
| `FabricSwatch` | `.../FabricSwatch.jsx` | One swatch — hover preview, selected ring | `fabric`, `isActive`, `onSelect` | Framer (`spring-pop` hover) + CSS (ring, tooltip) |
| `GenerateCTA` | `.../GenerateCTA.jsx` | Wraps the existing `.btn-primary`, fires Consoling | `onClick`, `disabled` | CSS (existing, unmodified) |
| `AIConsole` | `.../AIConsole.jsx` | Mounted only during Consoling; owns the five-stage timer | `onComplete` | Framer (`spring-console` slide-in, `AnimatePresence` dissolve) |
| `ConsoleStage` | `.../ConsoleStage.jsx` | One stage's label, checklist, progress | `stage`, `isActive` | Framer (checklist stagger, `spring-pop` checkmarks) |
| `GalleryReveal` | `.../GalleryReveal.jsx` | Mounted during Revealing/Reviewing; owns the stagger | `fabricId` | Framer (`AnimatePresence` + `staggerContainer`) |
| `GalleryCard` | `.../GalleryCard.jsx` | One gallery image, hover lift | `image`, `revealIndex` | Framer (entrance + `spring-pop` hover) |

`React.lazy` boundary: `AIConsole` and `GalleryReveal` are dynamically imported, not part of `PhotoshootSection`'s static import graph (§7).

---

## 4. State Management

**One `useReducer`-driven finite state machine, colocated in `PhotoshootSection.jsx` and extracted to `src/utilities/usePhotoshootMachine.js`** the moment it exceeds ~80 lines (it will). This implements the seven states locked in architecture §3: Dormant, Awakened, Dressing, Framing, Consoling, Revealing, Reviewing.

**Reducer-owned state:**
- `status` — one of the seven FSM states.
- `consoleStageIndex` — 0–4, meaningful only while `status === 'Consoling'`.
- `revealedCardCount` — 0–8, meaningful only while `status === 'Revealing'`.

**Sibling `useState`, not reducer-owned** (per architecture §3 — these are orthogonal, not states themselves):
- `activeFabricId`
- `activeCameraCode`
- `hasGeneratedThisSession` — a boolean, set `true` the first time `Consoling` is entered, read once when `Consoling` is entered again to pick the full five-stage console sequence (`false`) or the abbreviated one-stage sequence (`true`) per architecture §8. Reducer-adjacent in spirit but kept as a sibling flag rather than folded into the reducer, since it's a one-way ratchet for the session, not a state with transitions of its own.
- `isTransitionInFlight` — a boolean, `true` for the duration of an active weave (1.4s) or dolly (1.2s), read by `GenerateCTA` to set its `disabled` attribute per architecture §1's "Generate during an in-flight transition" rule. Set/cleared by the same `useAnimate` calls that drive the weave/dolly (§5), not a new timer of its own.

A fabric click does two things in the same handler: updates `activeFabricId`, and dispatches an action that moves `status` into `Dressing` if it wasn't already there (or back from `Reviewing` into `Dressing`, which is the gallery soft-collapse trigger). These are deliberately two separate state updates, not one combined object, because camera and fabric selection are independent axes that the FSM doesn't need to know the value of — only that a selection happened.

**Selectors, not inline status checks:** components never compare `status === 'Consoling'` directly. Small pure selector functions (`isConsoleVisible(status)`, `isGalleryVisible(status)`, `isStageDimmed(status)`) live alongside the reducer and are what components actually call. This means a future eighth state doesn't require auditing every component for a missed `status === '...'` comparison.

**Side effects:** the console's per-stage timer and the gallery's per-card reveal timer are `useEffect`s keyed on `consoleStageIndex` / `revealedCardCount`, each returning a cleanup that clears its timeout. This matters concretely: if a visitor clicks Generate and then scrolls away mid-sequence, unmounting `AIConsole` must cancel its pending timers, not leave them firing into a dispatch on an unmounted tree.

**No XState or other FSM library.** Seven states with well-defined, non-branching-heavy transitions is comfortably within what `useReducer` expresses cleanly; a dependency isn't justified.

---

## 5. Animation Strategy

Implementation maps directly onto motion-design-bible's locked systems — this section only adds *where in the component tree* each one is wired:

- **Fabric weave (architecture §6):** owned by `ModelViewport`, driven by `useAnimate` against a `<canvas>` overlay (not DOM nodes — see §9). Triggered by `activeFabricId` change. Always runs its full `duration-cinematic` (1.4s) even if a second fabric is clicked mid-transition — the second click's animation queues behind the first, it does not interrupt it (architecture §6 / motion-design-bible §13 rule 5).
- **Camera dolly (architecture §5):** owned by `ModelViewport` + `CameraRail` together — `CameraRail` dispatches the new `cameraCode`, `ModelViewport` runs the crossfade + motion-blur veil via CSS transition (`duration-slow`, `ease-settle`).
- **Gesture trigger blend (architecture §7):** owned by `ModelViewport`. The only Framer-driven piece is the crossfade *into* and *out of* the gesture clip (`spring-pose`) — the clip's internal motion is pre-rendered video with no code-side easing.
- **Environment transition (architecture §7):** owned by `EnvironmentBackdrop`, a CSS custom-property tween on `--studio-light`, `duration-moderate`, `ease-premium`.
- **AI Console sequence (architecture §8):** owned by `AIConsole` + `ConsoleStage`. Stage transitions are sequential `useEffect`-driven timers (not Framer `AnimatePresence` between stages — that's reserved for the console's own mount/dismiss). Checklist items inside each `ConsoleStage` use `staggerContainer`-style Framer staggering (`stagger-tight`–`stagger-relaxed`) for their dim → pulse → checkmark progression.
- **Gallery reveal (architecture §9):** owned by `GalleryReveal`, a `staggerContainer` (imported from `variants.js`, extended with `stagger-tight` spacing) wrapping `GalleryCard`'s `cardVariant`-style entrance.

**Hard rule carried from motion-design-bible §1.3:** no duration, delay, or curve value is ever hardcoded inline in a Photoshoot component. They're imported from `src/animations/variants.js` (extended with the photoshoot-specific tokens from motion-design-bible §1) or from a new co-located `src/animations/motionTokens.js` if `variants.js` would otherwise become unwieldy.

---

## 6. Image Loading

- **No asset path is ever constructed inline in JSX.** A single resolver utility (`src/utilities/resolveAssetPath.js`) takes an asset type, the relevant IDs (fabricId, cameraCode, environmentSlug, galleryType), and a tier, and returns the correct path by reading the fabric/environment's current-version manifest per asset-folder-architecture §2/§5. This is the only place in the codebase that knows the folder structure — components ask for "fabric 0002's front-camera still at the 1200 tier," never construct that string themselves.
- Every sequence still and gallery image renders through a `<picture>` element: AVIF source first, WebP fallback, per asset-production-bible §10/§14.
- `srcset`/`sizes` are generated from the same four delivery tiers locked in asset-production-bible §8 (480/768/1200/1800 for sequences; per-type tiers for gallery) — never a new ad hoc breakpoint set invented at the component level.
- `decoding="async"` on every image, no exceptions.
- Every image's container has its aspect ratio set explicitly (CSS `aspect-ratio`, matching the locked 3:4 stage / per-type gallery ratios) so layout never shifts while an image decodes — this is what makes architecture §11's "fixed aspect-ratio box from first paint" actually true rather than aspirational.

---

## 7. Lazy Loading

- `AIConsole` and `GalleryReveal` are `React.lazy` + `Suspense` boundaries, not part of `PhotoshootSection`'s initial bundle — neither is needed until Generate is clicked (architecture §11).
- `loading="lazy"` on every gallery card below the first visible row, and on every camera-angle sequence set other than the currently active one.
- **Hover-intent preload (the one deliberate exception to "lazy by default"):** when a visitor hovers a fabric swatch for longer than a short debounce window, the *currently selected camera angle's* still for that fabric begins prefetching — not all five angles, just the one already in view. This is what makes the weave transition feel instant on click without abandoning the lazy-loading discipline everywhere else.
- Gesture clips (the section's only video asset class — the resting state is a CSS-animated still, not video, per asset-production-bible §7) default to `preload="metadata"`. Only a hover-intent-qualified fabric's gesture clip gets `preload="auto"`.

---

## 8. Caching

- Every file under `assets/` is immutable once published — `asset-folder-architecture.md` §5 guarantees a version bump always creates a new `v{n}` path rather than overwriting an existing one. This means delivery assets can carry long-lived, effectively-immutable HTTP cache headers with no invalidation logic ever required — a version change is a URL change, not a cache-bust. (This is a hosting/CDN configuration requirement at deploy time, not something this repository's Vite config controls directly — flagged here so it isn't lost.)
- A small in-memory cache (a bounded map, last 3 visited fabrics) keeps a visited fabric's decoded sequence-still references alive for the section's session lifetime, so flipping back to a recently-viewed fabric doesn't re-trigger network fetch or image decode.
- **No service worker, no offline support in v1.** This isn't an installable PWA and nothing in the brief requires offline behavior — explicitly out of scope so it isn't assumed by a future contributor.

---

## 9. Performance

- `will-change` is toggled on only while an element is actively animating and removed immediately after — never left permanently set. Matches the existing discipline in `.mesh-blob`/`.particle` in `index.css`.
- `PhotoshootSection` owns one `IntersectionObserver` (separate from the FSM's 40%-visibility "Awakened" trigger) that pauses every ambient/looping effect — resting-state breathing transform, weave particle layer, background mesh-blob/ambient-sweep — the moment the section is fully out of view, and resumes them on re-entry. This is a visibility concern, not a state transition (architecture §3), and applies regardless of `status`.
- The weave-transition particle layer (architecture §6, 40–60 particles) renders on a single `<canvas>`, not as individual DOM nodes — at that particle count, repeated on every fabric switch, DOM nodes would cost far more paint/layout time than a canvas draw call.
- Every Framer Motion and CSS animation in this section is restricted to GPU-composited properties (`transform`, `opacity`, `filter`) — never `width`/`height`/`top`/`left`. The fixed-aspect-ratio stage box (§6) means the dolly and weave transitions never need a layout-triggering property to achieve their effect.
- `AIConsole`'s per-stage/per-checklist-item timers update `AIConsole`'s own local state, not the parent FSM — console-internal ticking must not re-render `PhotoshootSection` and its entire subtree on every tick. State lives as close to where it's consumed as possible.
- `FabricSwatch` and `GalleryCard` are wrapped in `React.memo` — `FabricRail` and `GalleryReveal` re-render on every fabric/status change, but most individual swatch/card props don't change on most of those re-renders.
- Asset path resolution (§6) is computed once per `fabricId`/`cameraCode` change (e.g. via `useMemo`), not recomputed on every render.

---

## 10. Accessibility

- `usePrefersReducedMotion` lives in `src/utilities/`, alongside `useTheme.js` and `useMousePosition.js` — the single source every animation in this section consults, per motion-design-bible §13 rule 7. **This covers three distinct categories, not one:** CSS-only effects already inherit the global rule in `index.css` automatically; canvas/video-driven motion (weave particles, camera dolly veil) does not and needs the hook; and — easy to miss — **every Framer Motion animation also does not**, since `motion.*` components animate via JS, not CSS `transition`/`@keyframes`. Concretely: `AIConsole`'s checklist stagger, `GalleryReveal`'s card stagger, and every `whileHover` lift (`spring-pop`) must each check this hook and fall back to an instant, non-staggered state when it's true — they do not get reduced motion "for free" just because they're not canvas or video.
- `AIConsole` owns its own `aria-live="polite"` region announcing each stage as it resolves. `polite`, not `assertive` — interrupting a screen reader mid-sentence on every stage change would make the experience worse than the visual version, not equivalent to it.
- `GalleryCard` generates its `alt` text from the fabric's display name plus the gallery type's description in photo-direction-guide.md (e.g. "Wine Embossed Satin — editorial fashion shot") — not a generic "gallery image" placeholder.
- Focus management: when `AIConsole` mounts, focus moves to its heading; when it dismisses, focus returns to the `GenerateCTA` button that opened it. This is standard modal-overlay focus handling even though `AIConsole` isn't a `<dialog>` — it functionally blocks the rest of the stage while visible, so it earns the same treatment.
- Tab order follows the visual reading order locked in architecture §1: `FabricRail` → `CameraRail` → `GenerateCTA` → (`AIConsole` traps focus while present) → `GalleryReveal` cards. Every interactive element (swatches, camera presets, CTA) is a real `<button>`, never a `div` with an `onClick`.

---

## 11. Responsive Behavior

- Breakpoints are exclusively the existing Tailwind scale from `tailwind.config.js` (stock breakpoints plus the project's added `2xl`/`3xl`) — no inline media queries anywhere in this section.
- Layout reflow (architecture §12) is implemented as responsive utility classes on the same components at every breakpoint — there is no `isMobile` boolean that swaps in a different component tree. This matches how `HeroSection` already reflows its grid (`grid-cols-1 lg:grid-cols-2`) rather than branching JSX by viewport.
- `FabricRail` and `CameraRail` go from rail-with-rows (desktop) to a horizontal scroll strip / pill-tab row (tablet/mobile) via Tailwind flex-direction and overflow utilities on the same markup, not a separate component per breakpoint.
- Touch targets (44px minimum) are a consistent padding utility applied at every breakpoint, including desktop — not a touch-only code path. Desktop pointer users get the same generous hit area; it costs nothing there.
- `GalleryReveal`'s grid is `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`, directly implementing architecture §12's 1-up/2-up/4-up spec with zero custom breakpoint logic.
