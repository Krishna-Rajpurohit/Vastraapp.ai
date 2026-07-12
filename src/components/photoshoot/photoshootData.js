// eager + ?url → a { path: hashedUrl } map at build time, generated from
// assets/images/fabrics-webp/ (npm run convert-fabric-images). Mirrors the
// WEBP_MODULES pattern in imageSearchData.js.
const THUMB_MODULES = import.meta.glob(
  '../../../assets/images/fabrics-webp/*.webp',
  { eager: true, query: '?url', import: 'default' }
)

const THUMB_BY_STEM = Object.fromEntries(
  Object.entries(THUMB_MODULES).map(([path, url]) => [
    path.split('/').pop().replace(/\.webp$/, ''),
    url,
  ])
)

/** URL of a fabric's preview WebP, or null if not yet converted. */
export function fabricThumbUrl(fabric) {
  return THUMB_BY_STEM[fabric.thumbStem] ?? null
}

// thumbStem: exact filename stem (no extension) inside assets/images/fabrics/
// and assets/images/fabrics-webp/ — kept separate from `slug` because the
// source PNGs carry their own casing/typos (e.g. "Brush" vs "Blush",
// "Garde" vs "Garden") that must be preserved to resolve on disk, matching
// the precedent in resolveAssetPath.js's FOLDER map.
export const FABRICS = [
  { id: '0001', slug: 'ivory-handloom-cotton', name: 'Ivory Handloom Cotton', category: 'Cotton', categorySlug: 'cotton', thumbStem: 'Ivory Handloom Cotton_fabric' },
  { id: '0002', slug: 'wine-embossed-satin', name: 'Wine Embossed Satin', category: 'Silk', categorySlug: 'silk', thumbStem: 'Wine Embossed Satin_fabric' },
  { id: '0003', slug: 'midnight-navy-silk', name: 'Midnight Navy Silk', category: 'Silk', categorySlug: 'silk', thumbStem: 'Midnight Navy Silk_fabric' },
  { id: '0004', slug: 'noir-zari-brocade', name: 'Noir Zari Brocade', category: 'Wedding Collection', categorySlug: 'wedding-collection', thumbStem: 'Noir Zari Brocade_fabric' },
  { id: '0005', slug: 'champagne-gold-silk', name: 'Champagne Gold Silk', category: 'Wedding Collection', categorySlug: 'wedding-collection', thumbStem: 'Champagne Gold Silk_fabric' },
  { id: '0006', slug: 'blush-botanical-print', name: 'Blush Botanical Print', category: 'Floral', categorySlug: 'floral', thumbStem: 'Brush Botanical Print_fabric' },
  { id: '0007', slug: 'emerald-garden-print', name: 'Emerald Garden Print', category: 'Floral', categorySlug: 'floral', thumbStem: 'Emerald Garde Print_fabric' },
  { id: '0008', slug: 'charcoal-tailored-weave', name: 'Charcoal Tailored Weave', category: 'Office Collection', categorySlug: 'office-collection', thumbStem: 'Charcoal Tailored Weave_fabric' },
  { id: '0009', slug: 'dove-grey-everyday-cotton', name: 'Dove Grey Everyday Cotton', category: 'Casual', categorySlug: 'casual', thumbStem: 'Dove Grey Everyday Cotton_fabric' },
]

// 'rear-view' removed — no asset ever existed for it, so it always rendered
// as an empty placeholder card. 7 shot types now, 4-up top row / 3 centered.
export const GALLERY_TYPES = [
  { id: 'hero-shot', label: 'Hero Shot' },
  { id: 'lifestyle', label: 'Lifestyle' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'instagram-portrait', label: 'Instagram Portrait' },
  { id: 'detail-closeup', label: 'Detail Close-up' },
  { id: 'walking-pose', label: 'Walking Pose' },
]

export const CAMERA_PRESETS = [
  { code: 'front', label: 'Front', intent: 'Default, full figure' },
  { code: '45', label: '45°', intent: 'Three-quarter, shows drape and silhouette depth' },
  { code: 'side', label: 'Side', intent: 'Profile, shows garment fall and movement' },
  { code: 'back', label: 'Back', intent: 'Back detailing, neckline-back, pattern continuity' },
  { code: 'closeup', label: 'Close-up', intent: 'Fabric texture and embroidery detail, chest-height crop' },
]

// architecture.md §8 / motion-design-bible.md §7.
// Each stage owns its checklist items and per-item stagger (ms).
// Totals approximate the named per-stage durations in architecture §8:
//   stage 1 ~700ms · stage 2 ~550ms · stage 3 ~700ms · stage 4 ~900ms · stage 5 ~750ms
// formula: (items.length - 1) * stagger + DURATION_QUICK(300) + DURATION_INSTANT(150)
export const FULL_CONSOLE_STAGES = [
  {
    id: 'analyzing-garment',
    label: 'Analyzing Garment',
    items: ['Fabric Pattern', 'Color Palette', 'Garment Type', 'Sleeve Style', 'Neckline'],
    stagger: 80,
  },
  {
    id: 'choosing-model',
    label: 'Choosing AI Model',
    items: ['Indian Female', 'Commercial Styling', 'Fashion Pose Selection'],
    stagger: 80,
  },
  {
    id: 'designing-studio',
    label: 'Designing Studio',
    items: ['Studio Lighting', 'Background', 'Camera Position', 'Mood Selection'],
    stagger: 80,
  },
  {
    id: 'creating-assets',
    label: 'Creating Marketing Assets',
    items: ['Hero Banner', 'Lifestyle Campaign', 'Editorial Shoot', 'Marketplace Images', 'Instagram Content', 'Product Catalogue'],
    stagger: 100,
  },
  {
    id: 'rendering-campaign',
    label: 'Rendering Final Campaign',
    items: [],
    stagger: 0,
    isProgressStage: true,
  },
]

// architecture §8: abbreviated one-stage sequence for repeat Generate clicks
// within the same session (~1.2s total visual duration).
export const ABBREVIATED_CONSOLE_STAGE = {
  id: 'updating-campaign',
  label: 'Updating Campaign',
  items: ['Fabric', 'Studio', 'Assets'],
  stagger: 120,
}
