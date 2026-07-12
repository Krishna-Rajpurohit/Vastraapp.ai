/**
 * Vastra AI — AI Image Search product asset conversion
 *
 * Converts every PNG inside
 *   assets/ai-search-images/
 * to optimized WebP inside
 *   assets/ai-search-images-webp/
 *
 * Source PNGs are NEVER modified, renamed, overwritten, or deleted.
 * Original filenames are kept (krishna-blue-kurti.png → krishna-blue-kurti.webp).
 * Transparency is preserved (WebP carries the alpha channel through).
 *
 * The WebP outputs are picked up automatically by
 * src/components/imagesearch/imageSearchData.js via import.meta.glob and
 * bundled (hashed + served) by Vite — the site never loads the PNGs.
 *
 * Same settings as the other conversion scripts:
 *   Quality 92, effort 6, max side 2048px, fit inside, EXIF rotation applied.
 */

import sharp from 'sharp'
import { readdir } from 'fs/promises'
import { mkdirSync, existsSync } from 'fs'
import { join, dirname, basename, extname } from 'path'
import { fileURLToPath } from 'url'

const __dirname  = dirname(fileURLToPath(import.meta.url))
const ROOT       = join(__dirname, '..')
const SOURCE_DIR = join(ROOT, 'assets', 'ai-search-images')
const OUTPUT_DIR = join(ROOT, 'assets', 'ai-search-images-webp')

const MAX_DIMENSION = 2048
const WEBP_QUALITY  = 92
const WEBP_EFFORT   = 6

async function run() {
  if (!existsSync(SOURCE_DIR)) {
    console.error(`✗  Source directory not found:\n   ${SOURCE_DIR}`)
    process.exit(1)
  }

  mkdirSync(OUTPUT_DIR, { recursive: true })

  const entries = await readdir(SOURCE_DIR, { withFileTypes: true })
  const pngs = entries
    .filter(e => e.isFile() && extname(e.name).toLowerCase() === '.png')
    .map(e => join(SOURCE_DIR, e.name))

  if (pngs.length === 0) {
    console.log('No PNG files found in assets/ai-search-images/. Nothing to do.')
    return
  }

  for (const sourcePath of pngs) {
    const stem    = basename(sourcePath, extname(sourcePath))
    const outPath = join(OUTPUT_DIR, `${stem}.webp`)

    await sharp(sourcePath)
      .rotate()
      .resize(MAX_DIMENSION, MAX_DIMENSION, {
        fit: 'inside',
        withoutEnlargement: true,
        kernel: sharp.kernel.lanczos3,
      })
      // alphaQuality 100 keeps transparent edges crisp on garment cutouts
      .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT, alphaQuality: 100 })
      .toFile(outPath)

    console.log(`✓  ${basename(sourcePath)} → ${basename(outPath)}`)
  }

  console.log(`\nDone. ${pngs.length} image${pngs.length !== 1 ? 's' : ''} written to:\n${OUTPUT_DIR}`)
}

run().catch(err => {
  console.error(`Fatal: ${err.message}`)
  process.exit(1)
})
