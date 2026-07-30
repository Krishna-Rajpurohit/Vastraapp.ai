/**
 * Vastra AI — AI Workforce Hero agent icon conversion
 *
 * Converts every PNG inside
 *   assets/icons_agents_first_page/
 * to optimized WebP inside
 *   assets/icons_agents_first_page_webp/
 *
 * Source PNGs are NEVER modified, renamed, overwritten, or deleted.
 * Original filenames are kept.
 *
 * These icons render at ~36-40px inside the AI Workforce dashboard card
 * chip, so a 256px max dimension covers a 6x-DPI render with room to spare
 * at a fraction of the ~1MB source size.
 */

import sharp from 'sharp'
import { readdir } from 'fs/promises'
import { mkdirSync, existsSync } from 'fs'
import { join, dirname, basename, extname } from 'path'
import { fileURLToPath } from 'url'

const __dirname  = dirname(fileURLToPath(import.meta.url))
const ROOT       = join(__dirname, '..')
const SOURCE_DIR = join(ROOT, 'assets', 'icons_agents_first_page')
const OUTPUT_DIR = join(ROOT, 'assets', 'icons_agents_first_page_webp')

const MAX_DIMENSION = 256
const WEBP_QUALITY  = 90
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
    console.log('No PNG files found in assets/icons_agents_first_page/. Nothing to do.')
    return
  }

  for (const sourcePath of pngs) {
    const stem    = basename(sourcePath, extname(sourcePath))
    const outPath = join(OUTPUT_DIR, `${stem}.webp`)

    await sharp(sourcePath)
      .rotate()
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT })
      .toFile(outPath)

    console.log(`✓  ${basename(sourcePath)} → ${basename(outPath)}`)
  }

  console.log(`\nDone. ${pngs.length} icon(s) converted to\n  ${OUTPUT_DIR}`)
}

run()
