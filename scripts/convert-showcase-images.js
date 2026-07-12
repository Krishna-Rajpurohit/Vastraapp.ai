/**
 * Vastra AI — AI Model Photoshoot showcase asset conversion
 *
 * Converts every PNG inside
 *   assets/images/AI Model Photoshoot Main Website/
 * to optimized WebP inside
 *   assets/images/AI Model Photoshoot Main Website WebP/
 *
 * Source PNGs are NEVER modified, renamed, overwritten, or deleted.
 * The WebP outputs are imported by src/sections/PhotoshootHeroSection.jsx
 * and bundled (hashed + served) by Vite.
 *
 * Same settings as scripts/optimize-images.js:
 *   Quality 92, effort 6, max side 2048px, fit inside, EXIF rotation applied.
 */

import sharp from 'sharp'
import { readdir } from 'fs/promises'
import { mkdirSync, existsSync } from 'fs'
import { join, dirname, basename, extname } from 'path'
import { fileURLToPath } from 'url'

const __dirname  = dirname(fileURLToPath(import.meta.url))
const ROOT       = join(__dirname, '..')
const SOURCE_DIR = join(ROOT, 'assets', 'images', 'AI Model Photoshoot Main Website')
const OUTPUT_DIR = join(ROOT, 'assets', 'images', 'AI Model Photoshoot Main Website WebP')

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
    console.log('No PNG files found in the source folder. Nothing to do.')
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
      .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT })
      .toFile(outPath)

    console.log(`✓  ${basename(sourcePath)} → ${basename(outPath)}`)
  }

  console.log(`\nDone. ${pngs.length} image${pngs.length !== 1 ? 's' : ''} written to:\n${OUTPUT_DIR}`)
}

run().catch(err => {
  console.error(`Fatal: ${err.message}`)
  process.exit(1)
})
