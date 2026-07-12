/**
 * AI Image Search — real catalog data + continuous-loop script.
 *
 * Product images: every WebP inside assets/ai-search-images-webp/ (generated
 * from assets/ai-search-images/*.png by `npm run convert-ai-search-images`)
 * is picked up here by filename stem and bundled by Vite. Source photos are
 * plain numbered files (1.png … 19.png); each PRODUCTS entry's `image` field
 * is the stem that identifies its real photo (mapped once, by the product
 * code embroidered on the garment in the source photo itself).
 */

// eager + ?url → a { path: hashedUrl } map at build time; empty when the
// folder has no WebP files yet.
const WEBP_MODULES = import.meta.glob(
  '../../../assets/ai-search-images-webp/*.webp',
  { eager: true, query: '?url', import: 'default' }
)

const WEBP_BY_STEM = Object.fromEntries(
  Object.entries(WEBP_MODULES).map(([path, url]) => [
    path.split('/').pop().replace(/\.webp$/, ''),
    url,
  ])
)

/** URL of the optimized WebP for an image stem, or null. */
export function imageFor(stem) {
  return WEBP_BY_STEM[stem] ?? null
}

// ── Colors ────────────────────────────────────────────────────────────────
// Swatch hexes tuned to read as fabric, not UI chrome, on both themes.
export const COLOR_HEX = {
  Blue:     '#4A6FA5',
  Wine:     '#722F37',
  Ivory:    '#EDE4CE',
  Emerald:  '#2E6B4F',
  Grey:     '#8A8A8A',
  Charcoal: '#3A3A3A',
  Blush:    '#DCA6AA',
  Lavender: '#9B8BAE',
  SkyBlue:  '#A9C1D9',
  Olive:    '#707B47',
}

// ── Real catalog (19 garments) ───────────────────────────────────────────
// silhouette: fallback illustration drawn only if a product's WebP is missing.
// tint: the fallback/backdrop color — matched to each garment's real photo.
// image: the assets/ai-search-images-webp/ filename stem for this product.
export const PRODUCTS = {
  'krishna-classic-kurti': {
    name: 'Krishna Classic Kurti', code: 'KR-1001', image: '2',
    silhouette: 'kurti', tint: 'Blue',
    colors: ['Blue', 'Ivory', 'Wine'], sizes: ['S', 'M', 'L', 'XL'], stock: '128 Pieces',
  },
  'janvi-floral-kurti': {
    name: 'Janvi Floral Kurti', code: 'JV-1002', image: '3',
    silhouette: 'kurti', tint: 'Blush',
    colors: ['Blush', 'Ivory', 'Emerald'], sizes: ['S', 'M', 'L'], stock: '312 Pieces',
  },
  'bhoomika-heritage-kurti': {
    name: 'Bhoomika Heritage Kurti', code: 'BK-1003', image: '19',
    silhouette: 'kurti', tint: 'Emerald',
    colors: ['Emerald', 'Charcoal', 'Ivory'], sizes: ['S', 'M', 'L', 'XL'], stock: '96 Pieces',
  },
  'suraj-linen-kurti': {
    name: 'Suraj Linen Kurti', code: 'SJ-1004', image: '18',
    silhouette: 'kurti', tint: 'Ivory',
    colors: ['Ivory', 'Grey', 'Charcoal'], sizes: ['M', 'L', 'XL'], stock: '256 Pieces',
  },
  'aarav-indigo-kurti': {
    name: 'Aarav Indigo Kurti', code: 'AR-1005', image: '17',
    silhouette: 'kurti', tint: 'Blue',
    colors: ['Blue', 'Charcoal', 'Grey'], sizes: ['M', 'L', 'XL'], stock: '184 Pieces',
  },
  'kavya-grace-kurti': {
    name: 'Kavya Grace Kurti', code: 'KV-1006', image: '16',
    silhouette: 'kurti', tint: 'Wine',
    colors: ['Wine', 'Blush', 'Ivory'], sizes: ['S', 'M', 'L', 'XL'], stock: '68 Pieces',
  },
  'anaya-celebration-kurti': {
    name: 'Anaya Celebration Kurti', code: 'AN-1007', image: '15',
    silhouette: 'kurti', tint: 'Ivory',
    colors: ['Ivory', 'Wine', 'Emerald'], sizes: ['S', 'M', 'L'], stock: '24 Pieces',
  },
  'riya-bloom-kurti': {
    name: 'Riya Bloom Kurti', code: 'RI-1008', image: '14',
    silhouette: 'kurti', tint: 'Lavender',
    colors: ['Lavender', 'Blush', 'Ivory'], sizes: ['S', 'M', 'L'], stock: '146 Pieces',
  },
  'meera-classic-kurti': {
    name: 'Meera Classic Kurti', code: 'MR-1009', image: '13',
    silhouette: 'kurti', tint: 'Ivory',
    colors: ['Ivory', 'Blue', 'Grey'], sizes: ['S', 'M', 'L', 'XL'], stock: '212 Pieces',
  },
  'dev-urban-kurti': {
    name: 'Dev Urban Kurti', code: 'DV-1010', image: '12',
    silhouette: 'kurti', tint: 'Grey',
    colors: ['Grey', 'Charcoal', 'Blue'], sizes: ['M', 'L', 'XL'], stock: '328 Pieces',
  },
  'ishita-aura-kurti': {
    name: 'Ishita Aura Kurti', code: 'IS-1011', image: '11',
    silhouette: 'kurti', tint: 'SkyBlue',
    colors: ['SkyBlue', 'Ivory', 'Grey'], sizes: ['S', 'M', 'L'], stock: '154 Pieces',
  },
  'niharika-royale-kurti': {
    name: 'Niharika Royale Kurti', code: 'NH-1012', image: '10',
    silhouette: 'kurti', tint: 'Wine',
    colors: ['Wine', 'Ivory', 'Charcoal'], sizes: ['S', 'M', 'L', 'XL'], stock: '58 Pieces',
  },
  'prisha-garden-kurti': {
    name: 'Prisha Garden Kurti', code: 'PR-1013', image: '9',
    silhouette: 'kurti', tint: 'Emerald',
    colors: ['Emerald', 'Blush', 'Ivory'], sizes: ['S', 'M', 'L'], stock: '178 Pieces',
  },
  'shreya-elegance-kurti': {
    name: 'Shreya Elegance Kurti', code: 'SH-1014', image: '8',
    silhouette: 'kurti', tint: 'Charcoal',
    colors: ['Charcoal', 'Wine', 'Ivory'], sizes: ['S', 'M', 'L', 'XL'], stock: '88 Pieces',
  },
  'tanvi-pearl-kurti': {
    name: 'Tanvi Pearl Kurti', code: 'TN-1015', image: '7',
    silhouette: 'kurti', tint: 'Ivory',
    colors: ['Ivory', 'Grey', 'Blush'], sizes: ['S', 'M', 'L', 'XL'], stock: '232 Pieces',
  },
  'sanvi-heritage-kurti': {
    name: 'Sanvi Heritage Kurti', code: 'SV-1016', image: '6',
    silhouette: 'kurti', tint: 'Emerald',
    colors: ['Emerald', 'Wine', 'Ivory'], sizes: ['M', 'L', 'XL'], stock: '116 Pieces',
  },
  'akshara-luxe-kurti': {
    name: 'Akshara Luxe Kurti', code: 'AK-1017', image: '5',
    silhouette: 'kurti', tint: 'Blush',
    colors: ['Blush', 'Wine', 'Ivory'], sizes: ['S', 'M', 'L'], stock: '74 Pieces',
  },
  'diya-harmony-kurti': {
    name: 'Diya Harmony Kurti', code: 'DY-1018', image: '4',
    silhouette: 'kurti', tint: 'Olive',
    colors: ['Olive', 'Ivory', 'Grey'], sizes: ['M', 'L', 'XL'], stock: '198 Pieces',
  },
  'avni-signature-kurti': {
    name: 'Avni Signature Kurti', code: 'AV-1019', image: '1',
    silhouette: 'kurti', tint: 'Blush',
    colors: ['Blush', 'Ivory', 'Wine'], sizes: ['S', 'M', 'L', 'XL'], stock: '62 Pieces',
  },
}

// ── Continuous loop script ────────────────────────────────────────────────
// Each cycle: a different catalog garment auto-uploads, the AI scans it,
// searches the catalog, and reveals ranked matches — then the next cycle
// begins. The uploaded garment is always the top result (98–100% — it's an
// exact inventory match); the other two are drawn from elsewhere in the
// catalog on a rotating offset so every cycle surfaces a different pair and
// all 19 products get their turn across a full loop.
const SLUGS = Object.keys(PRODUCTS)
const TIMES = ['0.38s', '0.41s', '0.35s', '0.44s', '0.39s', '0.42s', '0.37s']

function buildCycles() {
  return SLUGS.map((slug, i) => {
    const primary = PRODUCTS[slug]
    const secondary1 = SLUGS[(i + 1) % SLUGS.length]
    const secondary2 = SLUGS[(i + 7) % SLUGS.length]
    return {
      slug,
      image: primary.image,
      file: `IMG_${2001 + i}.jpg`,
      silhouette: primary.silhouette,
      tint: primary.tint,
      time: TIMES[i % TIMES.length],
      results: [
        { id: slug, match: 98 + (i % 3) },
        { id: secondary1, match: 95 - (i % 4) },
        { id: secondary2, match: 90 - (i % 5) },
      ],
    }
  })
}

// Shuffled once per page load (Fisher–Yates) so the demo's playback order
// varies visit to visit — the cycling mechanism itself (sequential index,
// same timings) is untouched.
function shuffle(list) {
  const arr = list.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export const CYCLES = shuffle(buildCycles())

// AI Vision status line during the scan phase — advanced in order.
export const AI_THOUGHTS = [
  'Detecting Fabric…',
  'Reading Pattern…',
  'Matching Sleeve Design…',
  'Comparing Texture…',
  'Finding Similar Products…',
  'Ranking Inventory…',
]

// The searched-inventory counter's final value.
export const CATALOG_SIZE = 9842
