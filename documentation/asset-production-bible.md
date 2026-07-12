# Asset Production Bible — AI Model Photoshoot

**Status: FINAL. This document is the single source of truth for every asset that must exist before `src/sections/PhotoshootSection.jsx` is built.** It is downstream of [ai-model-photoshoot-architecture.md](./ai-model-photoshoot-architecture.md) — every spec below exists to satisfy that document's locked systems. Nothing here is optional and nothing here is a suggestion. This is Roadmap phase 1 of the architecture's Implementation Roadmap (§15).

No component code is written against partial asset sets. A fabric, camera angle, gesture, or gallery output is either fully produced to this spec or it does not ship in v1.

---

## 0. Production Scope Summary

| Asset class | Count | Source |
|---|---|---|
| Fabrics | 9 | §3 |
| Camera angles per fabric | 5 | §6 |
| Base sequence stills (9 × 5) | 45 | §6 |
| Gesture clips (1 per fabric) | 9 | §7 |
| Environment backdrops | 6 | §4 |
| Fabric swatch thumbnails | 9 | §3 |
| Gallery outputs per fabric | 8 | §5 |
| Gallery images total (9 × 8) | 72 | §5 |

**Total unique production assets: 141**, before responsive-tier and format multiplication (§9–§11 turn this into the actual delivered file count). There is no idle-loop asset class — the model's resting/breathing state reuses the existing `front`-camera sequence still with a CSS transform (§7), so it costs zero additional production assets, not six.

Every fabric must ship with its full set: 5 sequence stills + 1 gesture clip + 1 swatch + 8 gallery images = 15 assets. There is no partial-fabric state — a fabric is not selectable in the live rail until all 15 of its assets exist and pass §16 QA.

---

## 1. Model Specification

One model identity, locked across all 141 assets. The premise of the experience — "the silhouette always remains consistent, only the fabric changes" — depends entirely on visual continuity. Any drift in face, body, lighting, or retouching across fabrics breaks the illusion.

| Attribute | Spec |
|---|---|
| Identity | One elegant Indian female model, locked reference sheet (face, hair, skin tone, build) established before any fabric render begins |
| Hair | Single styling (sleek low bun/updo, per moodboard reference) — identical across all 45 sequence stills and 9 gesture clips. Hair may move naturally within a gesture clip but must return to the reference style at rest |
| Makeup | Single locked makeup standard — neutral, editorial, commercial-grade. No per-fabric makeup variation |
| Skin tone & retouch standard | One retouching preset (color grade, skin smoothing level, color temperature) applied uniformly to every asset in post — never re-graded per fabric |
| Proportions/height | Fixed reference proportions used for every camera angle and gesture, so garment fit reads identically regardless of fabric |
| Base pose (idle) | Neutral standing pose, weight even, hands relaxed — this is the pose every gesture clip departs from and returns to |
| Expression baseline | Calm, confident, soft — never overtly smiling unless a specific gesture calls for it (gesture 05 only, §7) |

**Reference deliverable required before any other asset is produced:** one locked "identity sheet" (front, 3/4, profile stills of the model in neutral pose, neutral lighting) that every subsequent render is checked against in §16 QA.

---

## 2. Garment Specification

One garment, one silhouette, fabric-only variation. This is the single most important continuity rule in the entire production.

| Attribute | Spec |
|---|---|
| Garment type | Straight-cut Indian kurti |
| Length | Calf-length, straight hem, no asymmetry |
| Fit | Relaxed-straight through the body, no cinching, no side slits |
| Sleeve | Three-quarter length, fitted at the cuff |
| Neckline | Round neckline, collarless |
| Embellishment | None beyond what the fabric itself carries (no separate embroidery, trims, or appliqué layered on top — the fabric IS the only variable) |
| Pattern pieces | Identical pattern across all 9 fabrics — same panel count, same seam placement, same hem allowance |
| Styling (footwear, jewelry, accessories) | None visible, or one single locked minimal styling choice (e.g. bare feet/single pair of neutral heels) applied identically across every asset — never varied per fabric |

**Reference deliverable required before any other asset is produced:** one locked garment tech-pack (flat sketch + pattern reference) confirming the silhouette above, used as the continuity check for every render.

---

## 3. Fabric Specification

Nine fabrics across six categories. Category assignment is fixed — it drives the Environment System (§4) and is referenced by ID everywhere downstream.

| ID | Fabric name | Slug | Category |
|---|---|---|---|
| 01 | Ivory Handloom Cotton | `ivory-handloom-cotton` | Cotton |
| 02 | Wine Embossed Satin | `wine-embossed-satin` | Silk |
| 03 | Midnight Navy Silk | `midnight-navy-silk` | Silk |
| 04 | Noir Zari Brocade | `noir-zari-brocade` | Wedding Collection |
| 05 | Champagne Gold Silk | `champagne-gold-silk` | Wedding Collection |
| 06 | Blush Botanical Print | `blush-botanical-print` | Floral |
| 07 | Emerald Garden Print | `emerald-garden-print` | Floral |
| 08 | Charcoal Tailored Weave | `charcoal-tailored-weave` | Office Collection |
| 09 | Dove Grey Everyday Cotton | `dove-grey-everyday-cotton` | Casual |

Each fabric requires, before rendering: one flat fabric swatch reference (the physical or digital material at 100% scale, true color) used to (a) produce the `swatch` thumbnail asset and (b) color-check every render of that fabric in §16 QA. Fabric ID and slug are permanent identifiers — once assigned, never renumbered or renamed, since every filename in this document is keyed on them.

---

## 4. Environment Specification

Six environments, one per fabric category, shared across every fabric in that category. An environment is a backdrop + lighting setup, produced once and reused.

| Category | Backdrop | Light mood | Slug |
|---|---|---|---|
| Cotton | Bright minimal studio | Cool-neutral, high-key | `cotton` |
| Silk | Warm luxury studio | Warm gold rim light | `silk` |
| Wedding Collection | Palace-inspired backdrop | Warm, directional, dramatic | `wedding` |
| Floral | Soft botanical backdrop | Diffuse, slightly green-warm | `floral` |
| Office Collection | Modern luxury interior | Cool, crisp, architectural | `office` |
| Casual | Natural daylight studio | Neutral daylight | `casual` |

Each environment requires one backdrop plate, used behind/around the model in every sequence/gesture/gallery asset for fabrics in that category. Lighting setup must be locked and documented (key light angle, color temperature, fill ratio) per environment before any fabric in that category is rendered, since all 1–2 fabrics sharing a category must match the same environment exactly. (No separate idle-loop asset is required per environment — see §7.)

---

## 5. Gallery Outputs

Eight deliverable types per fabric, matching the AI Console's "Creating Marketing Assets" stage (architecture §8). Every fabric ships all eight.

| Slug | Deliverable | Aspect ratio | Use case |
|---|---|---|---|
| `hero-shot` | Premium Studio Hero Shot | 16:9 | Hero banner |
| `lifestyle` | Lifestyle Scene | 4:5 | Lifestyle campaign |
| `editorial` | Editorial Fashion Shot | 4:5 | Editorial spread |
| `marketplace` | Marketplace White Background | 1:1 | E-commerce listing |
| `instagram-portrait` | Instagram Portrait | 4:5 | Social content |
| `detail-closeup` | Detail Close-up | 1:1 | Fabric/embroidery detail |
| `walking-pose` | Walking Pose | 2:3 | Catalogue/movement shot |
| `rear-view` | Rear View | 2:3 | Catalogue back-detail shot |

`hero-shot`, `lifestyle`, and `editorial` are styled/art-directed compositions (may include environment backdrop staging beyond the base studio plate). `marketplace` is shot on pure white (`#FFFFFF`) seamless background regardless of environment category — marketplace convention overrides environment styling. All eight must feature the same model identity and garment continuity rules from §1–§2.

Full creative direction (composition, pose, expression, lens, lighting, mood, color grading, negative space, business use) for each of the eight types is locked in [photo-direction-guide.md](./photo-direction-guide.md) — every gallery image is shot/generated against that brief, not improvised per fabric.

---

## 6. Camera Shots

Five fixed angles, applied to every fabric to produce the 45 base sequence stills that drive `ModelViewport`.

| Code | Preset | Framing |
|---|---|---|
| `front` | Front | Full figure, centered, default view |
| `45` | 45° | Three-quarter, full figure |
| `side` | Side | Profile, full figure |
| `back` | Back | Full figure from behind |
| `closeup` | Close-up | Chest-height crop, fabric/neckline/sleeve detail |

All five are shot/rendered at identical camera height and identical distance-to-subject conventions (only angle changes, not framing scale) so the dolly transition in the architecture's Camera System (§5 of that doc) reads as one camera moving, not five different shots. Stage aspect ratio is locked at **3:4 portrait** across all five angles.

---

## 7. Animation Clips

### Gesture clips — one per fabric, nine total

| ID | Fabric | Gesture |
|---|---|---|
| 01 | Ivory Handloom Cotton | Graceful slow turn |
| 02 | Wine Embossed Satin | Elegant single runway step |
| 03 | Midnight Navy Silk | Looks gently over shoulder |
| 04 | Noir Zari Brocade | Adjusts sleeve naturally |
| 05 | Champagne Gold Silk | Soft smile with subtle pose shift |
| 06 | Blush Botanical Print | Slight head movement |
| 07 | Emerald Garden Print | Relaxed posture adjustment |
| 08 | Charcoal Tailored Weave | Elegant standing pose settle |
| 09 | Dove Grey Everyday Cotton | Gentle hair-tuck with downward gaze |

Every gesture clip starts and ends at the model's neutral idle pose (§1), exactly matching the `front`-camera sequence still's framing, so the crossfade into and out of the CSS-driven resting state (§7) has no visible pop or cut. Shot from the `front` camera angle only — gestures do not need to exist for all five angles.

### Idle/resting state — no dedicated asset

The model's resting "breathing" state is **not a produced video asset.** It reuses the `front`-camera sequence still already produced in §6/§8 for that fabric, with a subtle CSS transform (scale/opacity micro-pulse, matching the `bg-glow-breathe`/`dashboard-glow-breathe` pattern already shipped in Hero's `index.css`) applied at render time. This was reviewed against the alternative — a dedicated looping video per environment — and rejected: Hero already proves a CSS-only breathing treatment reads as "calm and alive" at near-zero decode cost, and "near-static breathing/sway" was never meant to be a showcase moment that needs photographic motion. Video is reserved exclusively for the nine gesture clips below, which *are* deliberate, distinct motion and justify the asset cost.

---

## 8. Image Resolutions

| Asset class | Master export | Delivery tiers (`@width`) |
|---|---|---|
| Sequence stills (§6) | 3000×4000 (3:4) | 480, 768, 1200, 1800 |
| Gallery — `hero-shot` | 3840×2160 (16:9) | 960, 1440, 1920 |
| Gallery — `lifestyle`, `editorial`, `instagram-portrait` | 3200×4000 (4:5) | 768, 1080, 1350 |
| Gallery — `marketplace`, `detail-closeup` | 3000×3000 (1:1) | 600, 900, 1200 |
| Gallery — `walking-pose`, `rear-view` | 2667×4000 (2:3) | 600, 1000, 1500 |
| Fabric swatch thumbnail | 1200×1200 (1:1) | 240, 480 |
| Environment backdrop | 3840×2160 (16:9) | 960, 1920 |

Delivery tiers correspond to `srcset` widths consumed by the responsive breakpoints in the architecture's Responsive Behavior (§12 of that doc). Every image asset ships all listed tiers — no asset ships a single fixed size.

---

## 9. Video Resolutions

| Asset class | Resolution | Frame rate | Duration |
|---|---|---|---|
| Gesture clips (9) | 1200×1600 (3:4) | 30fps | 1.5–2.5s |

No audio track on any clip. No video asset exceeds 1200px on its long edge — the stage viewport never needs to render motion video larger than its own delivery footprint, and upscaling is handled by the browser, not the source file. Gesture clips are now the section's only video asset class — see §7 for why the idle/resting state does not need one.

---

## 10. Compression

| Format | Use | Setting |
|---|---|---|
| WebP | Primary delivery format for all stills | Quality 82 (sequence stills, gallery), Quality 90 (swatches) |
| AVIF | Next-gen delivery tier, served via `<picture>` ahead of WebP | Quality ≈50 (CRF-equivalent) |
| WebM (VP9) | Primary delivery format for all video | Two-pass, CRF 32 |
| MP4 (H.264) | Fallback delivery format for all video | CRF 23, `+faststart` |

### File size budgets (largest delivery tier, per asset)

| Asset | Budget |
|---|---|
| Sequence still (1800w) | ≤180 KB |
| Gallery image (largest tier) | ≤250 KB |
| Fabric swatch (480w) | ≤25 KB |
| Environment backdrop (1920w) | ≤220 KB |
| Gesture clip | ≤1.2 MB |

Any export exceeding its budget is re-compressed before delivery, not shipped over-budget — these numbers are load-bearing for the architecture's Performance Strategy (§11 of that doc) and are not negotiable per-asset.

---

## 11. Naming Conventions

**Superseded by [asset-folder-architecture.md](./asset-folder-architecture.md) §3.** The flat, fully-qualified naming pattern below was correct for the 9-fabric pilot; at enterprise scale the asset-folder-architecture document refines this to path-qualified filenames (folder hierarchy carries the fabric ID/slug, filenames carry only what the path doesn't). Tier suffixes, codec extensions, and ID/slug formats below are unchanged and still authoritative.

All filenames are lowercase, hyphen-separated, ASCII only. Fabric ID and slug, camera code, gesture, environment slug, and gallery slug are the only permitted tokens — never free-text names.

| Asset class | Pattern | Example |
|---|---|---|
| Sequence still | `{fabricId}-{fabricSlug}--camera-{cameraCode}@{tier}.webp` | `02-wine-embossed-satin--camera-front@1200.webp` |
| Gesture clip | `{fabricId}-{fabricSlug}--gesture.webm` / `.mp4` | `02-wine-embossed-satin--gesture.webm` |
| Gallery image | `{fabricId}-{fabricSlug}--gallery-{outputSlug}@{tier}.webp` | `02-wine-embossed-satin--gallery-hero-shot@1920.webp` |
| Fabric swatch | `{fabricId}-{fabricSlug}--swatch@{tier}.webp` | `02-wine-embossed-satin--swatch@480.webp` |
| Environment backdrop | `env--{environmentSlug}@{tier}.webp` | `env--silk@1920.webp` |
| AVIF variant | same pattern, `.avif` extension in place of `.webp` | `02-wine-embossed-satin--camera-front@1200.avif` |

`@{tier}` is always the pixel width from §8. No other suffix, version number, or free-text qualifier is permitted in a delivery filename. Any rework supersedes the existing file at the same name — it is not suffixed `-v2`, `-final`, or similar; version history lives in source control, not the filename.

---

## 12. Folder Hierarchy

**Superseded by [asset-folder-architecture.md](./asset-folder-architecture.md) §1.** The structure below was correct for the 9-fabric pilot but does not scale past a few dozen fabrics. The asset-folder-architecture document is the authoritative folder structure going forward, designed for 500+ fabrics, multiple models, and multiple garments from day one. Left below for historical reference only.

```
assets/
├── images/
│   └── photoshoot/
│       ├── sequences/
│       │   └── {fabricId}-{fabricSlug}/
│       │       └── {fabricId}-{fabricSlug}--camera-{cameraCode}@{tier}.webp   (× 5 codes × 4 tiers)
│       ├── gallery/
│       │   └── {fabricId}-{fabricSlug}/
│       │       └── {fabricId}-{fabricSlug}--gallery-{outputSlug}@{tier}.webp  (× 8 outputs × tiers)
│       ├── swatches/
│       │   └── {fabricId}-{fabricSlug}--swatch@{tier}.webp                    (× 2 tiers)
│       └── environments/
│           └── env--{environmentSlug}@{tier}.webp                             (× 2 tiers)
└── video/
    └── photoshoot/
        ├── gestures/
        │   └── {fabricId}-{fabricSlug}--gesture.{webm,mp4}
        └── idle/
            └── idle--{environmentSlug}.{webm,mp4}
```

`assets/video/` does not yet exist in the repository and must be created as part of this production pass — it sits alongside the existing `assets/images/`, `assets/icons/`, and `assets/fonts/` folders described in the project README. AVIF variants live beside their WebP counterparts in the same folder, same name, different extension — no separate `avif/` tree.

---

## 13. Export Formats

| Stage | Format | Where it lives |
|---|---|---|
| Master/source render or capture | Lossless (TIFF/PNG/PSD) or raw video master | **Not committed to this repository.** Held in the production team's asset management system (shared drive/DAM), referenced by asset ID, not by git path |
| Web delivery — stills | WebP (primary) + AVIF (next-gen tier) | `assets/{textures,backgrounds,campaigns,thumbnails}/...` depending on asset type — per [asset-folder-architecture.md](./asset-folder-architecture.md) §1, the authoritative folder structure (§12 below is historical and no longer the live path scheme) |
| Web delivery — motion | WebM/VP9 (primary) + MP4/H.264 (fallback) | `assets/videos/campaigns/...` — per [asset-folder-architecture.md](./asset-folder-architecture.md) §1 |
| Fabric/environment reference sheets | PDF or flat image, one per fabric and per environment | Production records, not committed to repo |

Only optimized web-delivery exports are committed to the repository. Masters are never committed — they are large, not consumed by the build, and bloat repo size and clone time.

---

## 14. Optimization Guidelines

- Every still ships all tiers listed in §8 and is consumed via `srcset`/`sizes`, never a single fixed-resolution `<img>`.
- Only the active camera angle's sequence-still set (5 fabrics-worth at most — current + likely-next on hover) is held in memory at once; other fabrics' sequence sets load on selection, not upfront.
- Gallery images load only when `GalleryReveal` mounts (post-Generate) — never preloaded with the initial section bundle.
- Gesture clips (the section's only video asset class, §7) are muted and `playsinline`, and only fetched once their fabric is actually selected — never preloaded for all nine fabrics upfront.
- `decoding="async"` and `loading="lazy"` apply to every image below the fold or outside the currently active fabric/camera selection.
- AVIF is offered first via `<picture>` with WebP fallback; no asset ships AVIF without an accompanying WebP of the same content.
- No asset class in this document may be re-encoded at a different codec/quality setting than specified in §10 without updating this document first — quality settings here were chosen to hit the §10 file-size budgets at acceptable visual fidelity, not arbitrarily.
- **Off-screen pause:** all ambient motion in the section — the CSS breathing transform on the resting-state still (§7), the weave-transition particle layer, the background mesh-blob/ambient-sweep loops — pauses the moment `PhotoshootSection` leaves the viewport entirely (not just the 40%-visibility "Awakened" threshold used to start it). A visitor who scrolls three sections further down the page should not leave any of this still animating in the background.

---

## 15. Production Order

Asset categories are produced in this order — each step's output is required input for the next, so steps are not parallelized out of order:

1. Model identity sheet (§1) — locked and signed off.
2. Garment tech-pack (§2) — locked and signed off.
3. Six environment backdrop plates + lighting setups (§4).
4. Nine fabric reference swatches, color-matched (§3).
5. Forty-five sequence stills — all 5 camera angles × 9 fabrics (§6, §8).
6. Nine fabric swatch thumbnails, cropped from the same reference material as step 4 (§3, §8).
7. Nine gesture clips, front-camera only (§7, §9). The idle/resting state requires no separate production step — it reuses the front-camera still from step 5.
8. Seventy-two gallery images — all 8 outputs × 9 fabrics (§5, §8).
9. Compression + tiered export pass across the full set (§9, §10).
10. §16 QA pass on the complete 141-asset set.

---

## 16. QA & Acceptance Checklist

A fabric's asset set does not enter the repository until every item below passes:

**Continuity**
- [ ] Model face, hair, makeup, and skin retouch match the identity sheet (§1) exactly across all 15 of this fabric's assets
- [ ] Garment silhouette (length, fit, sleeve, neckline) matches the tech-pack (§2) exactly — pixel-comparable against another fabric's same-camera-angle still
- [ ] Fabric color/pattern matches the locked reference swatch (§3) under the environment's lighting

**Technical**
- [ ] All required tiers present per §8/§9 (no missing width variant)
- [ ] Every file under its §10 size budget at the largest tier
- [ ] WebP + AVIF pair present for every still; WebM + MP4 pair present for every clip
- [ ] Filename matches §11 pattern exactly — no typos, no extra qualifiers
- [ ] File located at the correct §12 path

**Motion**
- [ ] Gesture clip starts and ends on the model's neutral idle pose with no visible pop/cut

**Visual QA**
- [ ] No visible compression artifacts at 100% zoom on the largest delivery tier
- [ ] No banding in gradient/backdrop areas
- [ ] Backdrop and lighting match the fabric's assigned environment (§4) exactly

Only after all checkboxes pass for a fabric's full 15-asset set is that fabric marked production-complete and eligible for component integration per [implementation-roadmap.md](./implementation-roadmap.md).
