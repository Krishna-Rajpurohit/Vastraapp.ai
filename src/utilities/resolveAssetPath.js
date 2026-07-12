/**
 * Single source of truth for all asset path resolution.
 *
 * Assets live at:
 *   public/assets/images-webp/{Folder Name}/{filename}.webp
 *
 * Served by Vite at:
 *   /assets/images-webp/{Folder%20Name}/{filename}.webp
 *
 * Source PNG masters are at assets/images/ and are NEVER referenced here.
 *
 * Folder names and gallery filenames are inconsistent on disk (mixed casing,
 * typos). Every quirk is encoded explicitly in the maps below so the resolver
 * is the only place that knows about them. Nothing else in the codebase should
 * construct these paths directly.
 */

// ── Helpers ──────────────────────────────────────────────────────────────────

// Encode only spaces — folder/file names have no other URL-special characters.
const e = str => str.replace(/ /g, '%20')

function webpPath(folder, stem) {
  return `/assets/images-webp/${e(folder)}/${e(stem)}.webp`
}

// ── Fabric slug → exact on-disk folder name ───────────────────────────────────
// Deviations from the slug convention are noted inline.
const FOLDER = {
  'ivory-handloom-cotton':     'Ivory Handloom Cotton',
  'wine-embossed-satin':       'Wine Embossed Satin',
  'midnight-navy-silk':        'Midnight Navy Pure Silk', // extra "Pure" in folder name
  'noir-zari-brocade':         'Noir Zari Brocade',
  'champagne-gold-silk':       'Champagne Gold  Silk',   // double space in folder name
  'blush-botanical-print':     'brush botanical print',  // "brush" typo + lowercase
  'emerald-garden-print':      'Emerald Garden Print',
  'charcoal-tailored-weave':   'Charcoal Tailored Weave',
  'dove-grey-everyday-cotton': 'Dove Grey Everyday Cotton',
}

// ── Camera code → exact filename stem ────────────────────────────────────────
const CAMERA_STEM = {
  front:   'front',
  '45':    '45degree',
  side:    'side',
  back:    'back',
  closeup: 'closeup',
}

// ── Per-fabric gallery filename stems ────────────────────────────────────────
// Every entry is the exact stem as it exists on disk, preserving all casing
// quirks and typos so the URL resolves without a 404.
// 'rear-view' has no asset in any folder — omitted; components render a placeholder.
const GALLERY_STEM = {
  'ivory-handloom-cotton': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'marketplace_shot',        // all-lowercase
    'instagram-portrait': 'instagrampotrait_shot',  // all-lowercase
    'detail-closeup':     'detailedCloseup_shot',
    'walking-pose':       'walkingPose_shot',
  },
  'wine-embossed-satin': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'marketPlace_shot',
    'instagram-portrait': 'instagramPotrait_shot',
    'detail-closeup':     'DetailedCloseup_shot',   // capital D
    'walking-pose':       'walkingPose_shot',
  },
  'midnight-navy-silk': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'marketPlace_shot',
    'instagram-portrait': 'instaPotrait_shot',      // "insta" prefix
    'detail-closeup':     'detailedCloseup_shot',
    'walking-pose':       'walkingPose_shot',
  },
  'noir-zari-brocade': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'marketPlace_shot',
    'instagram-portrait': 'instaPotrait_shot',
    'detail-closeup':     'detailedCloseup_shot',
    'walking-pose':       'walkingPose_shot',
  },
  'champagne-gold-silk': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'marketPlace_shot',
    'instagram-portrait': 'instaPotrait_shot',
    'detail-closeup':     'detailedCloseup_shot',
    'walking-pose':       'walkingPose_shot',
  },
  'blush-botanical-print': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'marketPlace_shot',
    'instagram-portrait': 'instagramPotrait_shot',
    'detail-closeup':     'DetailedCloseup_shot',   // capital D
    'walking-pose':       'walkingPose_shot',
  },
  'emerald-garden-print': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'marketPlace_shot',
    'instagram-portrait': 'instagramPotrait_shot',
    'detail-closeup':     'detailedCloseup_shot',
    'walking-pose':       'walkingPose_shot',
  },
  'charcoal-tailored-weave': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifestyle_shot',
    'editorial':          'editorial_shot',
    'marketplace':        'markePlace_shot',         // "marke" typo in source filename
    'instagram-portrait': 'instaPotrait_shot',
    'detail-closeup':     'detailedCloseup_shot',
    'walking-pose':       'walkingPose_shot',
  },
  'dove-grey-everyday-cotton': {
    'hero-shot':          'hero_shot',
    'lifestyle':          'lifeStyle_shot',          // capital S
    'editorial':          'editorial_shot',
    'marketplace':        'marketPlace_shot',
    'instagram-portrait': 'InstagramPotrait_shot',  // capital I
    'detail-closeup':     'DetailedCloseup_shot',   // capital D
    'walking-pose':       'walkingPose_shot',
  },
}

// ── Public API ────────────────────────────────────────────────────────────────

export const DEFAULT_FABRIC = {
  id:           '0001',
  slug:         'ivory-handloom-cotton',
  name:         'Ivory Handloom Cotton',
  categorySlug: 'cotton',
}

/**
 * Resolve a camera-angle still for ModelViewport.
 *
 * Returns { avif, webp, src } shaped for a <picture> element.
 * avif is empty string (no AVIF assets exist yet); the browser skips the
 * <source type="image/avif"> element and falls through to the WebP source.
 */
export function resolveSequenceStill(cameraCode, fabric = DEFAULT_FABRIC) {
  const folder = FOLDER[fabric.slug] ?? fabric.name
  const stem   = CAMERA_STEM[cameraCode] ?? cameraCode
  const path   = webpPath(folder, stem)
  return {
    avif: '',    // no AVIF assets; empty srcSet → browser skips this source
    webp: path,
    src:  path,
  }
}

/**
 * Resolve a gallery campaign image src for a given gallery type + fabric.
 *
 * Returns a string URL, or null when no asset exists for this combination
 * (e.g. 'rear-view' has no file in any folder). Components receiving null
 * should render their placeholder instead.
 */
export function resolveGallerySrc(galleryTypeId, fabric = DEFAULT_FABRIC) {
  const stems  = GALLERY_STEM[fabric.slug]
  if (!stems) return null
  const stem   = stems[galleryTypeId]
  if (!stem)   return null
  const folder = FOLDER[fabric.slug] ?? fabric.name
  return webpPath(folder, stem)
}
