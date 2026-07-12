/**
 * Vastra AI — Photoshoot fabric swatch thumbnail conversion
 *
 * Converts every PNG inside
 *   assets/images/fabrics/
 * to optimized WebP inside
 *   assets/images/fabrics-webp/
 *
 * Source PNGs are NEVER modified, renamed, overwritten, or deleted.
 * Original filenames are kept (Ivory Handloom Cotton_fabric.png →
 * Ivory Handloom Cotton_fabric.webp).
 *
 * The WebP outputs are picked up automatically by
 * src/components/photoshoot/photoshootData.js via import.meta.glob and
 * bundled (hashed + served) by Vite.
 *
 * Unlike the other conversion scripts, these are only ever displayed as a
 * ~360px swatch thumbnail (never enlarged), so this uses a smaller max
 * dimension than the 2048px full-image precedent — 700px covers a 2x-DPI
 * thumbnail with room to spare, at a fraction of the file size.
 * Quality 85, effort 6, max side 700px, fit inside, EXIF rotation applied.
 */

import sharp from 'sharp'
import { readdir } from 'fs/promises'
import { mkdirSync, existsSync } from 'fs'
import { join, dirname, basename, extname } from 'path'
import { fileURLToPath } from 'url'

const __dirname  = dirname(fileURLToPath(import.meta.url))
const ROOT       = join(__dirname, '..')
const SOURCE_DIR = join(ROOT, 'assets', 'images', 'fabrics')
const OUTPUT_DIR = join(ROOT, 'assets', 'images', 'fabrics-webp')

const MAX_DIMENSION = 700
const WEBP_QUALITY  = 85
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
    console.log('No PNG files found in assets/images/fabrics/. Nothing to do.')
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
