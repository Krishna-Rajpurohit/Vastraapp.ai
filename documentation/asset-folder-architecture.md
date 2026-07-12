# Asset Folder Architecture

**Status: FINAL. This is the complete, enterprise-scale asset structure for VastraApp.ai.** It supersedes the folder hierarchy in [asset-production-bible.md](./asset-production-bible.md) §12, which was scoped to a 9-fabric pilot. Everything else in that document — resolutions, compression, naming of individual fields, QA checklist — remains valid; only *where assets live* and *how they're identified* changes here, to support a catalogue that grows from 9 fabrics to 500+ without restructuring.

This document is written for the system Vastra becomes, not the system it is today. The pilot's 1 model, 1 garment, 9 fabrics, 6 environments occupy a small corner of this structure — the structure itself does not change shape as those numbers grow.

---

## 0. Governing Principle

**No asset is ever identified, addressed, or referenced by a name that can change.** Every model, garment, fabric, and environment gets a permanent numeric ID at creation. Slugs are derived once and frozen. Display names live in a content layer and can be edited freely without touching a single file path. This is what makes 9-to-500+ a non-event: growth is purely additive, never a renumbering or a rename.

---

## 1. Complete Folder Architecture

```
assets/
├── model/
│   └── {modelId}-{modelSlug}/
│       ├── reference/
│       │   └── v{n}/
│       │       ├── front@1200.webp
│       │       ├── three-quarter@1200.webp
│       │       ├── profile@1200.webp
│       │       └── manifest.json
│       └── registry.json
│
├── garments/
│   └── {garmentId}-{garmentSlug}/
│       ├── techpack/
│       │   └── v{n}/
│       │       ├── flat-sketch@1200.webp
│       │       └── manifest.json
│       └── registry.json
│
├── textures/
│   └── fabrics/
│       └── {categorySlug}/
│           └── {fabricId}-{fabricSlug}/
│               ├── swatch@240.webp
│               ├── swatch@480.webp
│               └── registry.json
│
├── backgrounds/
│   └── environments/
│       └── {environmentId}-{environmentSlug}/
│           ├── registry.json
│           └── v{n}/
│               ├── backdrop@960.webp
│               ├── backdrop@1920.webp
│               └── manifest.json
│
├── campaigns/
│   └── {categorySlug}/
│       └── {fabricId}-{fabricSlug}/
│           ├── registry.json
│           └── v{n}/
│               ├── sequences/
│               │   ├── camera-front@480.webp … @1800.webp
│               │   ├── camera-45@480.webp … @1800.webp
│               │   ├── camera-side@480.webp … @1800.webp
│               │   ├── camera-back@480.webp … @1800.webp
│               │   └── camera-closeup@480.webp … @1800.webp
│               ├── gallery/
│               │   ├── hero-shot@1920.webp
│               │   ├── editorial@1350.webp
│               │   ├── lifestyle@1350.webp
│               │   ├── marketplace@1200.webp
│               │   ├── instagram-portrait@1350.webp
│               │   ├── detail-closeup@1200.webp
│               │   ├── walking-pose@1500.webp
│               │   └── rear-view@1500.webp
│               └── manifest.json
│
├── videos/
│   └── campaigns/
│       └── {categorySlug}/
│           └── {fabricId}-{fabricSlug}/
│               ├── registry.json
│               └── v{n}/
│                   ├── gesture.webm
│                   ├── gesture.mp4
│                   └── manifest.json
│
├── thumbnails/
│   └── fabrics/
│       └── {categorySlug}/
│           └── {fabricId}-{fabricSlug}--thumb@240.webp
│
├── animations/
│   └── ui/
│       └── {animationSlug}.json
│
├── icons/                  (existing — unchanged)
└── fonts/                  (existing — unchanged)
```

### Why each top-level domain exists

| Folder | Holds | Does not hold |
|---|---|---|
| `model/` | Locked identity reference for each model | Any fabric- or garment-specific render |
| `garments/` | Locked silhouette/tech-pack reference for each garment | Fabric renders — a garment's techpack is fabric-agnostic |
| `textures/` | Raw fabric material reference (swatch only) | Anything with the model in it |
| `backgrounds/` | Environment backdrop plates, independent of any fabric | Fabric- or model-specific compositing |
| `campaigns/` | Every rendered output that combines model + garment + fabric + environment — both the live-stage sequences and the marketing gallery | Raw textures, raw backdrops |
| `videos/` | Fabric-keyed gesture clips — the section's only video asset class (per asset-production-bible §7, the resting/breathing state reuses a sequence still with a CSS transform, not a video loop) | Stills of any kind, environment-keyed motion |
| `thumbnails/` | A flat, denormalized, fast-loading index for catalog/admin UI at scale | Anything treated as source of truth — fully regenerable from `textures/` |
| `animations/` | Vector/Lottie-style UI motion exports (checkmark pop, particle definitions) | Baked photographic/video clips — those live in `videos/` |

---

## 2. ID & Registry Scheme

| Entity | ID width | Capacity | Example |
|---|---|---|---|
| Model | 4-digit | 9,999 | `0001-indian-female-studio-default` |
| Garment | 4-digit | 9,999 | `0001-straight-kurti-calf-length` |
| Fabric | 4-digit | 9,999 | `0042-emerald-garden-print` |
| Environment | 2-digit | 99 | `03-wedding-collection` |

Fabric IDs are global and sequential at assignment time — never reused, never re-sorted, never reassigned by category. A fabric retains its ID for life, even if retired. The 9 pilot fabrics carry IDs `0001`–`0009`, zero-padded extensions of the original two-digit scheme in the asset-production-bible — no renumbering occurred, the scheme simply grew a digit:

| Old ID (production bible) | New ID | Category |
|---|---|---|
| 01 | `0001` | Cotton |
| 02 | `0002` | Silk |
| 03 | `0003` | Silk |
| 04 | `0004` | Wedding Collection |
| 05 | `0005` | Wedding Collection |
| 06 | `0006` | Floral |
| 07 | `0007` | Floral |
| 08 | `0008` | Office Collection |
| 09 | `0009` | Casual |

Category is a separate, smaller, closed-but-extensible enum (currently 6, expect dozens at full scale) — it determines *folder placement*, not *identity*. A fabric's ID never encodes its category, so recategorizing a fabric later (rare, but possible) means moving one folder, not renumbering anything.

**Tension with §0, made explicit rather than left implicit:** §0 promises no asset is ever identified by something that can change, but a category-first path *is* something that can change — recategorization moves the folder. That promise holds fully for every in-app consumer, because §0's other rule (no code constructs a path from anything but the registry) means the app always resolves through the current registry entry and never notices a folder moved. It does **not** hold for anything outside this system that hardcoded a direct path — an external marketing email, a third-party catalog feed, a cached CDN edge — since those don't consult the registry. Recategorization is rare enough that this is an accepted, named tradeoff, not a flaw to design around: when it happens, treat it like a version bump for caching purposes (§5) even though it isn't one mechanically, and expect any external direct link to that fabric's assets to need updating.

**Two-tier file rule, firm and unambiguous (resolves an earlier draft's loose "registry.json or manifest.json" phrasing):** every versioned entity — model, garment, fabric campaign, fabric video, environment — owns exactly two kinds of file, never one standing in for the other:

- **`registry.json`** lives once, at the entity root, *above* any `v{n}` folders. It holds id, slug (frozen at creation), display name (editable), category, status (`draft` / `in-qa` / `approved` / `retired`), the `"current"` version pointer, and creation/approval dates. This is the file frontend-blueprint.md §6's resolver utility reads first to find which version is active.
- **`manifest.json`** lives once per `v{n}` folder. It holds that specific version's own metadata: checksums, QA status, `changeType` (§5), and asset-specific notes. It never holds a `"current"` pointer — that's the registry's job, one level up.

Fabric texture swatches (`textures/fabrics/`) are the one exception with no `v{n}` segments — a swatch reference is corrected in place via a new production batch, not versioned, so it carries only `registry.json` (per §1's tree) with no separate per-version manifest.

**No code anywhere resolves an asset by constructing a path from a display name.** Paths are always resolved by ID through the registry.

---

## 3. Naming Rules

1. All folder and file names: lowercase, hyphen-separated, ASCII only.
2. IDs are fixed-width and zero-padded per §2 — never variable-width.
3. Slugs are generated once at creation and frozen permanently. Renaming a fabric's display name is a `registry.json` edit, never a folder rename.
4. **Filenames encode only what the folder path does not already encode.** Inside `campaigns/silk/0002-wine-embossed-satin/v1/sequences/`, the file is `camera-front@1200.webp` — not `0002-wine-embossed-satin--camera-front@1200.webp`, because the path already says which fabric this is. (This refines the flatter, fully-qualified filenames used in the original 9-fabric pilot — appropriate at 9 items, unworkable at 500+ where redundant fabric-id-and-slug prefixes on every one of tens of thousands of files add no information and only add length.)
5. The one exception is `thumbnails/`, which is intentionally flat (§1) — there, the filename carries the full `{fabricId}-{fabricSlug}--thumb@{tier}.webp` qualifier because there is no parent folder providing context.
6. `@{tier}` width suffixes and codec extensions follow the conventions already locked in asset-production-bible.md §8–§11 — unchanged by this document.

---

## 4. Folder Rules

1. Every leaf asset folder (a specific fabric's campaign version, an environment's version, a model's reference version) is self-contained and owns exactly one `manifest.json`; every entity root one level above those version folders owns exactly one `registry.json` (§2's two-tier rule). Neither file is optional and neither substitutes for the other.
2. Category folders are a closed enum at any point in time, but the enum is extensible — adding a category is a new sibling folder, never a rename or merge of existing ones.
3. **Maximum 150 immediate children per directory.** This is a hard ceiling for browsability, filesystem performance, and CDN listing performance. At 500 fabrics across 6 categories that's ~80/category — comfortable. If any single category exceeds 150 fabrics, it sub-shards alphabetically by slug (`{categorySlug}/a-m/`, `{categorySlug}/n-z/}`) — this rule is defined now specifically so it never needs retrofitting under real growth.
4. `thumbnails/` is a cache, not a source of truth. It is fully regenerable from `textures/fabrics/.../swatch@*.webp` at any time and may be deleted and rebuilt without data loss.
5. Nothing under `assets/` is a master/source file. Per asset-production-bible.md §13, masters live outside this repository; everything committed here is an optimized delivery export.

---

## 5. Versioning

1. Every `campaigns/`, `videos/campaigns/`, `backgrounds/environments/`, `model/reference/`, and `garments/techpack/` leaf carries a version segment, `v{n}` — starting at `v1`. A re-shoot, re-render, or correction always creates a new version folder; it never overwrites a prior version in place. (`textures/fabrics/` is the sole exception — see §2's two-tier file rule for why swatches aren't versioned.)
2. The owning `registry.json` (one directory above the version folders, per §2's two-tier rule) declares a `"current"` field naming the active version. Production code resolves "the fabric's current campaign" through this field — never by assuming the highest-numbered folder is active, since a rollback may pin an older version deliberately.
3. **No filesystem symlinks anywhere in this structure.** Windows compatibility and git's poor cross-platform symlink handling rule them out entirely. "Current version" is always a manifest pointer.
4. Superseded versions are retained, not deleted, until explicitly archived out of the active repo — they are the rollback and audit trail.
5. Every version bump records a `changeType` in its manifest: `correction` (color/retouch fix, same pose/camera) or `reshoot` (new pose, camera, or lighting). This distinction is explicit data, never inferred from the version number.
6. A model identity refresh or garment silhouette update is itself a new version under `model/{id}/reference/v{n}` or `garments/{id}/techpack/v{n}`. Existing fabric campaigns are unaffected until their own manifest is deliberately re-pointed — model/garment updates do not cascade automatically.

---

## 6. Future Scalability — Supporting 500+ Fabrics

- **Headroom:** the 4-digit fabric ID supports 9,999 fabrics without any scheme change — 500 is 5% of capacity.
- **Category-first partitioning** keeps every directory listing inside §4's 150-child ceiling at the 500-fabric mark, and the alphabetic sub-sharding rule absorbs growth well beyond that without a second design pass.
- **New models and garments are additive,** not disruptive: a second model (different ethnicity, body type) or a second garment (saree, lehenga, western wear) gets its own `{modelId}-{slug}` or `{garmentId}-{slug}` folder. Existing fabric campaigns are addressed by fabric ID alone today because v1 has exactly one model and one garment; the campaign manifest schema already carries `modelId` and `garmentId` fields (defaulted to `0001`/`0001` today) so multi-model/multi-garment campaigns require zero structural migration when that day comes — only new manifest values.
- **Bulk production readiness:** a future automated rendering pipeline (batch-generating campaigns for hundreds of fabrics at once) writes into this exact structure using the same manifest schema as today's manual production. Manual (9 fabrics) and automated (500+) production are structurally identical — scale is a volume change, not a format change.
- **CDN/object-storage migration path:** because every asset is addressed by ID through a manifest/registry rather than a hardcoded path, this entire tree can move from the git repo to object storage (S3, Cloudinary, or similar) with folder paths becoming storage keys 1:1. That migration is a future infrastructure decision, not designed here — this document only guarantees the folder structure won't need to change shape when it happens.
- **Thumbnails stay flat on purpose:** an admin/catalog UI listing 500+ fabrics needs one fast, flat directory to page through, not a deep traversal of `campaigns/{category}/{fabric}/v{n}/`. `thumbnails/` is that index, and it scales by simply growing in file count, never in structural depth.

---

## 7. Relationship to Other Documents

- [asset-production-bible.md](./asset-production-bible.md) remains authoritative for resolutions, aspect ratios, compression settings, and the per-asset QA checklist. Its §12 folder hierarchy and §11 flat-filename convention are superseded by this document.
- [photo-direction-guide.md](./photo-direction-guide.md) remains authoritative for the creative direction of everything that lands in `campaigns/.../gallery/`.
- [ai-model-photoshoot-architecture.md](./ai-model-photoshoot-architecture.md) remains authoritative for how `ModelViewport` and the rest of the section consume these assets at runtime — this document only governs where they live and how they're identified.

**A naming note to prevent confusion:** "campaign" is used in two related but different scopes across this document chain. Here, `campaigns/` (and the term "campaign" generally) means the *entire* production-and-asset-management bundle for one fabric — sequences and gallery together. In the UI and in the original creative brief, "campaign" is used more loosely for what the `GalleryReveal` component shows — the 8-image marketing set alone, a subset of a campaign in this document's sense. When in doubt: this document's `campaigns/` folder is the superset, the on-screen Gallery is the `gallery/` subfolder within it.
