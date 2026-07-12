# AI Model Photoshoot — Architectural Audit & Regression Report

**Scope:** `src/sections/PhotoshootSection.jsx` and the 15-component tree under `src/components/photoshoot/`, validated against the frozen spec in `documentation/project-lock.md` and `documentation/frontend-blueprint.md`.

**Method:** Read every component and utility in the section (not sampled), cross-checked against every line item in project-lock.md §5 (Frozen Interaction List) and §6 (Frozen State Machine). Two fixes were applied; everything else below is reported only, unmodified.

---

## Fixes applied (genuine regressions)

### 1. Full 5-stage Console sequence never played — first Generate always showed the abbreviated version

**File:** `src/sections/PhotoshootSection.jsx`

`handleGenerate` called `setHasGeneratedThisSession(true)` and `generate()` in the same event handler. React batches both updates into one render, so by the time `AIConsole` mounted, `hasGeneratedThisSession` was already `true` — **on the very first Generate click**, not just repeat ones. Interaction #6 ("first time this session → full five-stage ~3.6s sequence") was unreachable; every session, forever, only ever showed interaction #7's abbreviated "Updating Campaign" 1-stage version, and the console header never said "Generating Your Campaign."

**Fix:** moved the ratchet flip from click-time to `CONSOLE_COMPLETE`-time (`handleConsoleComplete`, wired as `AIConsole`'s `onComplete`). The flag now only becomes `true` *after* the first console session finishes, so that session's own mount always sees the pre-flip value.

### 2. Gallery cards vanished immediately upon entering Reviewing

**File:** `src/utilities/usePhotoshootMachine.js`

`GALLERY_COMPLETE` reset `revealedCardCount` to `0` while transitioning to `Reviewing`. `GalleryReveal`/`GalleryCard` stay mounted across that transition (no unmount), and `GalleryCard`'s `revealed = i < revealedCardCount` is read live every render — so the moment `Reviewing` began, every card's `revealed` prop flipped back to `false` and all 8 cards animated back to their hidden pre-reveal state (`opacity:0, y:16, blur(4px)`). Because `REVEAL_CARD` is guarded to only fire during `Revealing`, they never came back. **The entire Reviewing state — the resting view of a completed campaign — was unreachable; the gallery disappeared right after finishing its reveal**, 100% reproducible on every single completed Generate cycle.

**Fix:** moved the reset from `GALLERY_COMPLETE` to `CONSOLE_COMPLETE` (i.e., reset happens when a *new* Revealing sequence begins, not when the *previous* one ends). Cards now stay at full visibility throughout Reviewing, and a subsequent Generate still starts its reveal cleanly from 0.

Both fixes are minimal (single reducer/handler changes), verified with a production build (`vite build` — 421 modules, clean).

---

## Audit: the 13 requested validation points

| # | Area | Status | Notes |
|---|---|---|---|
| 1 | FSM transitions | Pass (post-fix) | All 7 states + guards in `usePhotoshootMachine.js` match project-lock.md §6 exactly. `STAGE_LOCKED` correctly gates `SELECT_FABRIC`/`SELECT_CAMERA`/`GENERATE` during `Consoling`/`Revealing` only, matching the spec's silence on locking during `Dressing`/`Framing`/`Reviewing`. |
| 2 | Interaction locking | Pass | `locked` (stage-dimmed) and `isTransitionInFlight` (weave/dolly) are two independent gates, both correctly threaded to `FabricRail`, `CameraRail`, and `GenerateCTA`. No path found where a click bypasses a `disabled` guard. |
| 3 | Fabric weave | Pass | `ModelViewport`'s `startWeave`/`queuedFabricRef` correctly implements "second click mid-transition queues, does not interrupt" (interaction #3). A 3rd+ rapid click overwrites the queued target (latest-wins) rather than FIFO-queuing every intermediate click — see Edge Cases below; not a documented requirement either way. |
| 4 | Camera dolly | Pass | Independent of fabric weave state as required. A second dolly click *while one is in flight* restarts the crossfade with the new target rather than queuing — spec only mandates queuing for weave, not dolly, so this is defensible, not a defect. |
| 5 | Console progression | Pass (post-fix #1) | `consoleStageIndex` guarded to `Consoling` only; 5 `FULL_CONSOLE_STAGES` entries line up with the reducer's 0–4 range; per-stage timers clean up correctly on unmount. |
| 6 | Gallery progression | Pass (post-fix #2) | `revealedCardCount` guarded to `Revealing` only; stagger schedule (150ms first card, 80ms thereafter) matches architecture §9/§10. |
| 7 | Review state | Pass (post-fix #2) | Was completely broken before the fix (see above) — now holds the fully-revealed gallery stably. |
| 8 | Disabled controls | Pass | `FabricSwatch`, `CameraRail` buttons, and `GenerateCTA` all use real `disabled` attributes (not just visual dimming) tied to `locked`/`isTransitionInFlight`. No spam-click path found that bypasses these. |
| 9 | IntersectionObserver | Partial — see Finding A | The 40%-visibility "Awakened" observer and the full-visibility ambient-pause observer are both correctly implemented at the `PhotoshootSection` level, but the pause signal (`isSectionVisible`) is never threaded down to `ModelViewport`'s resting-state breathing animation or `WeaveParticles`' canvas loop — both explicitly named in frontend-blueprint.md §9 as things that must pause off-screen. |
| 10 | Refresh behaviour | Pass / expected | All state is in-memory (`useReducer`/`useState`), no persistence layer exists or is specified — a reload resets to `Dormant` with the default fabric. This matches the architecture (no backend, no localStorage in scope). |
| 11 | Repeated Generate | Pass (post-fix #1) | Second-and-later Generate clicks correctly show the abbreviated sequence; `GenerateCTA` is reachable and functional directly from `Reviewing` without requiring a new fabric pick first, consistent with interaction #7's wording. |
| 12 | Rapid fabric clicks | Pass | Queuing behavior confirmed correct (see #3). Visual "active" ring tracks `activeFabricId` immediately (optimistic), independent of the weave animation catching up — intentional and not jarring. |
| 13 | Console spam clicks | Pass | `GenerateCTA` disables itself the same render `Consoling` begins; no double-mount of `AIConsole` possible. Fabric/camera controls are also disabled for the full `Consoling` duration, so no interleaved state changes can reach the reducer mid-sequence. |

---

## Findings not fixed (reported only)

### Finding A — Off-screen ambient pause doesn't reach two of the three named effects (Medium, performance-only)
`PhotoshootSection` computes `isSectionVisible` via its own `IntersectionObserver` and passes it only to `PhotoshootBackground`, which applies `.photoshoot-ambient-paused *` to its own subtree. But frontend-blueprint.md §9 names three things that must pause: "resting-state breathing transform, weave particle layer, background mesh-blob/ambient-sweep." The breathing transform (`.bg-glow-breathe` on `ModelViewport`'s `SequenceLayer`) and the weave particle canvas (`useWeaveParticles`' `requestAnimationFrame` loop) both live outside `PhotoshootBackground`'s DOM subtree and never receive the visibility signal — they keep animating/drawing when the section is fully scrolled out of view. Not user-visible (nothing is on screen to look wrong), so not a functional regression — pure wasted CPU/battery. Left unfixed since correcting it means threading a new prop through `PhotoshootSection -> StudioStage -> ModelViewport -> WeaveParticles/useWeaveParticles`, which is feature-shaped work beyond "fix the regression," per your instruction. Flagging for a follow-up pass if you want it addressed.

### Finding B — Third+ rapid fabric click drops the middle selection (Low, edge case, likely intentional)
`queuedFabricRef` is a single ref, not a queue. Clicking fabric A, then B, then C in quick succession while A's weave is still running results in A → C directly; B is silently discarded. The frozen interaction list only specifies behavior for *a* second click ("queues, does not interrupt"), not a third — "latest wins" is a reasonable reading, and matches how `activeFabricId` already updates optimistically. Flagging in case "queue every click" was the intended reading instead.

### Finding C — `REVEAL_CARD` fires one harmless phantom dispatch on entering Reviewing (cosmetic, now moot)
Before the Finding #2 fix, entering `Reviewing` also caused one extra `REVEAL_CARD` dispatch from `GalleryReveal`'s effect reacting to the `revealedCardCount` 8→0 transition; the reducer correctly no-ops it (guarded to `Revealing` only). With the fix, `revealedCardCount` no longer changes on `GALLERY_COMPLETE`, so this phantom effect run no longer occurs — noting it here only because it was adjacent to Finding #2 and is now resolved as a side effect of that fix, not because it needed its own fix.

---

## Race conditions checked, none found

- **Console timers vs. unmount:** `ConsoleStage`'s `useEffect` returns a cleanup that clears every pending `setTimeout`/`requestAnimationFrame`; scrolling away or otherwise unmounting `AIConsole` mid-sequence cannot fire a dispatch on an unmounted tree.
- **Gallery timers vs. unmount:** same pattern in `GalleryReveal` — confirmed cleanup on every effect run.
- **Weave timers vs. re-trigger:** `ModelViewport` clears all weave timers (`clearWeaveTimers`) before starting a new weave and on unmount; the dolly effect similarly clears its own timeout/rAF pair before re-scheduling.
- **Double-click on Generate:** each physical click is a separate browser event with its own React commit in between (not the same call stack), so the `locked`/`isTransitionInFlight` guard read on the second click always sees the post-first-click state. No double-Consoling entry possible.

## Accessibility checked, no defects found

- Tab order (`FabricRail -> CameraRail -> GenerateCTA -> AIConsole (focus-trapped) -> GalleryReveal`) matches project-lock.md §5 item 12 structurally — every interactive element is a real `<button>`.
- `AIConsole` uses `aria-live="polite"` (not `assertive`), matching frontend-blueprint.md §10.
- Three-category reduced-motion coverage (CSS global rule, `usePrefersReducedMotion` hook consulted in every Framer/canvas component, canvas/dolly veil gated) is consistently applied everywhere it was checked.
- `GalleryCard` alt text is fabric name + shot type, not a generic placeholder.

## Not audited (outside this pass's scope)

Visual/pixel-level rendering, actual asset availability on disk beyond confirming `resolveAssetPath.js`'s documented typo-map has a graceful `onError` → placeholder fallback, and cross-browser behavior — this pass was a static code/logic audit against the frozen spec, not a live browser QA pass.
