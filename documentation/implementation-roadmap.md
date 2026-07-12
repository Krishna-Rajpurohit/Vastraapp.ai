# Implementation Roadmap — AI Model Photoshoot

**Status: FINAL. This is the authoritative execution plan**, superseding the 13-step list in [ai-model-photoshoot-architecture.md](./ai-model-photoshoot-architecture.md) §15 (that section now points here). Ten phases, each scoped against the six documents already locked: [ai-model-photoshoot-architecture.md](./ai-model-photoshoot-architecture.md), [asset-production-bible.md](./asset-production-bible.md), [photo-direction-guide.md](./photo-direction-guide.md), [motion-design-bible.md](./motion-design-bible.md), [asset-folder-architecture.md](./asset-folder-architecture.md), [frontend-blueprint.md](./frontend-blueprint.md), [ui-design-bible.md](./ui-design-bible.md). No code in this document — only sequencing, complexity, dependencies, and risk.

Complexity ratings are Low / Medium / High / Very High, with a rough engineer-day range for engineering-only phases — assuming one senior frontend engineer per frontend-blueprint's framing, and assuming Phase 1's production work is staffed separately and runs outside engineering capacity entirely.

---

## Phase 1 — Asset Preparation

**Goal:** produce the complete 141-asset set to the locked specification before any component is built against real content.

**Scope:**
- Model identity sheet and garment tech-pack, locked and signed off (asset-production-bible §1–§2).
- Six environment backdrop plates and lighting setups (§4).
- Nine fabric reference swatches, color-matched (§3).
- Forty-five sequence stills, nine gesture clips (§6–§7, §9) — no idle-loop asset class; the resting state reuses the front-camera still with a CSS breathing transform.
- Seventy-two gallery images shot/generated against photo-direction-guide.md's per-type creative brief.
- Full compression/tiered export pass (§10) and per-fabric QA sign-off (§16).
- All assets organized into the locked folder/ID/manifest scheme (asset-folder-architecture.md), including the new `assets/video/` folder.
- The asset-path resolver utility and manifest schema (frontend-blueprint §6) — the one piece of actual engineering in this phase, since later phases need somewhere to point at.

**Complexity:** **High.** Not because it's technically hard, but because its critical path is creative/photographic/rendering production, not code — a category of work this team doesn't control the cycle time of the way it controls engineering cycle time. The resolver utility itself is Medium (2–3 engineer-days).

**Dependencies:** None upstream — this is the first phase. Blocks every other phase completely; nothing past Phase 2 can be meaningfully validated against real content until this is done.

**Risks:**
- **Continuity drift** across the nine fabrics (model identity, garment silhouette, retouch grade) is the single highest-impact failure mode — asset-production-bible §16's QA checklist exists specifically to catch this, but catching it late means re-shooting, not re-coding.
- **Production vendor/timeline risk** dominates this phase. If this is outsourced (photography studio or AI-rendering pipeline), schedule risk here is the single largest risk to the *entire* project's timeline, not just this phase's.
- **QA rejection loops** (an asset fails §16 and must be redone) multiply the effective timeline non-linearly if continuity issues are systemic rather than per-asset.

**Exit criteria:** all nine fabrics have their full 15-asset set (5 stills + 1 gesture + 1 swatch + 8 gallery) passing every §16 checkbox, organized at the correct asset-folder-architecture paths with manifests in place.

---

## Phase 2 — Layout

**Goal:** static, non-interactive, non-animated markup for every component in the tree, visually correct against ui-design-bible.md.

**Scope:**
- `PhotoshootSection` shell and every child component from frontend-blueprint §3, rendered with one fixed fabric/camera angle, no state machine wiring yet.
- `FabricRail`/`FabricSwatch` grid, `CameraRail` buttons, `GenerateCTA` — static, unstyled-for-interaction.
- `AIConsole`/`GalleryReveal` shells exist as components but are not yet wired to any trigger.
- Every surface uses the correct glass tier, radius, spacing, and type scale from ui-design-bible §1–§14 — this phase is where visual-system compliance is established, not retrofitted later.

**Complexity:** **Medium** (3–5 engineer-days). The visual system is already fully specified — this is disciplined composition against an existing spec, not design work.

**Dependencies:** Can start in parallel with Phase 1 using placeholder imagery at the correct aspect ratios. Cannot be considered *final* until at least one fabric's real Phase 1 assets exist to verify against — placeholder aspect-ratio mismatches are a real risk (see below). Depends on ui-design-bible.md and frontend-blueprint.md §3.

**Risks:**
- **Scope bleed into Phase 3** — the temptation to start wiring hover states or transitions while "just doing layout" is real and should be resisted; keep this phase's commits free of `useReducer`/`AnimatePresence`.
- **Placeholder aspect-ratio mismatch** — if placeholder imagery doesn't match the locked 3:4 (stage) / per-type (gallery) ratios exactly, real assets landing in Phase 1 will force a late layout adjustment. Use correctly-proportioned placeholders from day one, not arbitrary stand-ins.

**Exit criteria:** every component in frontend-blueprint §3 renders, visually matches ui-design-bible at every glass tier/radius/spacing value, in both light and dark mode, with zero interactivity.

---

## Phase 3 — Animation

**Goal:** wire the state machine and every motion system — weave, camera dolly, gesture trigger, environment transition, and all hover states.

**Scope:**
- `useReducer` FSM (frontend-blueprint §4) — all seven states, selectors, side-effect cleanup.
- Fabric weave transition: canvas-based particle layer, four-layer composite (motion-design-bible §3).
- Camera dolly crossfade + motion-blur veil (§4).
- Gesture-clip trigger blend (`spring-pose`) (§5).
- Environment crossfade via `--studio-light` tween (§6).
- All hover states (§10) per the two-system split (Framer lift + CSS accent).

**Complexity:** **Very High** (8–12 engineer-days). This is the section's hardest engineering problem: a canvas particle system, a video crossfade, and a CSS custom-property tween all firing concurrently off one trigger, with no parent-await chain coupling them — exactly the kind of concurrency that's simple to describe and easy to get subtly wrong.

**Dependencies:** Phase 2 (static layout must exist to animate). Phase 1's *real* gesture clips and sequence stills, not placeholders — motion-design-bible's locked durations (1.4s weave, 1.2s dolly) were designed against the intended footage feel and need real content to validate, not placeholder motion.

**Risks:**
- **Concurrency bugs** if the "shared trigger, not callback chain" orchestration rule (frontend-blueprint §2) isn't followed precisely — a slow weave delaying the gesture, or a race between the environment tween and the weave's settle phase, are the most likely failure shapes.
- **Performance risk surfaces here first**, even though Optimization is Phase 6 — canvas + video + CSS animation running concurrently is the most likely 60fps-budget violator in the whole section. **Recommend a lightweight perf smoke-test at the end of this phase**, not waiting until Phase 6 to discover a structural problem that would require reworking this phase's approach.
- **Timing-feel risk** — locked durations are design intent validated on paper, not against real footage yet. The first full run-through may surface a need for a small timing adjustment, which is a motion-design-bible.md update, not silent drift from it.

**Exit criteria:** every transition in motion-design-bible §3–§6 fires correctly off real fabric/camera/gesture selection, hits its locked duration/curve, and the FSM correctly serializes a rapid second click during an in-flight weave transition (queues, doesn't interrupt).

---

## Phase 4 — AI Console

**Goal:** the five-stage sequence and its abbreviated repeat-Generate variant, fully timed, accessible, and code-split.

**Scope:**
- `AIConsole`/`ConsoleStage` components (frontend-blueprint §3), Panel-tier chrome (ui-design-bible §14).
- Sequential stage timers and per-checklist-item stagger (motion-design-bible §7), **for both the first-Generate (5-stage, ~3.6s) and repeat-Generate (1-stage, ~1.2s) sequences** (architecture §8) — a session-scoped flag (has the visitor generated before?) selects which one plays.
- `aria-live="polite"` wiring and focus management on mount/dismiss (architecture §13, frontend-blueprint §10).
- `React.lazy` code-split boundary (architecture §11).

**Complexity:** **Medium-High** (4–6 engineer-days). Self-contained and testable in isolation, but the ~3.6s sequential timing across five stages with nested per-item staggers demands careful timer lifecycle management, and the two-variant (first vs. repeat) branching adds a small amount of real state to track correctly.

**Dependencies:** Phase 3 (the FSM must exist and reach the Consoling state). Independent of Phase 5 otherwise — these two phases can run in parallel if staffed by two engineers.

**Risks:**
- **Timer-leak risk**, flagged explicitly in frontend-blueprint §4: a visitor scrolling away or navigating mid-sequence must cancel every pending stage/checklist timer, or risk a dispatch into an unmounted tree or a stuck FSM state.
- **aria-live pacing risk** — five rapid stage announcements across 3.6s can overwhelm a screen reader if not paced correctly. This needs real screen-reader testing during this phase, not just visual QA, and not deferred to Phase 8 as the first time it's checked.

**Exit criteria:** both the full (~3.6s, first-Generate) and abbreviated (~1.2s, repeat-Generate) sequences run end-to-end at their locked durations, correctly selected based on session history, survive an interrupted/cancelled run without leaking timers, and announce correctly to a screen reader at a usable pace.

---

## Phase 5 — Gallery

**Goal:** the eight-card staggered reveal, sourced correctly per fabric.

**Scope:**
- `GalleryReveal`/`GalleryCard` components (frontend-blueprint §3), Card-tier chrome (ui-design-bible §13).
- Staggered reveal with per-card specular sweep (motion-design-bible §9).
- Hover states, soft-collapse-on-refabric behavior (architecture §9).
- Alt-text generation sourced from photo-direction-guide.md's per-type descriptions (frontend-blueprint §10).
- `React.lazy` code-split boundary.

**Complexity:** **Medium** (3–5 engineer-days). The stagger choreography directly reuses an already-proven Hero pattern (`AIAgentCard`'s entrance); the real work is correct asset sourcing and alt-text generation per fabric.

**Dependencies:** Phase 4 (Gallery mounts on Console completion — needs that FSM transition wired). Phase 1's 72 gallery images, ideally for all nine fabrics, though development can proceed against a subset. Can run in parallel with Phase 4 if staffed separately, converging only at the Console→Gallery handoff.

**Risks:**
- **Partial-asset risk** — if Phase 1 hasn't delivered all nine fabrics' gallery sets yet, only a subset can be fully validated here, deferring complete validation to Phase 9.
- **Soft-collapse edge case** (re-selecting a fabric while the gallery is open) is easy to get visually wrong — needs explicit test coverage as its own case, not incidental happy-path testing.

**Exit criteria:** all eight cards reveal correctly staggered for at least one fully-assetted fabric, soft-collapse behaves correctly, and every card has correct fabric-and-type-specific alt text.

---

## Phase 6 — Optimization

**Goal:** verify and tune the whole assembled section against the performance budgets locked in architecture §11 and asset-production-bible §10.

**Scope:**
- `will-change` discipline audit, GPU-composited-properties-only audit (frontend-blueprint §9).
- Canvas particle layer performance validation under real concurrent load (weave + dolly + console, worst-case overlap).
- `IntersectionObserver` off-screen-pause verification (frontend-blueprint §9) — confirm ambient motion actually stops decoding/painting once the section scrolls fully out of view, not just visually appears stopped.
- `React.memo` coverage on `FabricSwatch`/`GalleryCard`, asset-path-resolution memoization.
- Lazy-loading and hover-intent-preload audit (§7).
- Bundle-size check on the `AIConsole`/`GalleryReveal` code-split chunks.
- Image/video compression budget verification against asset-production-bible §10's per-asset size ceilings.
- Caching-header requirements documented for whoever owns hosting/CDN configuration (§8 — flagged, not implemented in this repo).

**Complexity:** **High** (4–7 engineer-days, but inherently variable — performance work is diagnostic, not linear).

**Dependencies:** Phases 2–5 fully complete. This phase touches the whole assembled section; it cannot start meaningfully on a partially-built feature.

**Risks:**
- **Highest risk in the whole roadmap of forcing a prior-phase rework.** If Phase 3's smoke-test (recommended above) was skipped or passed only on high-end hardware, this is where a real mid-tier-device failure to hit 60fps surfaces — and the fix may mean reducing the particle count below architecture.md §11's 40–60 range, or expanding the mobile-fallback threshold more aggressively than originally scoped. Either outcome is a documented spec change, not a silent patch.
- Caching-header requirements depend on a hosting/CDN decision that hasn't been made yet (out of scope of these documents) — this phase can specify the requirement but can't close it out alone.

**Exit criteria:** 60fps sustained on a defined reference desktop device through the worst-case concurrent-animation scenario; every asset within its asset-production-bible §10 size budget; `AIConsole`/`GalleryReveal` confirmed absent from the initial bundle.

---

## Phase 7 — Responsive

**Goal:** implement the full breakpoint reflow across every component.

**Scope:**
- `FabricRail`/`CameraRail` rail-to-strip/pill-row reflow, `GalleryReveal` grid reflow (1/2/4-up), Console/Gallery full-bleed on mobile — all per architecture §12 / frontend-blueprint §11.
- Touch-target sizing audit (44px minimum) across breakpoints, including desktop.
- Verification that no inline media query was introduced anywhere — Tailwind's existing scale only.

**Complexity:** **Medium** (3–4 engineer-days). The reflow technique is already proven elsewhere in the codebase (`HeroSection`'s `grid-cols-1 lg:grid-cols-2`) — this phase applies a known pattern broadly, it doesn't invent a new responsive technique.

**Dependencies:** Phases 2–5 (every visual component must exist before it can be reflowed).

**Risks:**
- **Scheduling this as a dedicated late phase, rather than continuously, is itself a named risk.** An animation designed and tuned in Phase 3 against a desktop-sized 3:4 stage may not degrade gracefully at mobile viewport sizes — discovering that here could force animation rework that belongs to Phase 3. **Mitigation already specified:** a lightweight mobile-viewport spot-check during Phase 3, not full mobile validation deferred entirely to here.
- The reflow and touch-target work itself, once that mitigation is in place, is low risk.

**Exit criteria:** every breakpoint in architecture §12 reflows correctly, all touch targets meet 44px minimum, zero inline media queries in the diff.

---

## Phase 8 — Accessibility

**Goal:** full implementation of architecture §13 / frontend-blueprint §10, verified with real assistive technology, not just automated linting.

**Scope:**
- `usePrefersReducedMotion` wiring across *every* animation in the section that isn't a plain CSS `transition`/`@keyframes` — that includes canvas/video-driven motion (weave particles, camera dolly veil) **and every Framer Motion animation** (console stagger, gallery stagger, hover lifts), since Framer's JS-driven animations are no more covered by the global CSS rule than canvas or video are.
- Keyboard tab-order verification, focus-trap on `AIConsole`.
- Alt-text audit across all gallery cards.
- Color-contrast audit on every gold-on-background text combination (ui-design-bible §3).
- A real screen-reader pass (NVDA/VoiceOver), not solely an automated `axe`-style scan.

**Complexity:** **Medium-High** (3–5 engineer-days for implementation, plus variable time for manual AT testing). The implementation itself is precisely specified already in frontend-blueprint §10; the manual testing portion is the higher-variance part.

**Dependencies:** Phases 2–5 complete; ideally after Phase 7, since touch/mobile accessibility (44px targets) overlaps both.

**Risks:**
- **This phase's single highest risk is an omission, not a visible defect.** The global CSS `prefers-reduced-motion` rule only reaches plain CSS `transition`/`@keyframes` properties — it reaches neither canvas/video-driven motion nor any Framer Motion animation, and the latter is the easier one to miss precisely because most of the section's reveals and hovers *are* Framer-driven. If the dedicated hook isn't wired to literally every one of those, a reduced-motion user still gets full-intensity console stagger, gallery stagger, and hover lifts — and this kind of bug is invisible during normal QA with motion enabled, since nothing looks visually wrong to a sighted tester who hasn't toggled the OS setting.
- Color-contrast failures on gold accents are easy to introduce incrementally (a slightly-too-light gold used for a new micro-label, or gold text placed directly on bare background instead of a tinted surface) and easy to miss without a dedicated contrast-checker pass.

**Exit criteria:** every animation in the section — CSS, canvas/video, and Framer Motion alike — has a verified instant-cut or non-staggered equivalent under `prefers-reduced-motion`; full keyboard navigation works end-to-end; a real screen-reader pass completes without confusion or missed announcements; every gold-on-background combination is checked against the verified ratios in ui-design-bible §3 (gold text/icons only ever on a tinted surface in light mode).

---

## Phase 9 — QA

**Goal:** full verification against review-checklist.md across the complete, assembled feature.

**Scope:**
- Cross-browser and cross-device testing, including real mobile hardware (architecture §11's stated requirement, not a simulator substitute).
- Full FSM edge-case testing: console-cancel mid-sequence, fabric-change-mid-gallery soft-collapse, rapid-repeat-click queueing (motion-design-bible §13 rule 5).
- Asset-completeness audit — all nine fabrics' full asset sets present and passing asset-production-bible §16.
- Regression check against the Hero section — confirm no shared global CSS token, class, or animation primitive was altered.

**Complexity:** **Medium** (5–8 engineer/QA-days). Not technically hard — the difficulty is breadth: nine fabrics × five camera angles × two themes × multiple breakpoints × reduced-motion produces a combinatorial test surface too large to exhaustively cover by hand.

**Dependencies:** Phases 1–8 fully complete.

**Risks:**
- **Combinatorial coverage risk.** Exhaustive manual testing of the full matrix isn't practical in a fixed timebox. **Recommend a defined sampling strategy** — full-matrix testing on two fabrics, spot-checks on the remaining seven — named explicitly as a deliberate tradeoff rather than letting "QA complete" silently mean "QA sampled."
- **Hero regression risk** — this section adds new shared tokens (`--studio-light`) and reuses/extends existing global primitives (`.glass-reflection-sweep`, `EASE`). A change here that accidentally alters Hero's existing behavior is a realistic failure mode given how much is shared, not section-isolated.

**Exit criteria:** review-checklist.md's design/copy/animation/accessibility/performance/code categories all pass; the defined sampling matrix is fully executed and documented; zero Hero regressions.

---

## Phase 10 — Final Polish

**Goal:** the micro-tuning pass that only becomes possible once the whole experience can be felt end-to-end, plus final sign-off.

**Scope:**
- Micro-interaction timing/easing nudges — adjustments that are technically correct per motion-design-bible but read slightly off once experienced in full context.
- Copy pass — replace any remaining placeholder text, checked against content-guidelines.md.
- Final cross-theme (dark/light) visual sweep.
- Final performance re-validation after all polish changes (a polish change can regress Phase 6's work).
- Final sign-off per section-workflow.md's lifecycle and review-checklist.md's "Final Sign-off" section.

**Complexity:** **Low-Medium** per individual change, but **unbounded in aggregate** — "polish" has no natural completion point, which is itself the risk.

**Dependencies:** Phase 9 complete — QA must validate correctness before this phase touches timing/feel, otherwise polish work risks masking real defects rather than refining a correct baseline.

**Risks:**
- **Scope-creep / endless-polish risk is this phase's defining risk.** Without a hard exit criterion, this phase can run indefinitely. **Recommend time-boxing explicitly** — a fixed number of review cycles (e.g. two passes) rather than an open-ended "until it feels right."
- **content-guidelines.md is still an empty template** (noted as far back as the original architecture document's §0 audit). If brand voice/copy direction isn't resolved before this phase begins, Phase 10 inherits an unresolved upstream dependency it shouldn't be the first phase to discover — that decision needs to land before this phase, not during it.
- Any polish change touching a GPU-composited property or asset must be re-checked against Phase 6's budgets before merge — polish is exactly the kind of low-visibility change that erodes a performance budget one small commit at a time.

**Exit criteria:** review-checklist.md's Final Sign-off checklist fully passes; performance re-validated post-polish; no open placeholder copy remains.

---

## Sequencing & Parallelization

```
Phase 1 (Asset Prep) ─────────────────────────────────┐
        │ (placeholder-asset start)                    │ (real assets land)
        ▼                                               ▼
Phase 2 (Layout) ──► Phase 3 (Animation) ──┬──► Phase 4 (Console) ──┐
                                            │                        ├──► Phase 6 (Optimization)
                                            └──► Phase 5 (Gallery) ──┘
                                                                          │
                                            Phase 7 (Responsive) ◄────────┤
                                            Phase 8 (Accessibility) ◄─────┤
                                                    (7 & 8 can overlap)   │
                                                                          ▼
                                                              Phase 9 (QA) ──► Phase 10 (Polish)
```

- **Phase 1 runs in parallel with Phase 2's start** (placeholder assets), but Phase 2 isn't *final* until real assets land.
- **Phases 4 and 5 can run in parallel** if staffed by two engineers — they converge only at the Console→Gallery FSM handoff.
- **Phases 7 and 8 can substantially overlap** — touch-target sizing is the one piece of real shared ground between them.
- **Phases 9 and 10 are strictly sequential** — polish before QA risks refining defects instead of the correct baseline.

---

## Cross-Phase Risks

These don't belong to any single phase but affect the whole roadmap:

1. **Phase 1 is the dominant schedule risk for the entire project.** Every other phase is engineering work this team controls the pace of; Phase 1 is production/creative work this team may not. A slip here cascades into everything after it.
2. **content-guidelines.md is empty.** It's referenced as an input for Phase 10's copy pass, but if brand voice isn't decided well before then, that decision shouldn't land for the first time during the final-polish phase.
3. **Hosting/CDN is not yet decided**, which Phase 6 depends on for caching-header requirements and Phase 1 depends on for the long-term asset-delivery story (asset-folder-architecture §6). Neither phase is blocked by this today, but both inherit it as an open dependency.
4. **The Phase 3 → Phase 6 performance feedback loop is the most likely source of a documented spec change** (motion-design-bible durations, asset-production-bible particle-count ceiling) — flagged here so it's expected and budgeted for, not treated as a surprise scope change if it happens.
