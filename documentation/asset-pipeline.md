# Asset Pipeline

**Status: Authored 2026-07-17.** Which script feeds which folder, and the one manual step.

## The rule

PNG masters live under `assets/` and are **never** shipped, modified, or deleted.
Only WebP derivatives (Sharp, quality 92, effort 6) reach the browser.

## Scripts → folders

| Script (`npm run …`) | Reads | Writes | Consumed by |
|---|---|---|---|
| `optimize-images` | `assets/images/**/*.png` | `assets/images-webp/**` | ⚠️ nothing directly — see the manual step |
| `convert-showcase-images` | `assets/images/AI Model Photoshoot Main Website/` | `…Main Website WebP/` | imported by `PhotoshootHeroSection.jsx` (bundled, hashed) |
| `convert-fabric-images` | `assets/images/fabrics/` | `assets/images/fabrics-webp/` | `photoshootData.js` via `import.meta.glob` (bundled, hashed) |
| `convert-ai-search-images` | `assets/ai-search-images/` | `assets/ai-search-images-webp/` | `imageSearchData.js` via `import.meta.glob` (bundled, hashed) |

## ⚠️ The manual step (gallery images)

The 108 studio gallery images are **not** bundled — they are fetched at runtime by URL
from `public/assets/images-webp/{Fabric Name}/{shot}.webp`, resolved by
`src/utilities/resolveAssetPath.js` (the only file that knows the folders' inconsistent
casing/typos — never build these paths anywhere else).

`optimize-images` outputs to `assets/images-webp/`, but the site serves from
`public/assets/images-webp/`. After (re)running it for gallery fabrics, **copy the
regenerated fabric folders from `assets/images-webp/` into `public/assets/images-webp/`
manually**, keeping folder names byte-identical (the resolver's maps depend on them).

Adding a new fabric = add its 12 shots to `assets/images/{Fabric}/` → run
`optimize-images` → copy to `public/` → register the fabric in `photoshootData.js`
and its name quirks (if any) in `resolveAssetPath.js`.

## Audio

`sam_audio.mp3` master in `assets/audio/`; served copy in `public/assets/audio/` —
same manual-copy rule if it's ever replaced.

## Brand assets

`public/favicon.svg` is the source of the brand mark. The PNG set (`favicon-32/192/512`,
`apple-touch-icon`) and `public/og/og-default.jpg` were generated with Sharp from the
same design (2026-07-17); regenerate the same way if the mark changes.
