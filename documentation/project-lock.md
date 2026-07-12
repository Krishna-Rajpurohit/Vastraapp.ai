# Project Lock — AI Model Photoshoot

**Status: FROZEN.** This document is the result of a full Architecture Freeze audit across every document in `documentation/`. It is the single source of truth for implementation. **Everything not listed in this document is out of scope.** After this document is generated, the architecture is not to change again unless explicitly instructed.

This freeze did not redesign anything. It verified eight source documents for internal consistency, cross-document contradiction, naming collisions, missing dependencies, and circular dependencies — and corrected six concrete defects found in that process (listed in §11) before locking. The source documents remain the authoritative *rationale* for every decision below; this document is the authoritative *summary and final word* on what was decided.

---

## 1. Source Document Chain

This lock is built from a full, current-state read of:

1. [ai-model-photoshoot-architecture.md](./ai-model-photoshoot-architecture.md) — UX, state machine, systems, master spec
2. [asset-production-bible.md](./asset-production-bible.md) — asset specs, resolutions, compression, QA
3. [photo-direction-guide.md](./photo-direction-guide.md) — gallery creative direction
4. [motion-design-bible.md](./motion-design-bible.md) — motion tokens and every animation
5. [asset-folder-architecture.md](./asset-folder-architecture.md) — enterprise-scale asset addressing
6. [frontend-blueprint.md](./frontend-blueprint.md) — React/engineering specification
7. [ui-design-bible.md](./ui-design-bible.md) — visual tokens, extracted from shipped Hero code
8. [implementation-roadmap.md](./implementation-roadmap.md) — ten-phase execution plan

Plus the project-wide [review-checklist.md](./review-checklist.md) and [section-workflow.md](./section-workflow.md), which remain live process documents this work is checked against, and [section-blueprints.md](./section-blueprints.md), whose Sections Index entry #1 points to document 1 above.

The thirteen other files in `documentation/` (`motion-bible.md`, `ux-principles.md`, `visual-language.md`, `technical-architecture.md`, `component-system.md`, `content-guidelines.md`, `performance-guide.md`, `project-charter.md`, `coding-standards.md`, `accessibility-standards.md`) were confirmed-empty templates as of this freeze. They were not part of this lock and impose no constraint on it. `content-guidelines.md` specifically remains a known open gap (flagged in implementation-roadmap.md's Cross-Phase Risks) — it must be resolved before Roadmap Phase 10's copy pass, not before this freeze.

**Post-freeze documentation-architecture note (added after this freeze, informational only — does not reopen §3–§13):** `design-bible.md` was filled in after this freeze and then split by genre. Its original contents (a code-verified audit of every shipped visual token, extracted across all sections) were renamed to `design-system-audit.md` unchanged, and `design-bible.md` was recreated as the project's Level 1 brand/design-philosophy authority, sitting above the entire source-document chain in §1 — it constrains *reasoning*, never the exact frozen values in §4–§10 above. `design-system-audit.md` is a Level 3 engineering reference alongside this document and is not part of the eight-document source chain in §1.

---

## 2. Dependency Graph

Authority flows downward. No document below depends on a document that depends on it in a way that would block authoring either one — every apparent two-way reference is annotated and explained.

```
ui-design-bible.md
  (foundational — extracted from shipped Hero code; depends on nothing in this chain)
        │
        ▼
ai-model-photoshoot-architecture.md
  (the master spec — UX flow, state machine, component hierarchy, systems)
        │
        ├─────────────────┬──────────────────────┐
        ▼                 ▼                       ▼
motion-design-bible.md   asset-production-bible.md   frontend-blueprint.md
  (motion values)              │  ▲                    (build spec)
        │                      ▼  │                         │
        │           photo-direction-guide.md                │
        │            (gallery creative direction —           │
        │             companion to production-bible,          │
        │             not a derivation of it)                 │
        │                      │                              │
        │                      ▼                              │
        │          asset-folder-architecture.md ───────────────┘
        │           (supersedes production-bible §11–§12;
        │            consumed by frontend-blueprint's
        │            asset-path resolver)
        │
        └──────────────────────┬────────────────────────────┘
                                ▼
                  implementation-roadmap.md
              (sequences all seven documents above
               into ten phases with dependencies/risk)
                                │
                                ▼
                    project-lock.md (this document)
```

**Annotated two-way references (not circular dependencies):**

- `ui-design-bible.md` ↔ `ai-model-photoshoot-architecture.md`: ui-design-bible cites "architecture §4" once, only to name *which component* (`StageStatusLine`) a typography role maps to. It does not depend on architecture for any color/radius/spacing value — those are ui-design-bible's own authority, extracted from Hero before architecture.md existed. Not circular.
- `motion-design-bible.md` ↔ `frontend-blueprint.md`: motion-design-bible cites "frontend-blueprint.md's toolkit table" once, as a "see also" pointer to where its tokens get consumed. motion-design-bible's token *values* don't depend on frontend-blueprint existing — frontend-blueprint depends on motion-design-bible's values, not the reverse. Not circular.
- `asset-production-bible.md` ↔ `photo-direction-guide.md`: each cites the other (production-bible needs photo-direction-guide's creative brief for gallery shots; photo-direction-guide needs production-bible's continuity rules). Both pieces of information are independently statable — neither requires the other to be authored first. These are siblings under the same parent (architecture.md), not a chain. Not circular.

**No problematic circular dependency exists anywhere in this chain.**

---

## 3. Final Approved Architecture

The AI Model Photoshoot is a single continuous interactive stage (`src/sections/PhotoshootSection.jsx`) below Hero: fabric rail, model stage, and camera rail simultaneously visible and interactive. `ModelViewport` is a **pre-rendered sequence player** — produced photographic/AI-rendered stills and gesture clips, composited with live weave/environment transition layers. There is no live 3D rendering in v1 (see §12, Future Extensions). A `useReducer` finite state machine drives the experience through seven locked states (§5). Visual chrome is inherited entirely from the shipped Hero design system (§9); motion is governed by one shared token system used by both Framer Motion and raw CSS (§7). The terminal interaction is **Generate Photoshoot**, which produces an AI Console "thinking" sequence followed by an eight-image Gallery Reveal.

---

## 4. Frozen Feature List

1. Scroll-triggered section wake (ambient ↔ active transition at 40% viewport visibility)
2. Interactive fabric selection — 9 fabrics across 6 categories
3. Interactive camera angle selection — 5 fixed cinematic presets
4. Fabric weave transition — 4-layer dissolve/particle/weave/settle composite
5. Per-fabric signature micro-gesture performance (pre-rendered video)
6. Environment system — backdrop + lighting mood tied to fabric category
7. AI Console — simulated five-stage "AI thinking" sequence on first Generate; abbreviated one-stage sequence on repeat Generate within the same session
8. Gallery Reveal — eight-image marketing campaign output per fabric, staggered card-by-card
9. Soft-collapse re-Dressing — picking a new fabric while the gallery is open returns smoothly to Dressing
10. Full dark/light theme support, inherited from the site-wide theme toggle
11. Full responsive reflow across desktop/tablet/mobile
12. Full accessibility: three-category reduced-motion coverage (CSS/Framer/canvas-video), keyboard navigation, screen-reader support, verified color contrast
13. Performance-optimized delivery: lazy loading, code-split Console/Gallery, canvas-based particles, off-screen ambient-motion pause

No feature beyond this list is in scope for v1.

---

## 5. Frozen Interaction List

| # | Trigger | Locked response |
|---|---|---|
| 1 | Section scrolls ≥40% into viewport | `Dormant` → `Awakened`; ambient loop, breathing, light bloom fade in (once per visit) |
| 2 | Hover a fabric swatch | Micro-preview glow + label tooltip |
| 3 | Click a fabric swatch | → `Dressing`; weave transition + gesture + environment shift run concurrently. A second click mid-transition queues, does not interrupt |
| 4 | Click a camera preset | → `Framing`; dolly crossfade, independent of fabric state |
| 5 | Click Generate while a weave/dolly is in flight | Button is disabled (not hidden/queued) until the transition settles |
| 6 | Click Generate (first time this session) | → `Consoling`; full five-stage ~3.6s sequence |
| 7 | Click Generate (subsequent times this session) | → `Consoling`; abbreviated one-stage ~1.2s "Updating Campaign" sequence |
| 8 | Console sequence completes | → `Revealing` → gallery stacks in, 8 cards staggered |
| 9 | Hover a gallery card | Lift + shadow deepen |
| 10 | Click a new fabric while gallery is open (`Reviewing`) | Gallery soft-collapses (300ms); → `Dressing` |
| 11 | Section scrolls fully out of view | All ambient motion (breathing, particles, mesh-blob/ambient-sweep) pauses via `IntersectionObserver`, independent of FSM `status`; resumes on re-entry |
| 12 | Keyboard Tab | `FabricRail` → `CameraRail` → `GenerateCTA` → (`AIConsole` traps focus while present) → `GalleryReveal` cards |
| 13 | `prefers-reduced-motion: reduce` | Camera dolly + weave particle flow → instant cut; console stagger + gallery stagger → simultaneous, non-staggered reveal |

---

## 6. Frozen State Machine

**Reducer-owned state** (`useReducer`, seven values):

1. `Dormant` — below the fold, nothing animating
2. `Awakened` — ≥40% viewport visibility; ambient loop active
3. `Dressing` — a fabric is selected; weave + environment + gesture run
4. `Framing` — a camera angle is selected; dolly runs, independent of Dressing
5. `Consoling` — Generate clicked; AI Console sequence runs
6. `Revealing` — console dismissed; gallery stagger runs
7. `Reviewing` — gallery fully revealed; new fabric selection re-enters Dressing

Plus two reducer-owned sub-fields meaningful only during specific states: `consoleStageIndex` (0–4, during `Consoling`), `revealedCardCount` (0–8, during `Revealing`).

**Sibling `useState`, not reducer-owned** (orthogonal axes the FSM reads but doesn't own):

- `activeFabricId`
- `activeCameraCode`
- `hasGeneratedThisSession` — selects full vs. abbreviated Console sequence
- `isTransitionInFlight` — gates `GenerateCTA`'s `disabled` attribute during an in-flight weave/dolly

**Ambient-motion visibility rule (explicitly not an eighth state):** an `IntersectionObserver`, independent of `status`, pauses all ambient/looping motion when the section is fully scrolled out of view and resumes it on re-entry. This was a deliberate decision against adding a "re-Dormant" state — see architecture.md §3 for the reasoning.

No external state-machine library. No XState. `useReducer` plus sibling `useState`, per frontend-blueprint.md §4.

---

## 7. Frozen Component List

15 components, exact spelling and tree position locked identically across architecture.md §4 and frontend-blueprint.md §3:

| Component | Responsibility | Animation system |
|---|---|---|
| `PhotoshootSection` | Owns FSM and all section-level state | orchestrates both |
| `PhotoshootBackground` | Ambient mesh-blob/vignette, environment-aware | CSS |
| `PhotoshootIntro` | Eyebrow + headline + subhead | Framer (mount only) |
| `StudioStage` | Composes viewport, backdrop, camera rail, status line | both |
| `ModelViewport` | Plays active pre-rendered sequence/gesture | CSS/canvas overlay + `<picture>`/`<video>` |
| `EnvironmentBackdrop` | Backdrop plate + `--studio-light` tween | CSS |
| `CameraRail` | Five angle controls, fires dolly | CSS (ring) + Framer (hover) |
| `StageStatusLine` | The section's **single** active-fabric-name display | Framer (fade) |
| `FabricRail` | Swatch list container | layout only |
| `FabricSwatch` | One swatch — hover preview, selected ring | Framer (hover) + CSS (ring, tooltip) |
| `GenerateCTA` | Wraps `.btn-primary`, fires Consoling | CSS (existing, unmodified) |
| `AIConsole` | Mounted only during Consoling; owns stage timer | Framer (slide-in, dissolve) |
| `ConsoleStage` | One stage's label, checklist, progress | Framer (checklist stagger) |
| `GalleryReveal` | Mounted during Revealing/Reviewing; owns stagger | Framer (`AnimatePresence` + stagger) |
| `GalleryCard` | One gallery image, hover lift | Framer (entrance + hover) |

`FabricLabel` was removed during the prior review pass — `StageStatusLine` is the section's one active-fabric-name display, never two. No sixteenth component is in scope.

`React.lazy` boundary: `AIConsole` and `GalleryReveal` only — not part of the initial bundle.

---

## 8. Frozen Animation List

**Motion Toolkit** (motion-design-bible.md §1 — no animation anywhere in the section uses a value outside this set):

| Bezier curves | Springs | Durations | Stagger/Delay |
|---|---|---|---|
| `ease-premium` (CSS) | `spring-parallax` (shipped) | `duration-instant` 150ms | `stagger-tight` 80ms |
| `ease-expo-out` (Framer) | `spring-pop` | `duration-quick` 300ms | `stagger-relaxed` 120ms |
| `ease-settle` | `spring-console` | `duration-base` 500ms | `stagger-section` 150ms |
| `ease-dissolve` | `spring-pose` | `duration-moderate` 900ms | |
| `ease-snap` | | `duration-slow` 1200ms | |
| | | `duration-cinematic` 1400ms | |
| | | `duration-narrative` ~3600ms | |

**Named animation systems** (each fully specified in motion-design-bible.md §2–§12):

1. Page entrance (section wake) — `duration-base`, `ease-expo-out`
2. Fabric weave transition — 4 layers, `duration-cinematic` total
3. Camera dolly — `duration-slow`, `ease-settle`
4. Gesture trigger blend — `spring-pose`, clip itself is pre-rendered (1.5–2.5s, asset-production-bible §9)
5. Environment/backdrop crossfade — `duration-moderate`, `ease-premium`
6. AI Console sequence (full) — `duration-narrative` (~3.6s), 5 stages, sequential
7. AI Console sequence (repeat) — ~1.2s, 1 stage, same primitives
8. Loading (none — no spinners anywhere; Console is the only loading UI)
9. Gallery reveal — `duration-base`/card, `stagger-tight`, `ease-expo-out`
10. Hover effects — `spring-pop` lift (Framer) + accent CSS transition, two-system split
11. Buttons — `.btn-primary`/`.btn-secondary`, shipped, unmodified
12. Cards — one shared card hover/entrance language across all tiers

**Interaction Rules** (motion-design-bible.md §13, 9 rules) are frozen as written: single-focus rule, 150ms floor, 13s ambient-loop floor, interruptible hovers, sequenced-animations-always-complete, 8-item stagger ceiling, three-category reduced-motion coverage, no-new-token-without-registration, off-screen ambient pause.

---

## 9. Frozen Asset Count

**Total: 141 unique production assets.**

| Asset class | Count |
|---|---|
| Fabrics | 9 |
| Camera angles per fabric | 5 |
| Base sequence stills (9 × 5) | 45 |
| Gesture clips (1 per fabric) | 9 |
| Environment backdrops | 6 |
| Fabric swatch thumbnails | 9 |
| Gallery images (9 × 8) | 72 |

Per-fabric set: 5 stills + 1 gesture + 1 swatch + 8 gallery = **15 assets**. No fabric is selectable until its full 15-asset set passes asset-production-bible.md §16 QA. There is no idle-loop video asset class — the resting state reuses the front-camera still with a CSS breathing transform.

**Frozen fabric ID table:**

| ID | Fabric | Category |
|---|---|---|
| 0001 | Ivory Handloom Cotton | Cotton |
| 0002 | Wine Embossed Satin | Silk |
| 0003 | Midnight Navy Silk | Silk |
| 0004 | Noir Zari Brocade | Wedding Collection |
| 0005 | Champagne Gold Silk | Wedding Collection |
| 0006 | Blush Botanical Print | Floral |
| 0007 | Emerald Garden Print | Floral |
| 0008 | Charcoal Tailored Weave | Office Collection |
| 0009 | Dove Grey Everyday Cotton | Casual |

**Frozen gallery output order** (canonical — architecture.md §9 and asset-production-bible.md §5 agree; this is the order the Gallery Reveal stagger displays in): Hero Shot → Lifestyle → Editorial → Marketplace → Instagram Portrait → Detail Close-up → Walking Pose → Rear View. (Note: photo-direction-guide.md's section numbering presents Hero → Editorial → Lifestyle as its own internal reading order; its creative-direction content for each type is unaffected and fully correct under either ordering — this lock declares the display order above as canonical.)

**Frozen camera codes** (order matches dolly preset list): `front`, `45`, `side`, `back`, `closeup`.

---

## 10. Frozen Folder Structure

Authoritative per asset-folder-architecture.md §1 (corrected during this freeze — see §11):

```
assets/
├── model/{modelId}-{modelSlug}/
│   ├── reference/v{n}/...  + manifest.json
│   └── registry.json
├── garments/{garmentId}-{garmentSlug}/
│   ├── techpack/v{n}/...  + manifest.json
│   └── registry.json
├── textures/fabrics/{categorySlug}/{fabricId}-{fabricSlug}/
│   ├── swatch@240.webp, swatch@480.webp
│   └── registry.json                         (no v{n} — corrected in place, not versioned)
├── backgrounds/environments/{environmentId}-{environmentSlug}/
│   ├── registry.json
│   └── v{n}/...  + manifest.json
├── campaigns/{categorySlug}/{fabricId}-{fabricSlug}/
│   ├── registry.json
│   └── v{n}/sequences/, gallery/  + manifest.json
├── videos/campaigns/{categorySlug}/{fabricId}-{fabricSlug}/
│   ├── registry.json
│   └── v{n}/gesture.webm, gesture.mp4  + manifest.json
├── thumbnails/fabrics/{categorySlug}/{fabricId}-{fabricSlug}--thumb@240.webp   (flat, denormalized)
├── animations/ui/{animationSlug}.json
├── icons/   (existing, unchanged)
└── fonts/   (existing, unchanged)
```

**Two-tier file rule (frozen):** every entity root owns one `registry.json` (id, slug, category, status, `"current"` version pointer). Every `v{n}` version folder owns one `manifest.json` (that version's checksums, QA status, `changeType`). Neither substitutes for the other. `textures/fabrics/` is the sole unversioned exception.

No filesystem symlinks anywhere. "Current version" is always a `registry.json` pointer.

---

## 11. Verification Summary — Corrections Made During This Freeze

Six defects were found and fixed before locking, all genuine cross-document or internal contradictions, none a redesign:

1. **architecture.md §7**: backdrop crossfade said 600ms; its own §10 table and motion-design-bible.md §6 both said 900ms. Fixed to 900ms.
2. **architecture.md §10 Motion Timeline table**: five rows were stale, predating the motion-design-bible.md dual-curve-system correction made in the prior review pass — Section wake (duration and curve), Model micro-gesture (duration not reconciled with asset-production-bible.md §9's actual clip length), Camera dolly (curve), Gallery stagger (curve), plus under-specified spring/curve names. All rewritten to cite the correct named tokens and the correct source-of-truth duration.
3. **asset-production-bible.md §13**: Export Formats table cited the now-superseded §12 folder paths (`assets/images/photoshoot/...`, `assets/video/...`) instead of asset-folder-architecture.md's live structure. Fixed.
4. **implementation-roadmap.md Phase 6**: misattributed the 40–60 particle-count ceiling to asset-production-bible.md; it's actually defined in architecture.md §11. Fixed.
5. **asset-folder-architecture.md §5**: the versioning rule's list of versioned folder types omitted `backgrounds/environments/`, even though §1's own folder tree showed it versioned with a `v{n}` segment. Fixed — and while resolving this, found the registry/manifest two-tier file rule was under-specified (§2 said "registry.json or manifest.json" ambiguously) and that four entity roots (`textures/fabrics/`, `campaigns/`, `videos/campaigns/`, `backgrounds/environments/`) were missing the entity-level `registry.json` their own versioning model requires to hold a `"current"` version pointer. Fixed with an explicit two-tier rule and the missing files added to the tree.
6. **(Documented, not edited)** `photo-direction-guide.md`'s section ordering (Hero, Editorial, Lifestyle, ...) differs from architecture.md/asset-production-bible.md's ordering (Hero, Lifestyle, Editorial, ...). Each document is internally self-consistent; only the presentation order differs, not the content. Resolved by declaring one canonical order in §9 above rather than editing a locked document over a cosmetic difference.

No other contradictions, naming collisions, missing dependencies, or circular dependencies were found across the eight documents.

---

## 12. Known Future Extensions — Explicitly Out of Scope for v1

These are documented upgrade paths, not commitments. None are built now. Each has a reserved seam in the locked architecture specifically so it can be added later without restructuring:

- **Live 3D `ModelViewport`** (Three.js/React Three Fiber) — `ModelViewport`'s fixed `setFabric()`/`setCamera()`/`playGesture()` interface is the seam (architecture.md §0, §14).
- **Multi-model / multi-garment support** — campaign manifests already carry `modelId`/`garmentId` fields, defaulted to `0001`/`0001` (asset-folder-architecture.md §6).
- **Backend-driven real AI generation** — the Console's stage/checklist data shape is structured to accept real generation events without a UI rebuild (architecture.md §14).
- **Localization** — all section copy is treated as externalized strings from day one (architecture.md §14).
- **500+ fabric scale** — 4-digit IDs (9,999 capacity), category-first partitioning with alphabetic sub-sharding past 150 fabrics/category (asset-folder-architecture.md §6).
- **CDN/object-storage migration** — registry-mediated path resolution means folder paths become storage keys 1:1 (asset-folder-architecture.md §6).
- **Bulk automated production pipeline** — writes into the identical manifest schema as today's manual production (asset-folder-architecture.md §6).

---

## 13. Scope Boundary

**Everything in §4–§10 above is locked and in scope for v1.** Everything in §12 is explicitly future scope and must not be started without a new, explicit instruction to reopen this freeze. Any implementation detail not covered by this document or the eight source documents it summarizes is undefined and must be raised as a question before being decided ad hoc in code.

This architecture does not change again unless explicitly instructed.
