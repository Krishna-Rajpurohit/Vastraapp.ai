/**
 * Vastra AI — Image Optimization Pipeline
 *
 * Converts every PNG inside assets/images/ to WebP and writes the result
 * to assets/images-webp/, preserving the full folder hierarchy.
 *
 * Source PNGs are NEVER modified, renamed, overwritten, or deleted.
 *
 * Settings
 *   Quality  : 92  (visually lossless for photographic fashion imagery)
 *   Effort   : 6   (maximum Sharp WebP compression effort)
 *   Max side : 2048px (longest side; smaller images are left untouched)
 *   Fit      : inside — no crop, no stretch, aspect ratio always preserved
 *   Rotation : EXIF orientation is auto-applied before encoding
 */

import sharp from 'sharp'
import { readdir, stat } from 'fs/promises'
import { mkdirSync, existsSync } from 'fs'
import { join, relative, dirname, basename, extname } from 'path'
import { fileURLToPath } from 'url'

// ── Constants ────────────────────────────────────────────────────────────────

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT       = join(__dirname, '..')
const SOURCE_DIR = join(ROOT, 'assets', 'images')
const OUTPUT_DIR = join(ROOT, 'public', 'assets', 'images-webp')

const MAX_DIMENSION  = 2048
const WEBP_QUALITY   = 92
const WEBP_EFFORT    = 6   // 0–6; 6 = slowest / smallest

// ── ANSI colours (gracefully disabled when not a TTY) ────────────────────────

const isTTY  = process.stdout.isTTY
const c = {
  reset  : isTTY ? '\x1b[0m'  : '',
  bold   : isTTY ? '\x1b[1m'  : '',
  dim    : isTTY ? '\x1b[2m'  : '',
  green  : isTTY ? '\x1b[32m' : '',
  yellow : isTTY ? '\x1b[33m' : '',
  red    : isTTY ? '\x1b[31m' : '',
  cyan   : isTTY ? '\x1b[36m' : '',
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function fmt(label, value) {
  return `  ${c.dim}${label.padEnd(13)}:${c.reset} ${value}`
}

function formatBytes(bytes) {
  if (bytes === 0)          return '0 B'
  if (bytes < 1_024)        return `${bytes} B`
  if (bytes < 1_048_576)    return `${(bytes / 1_024).toFixed(1)} KB`
  return                           `${(bytes / 1_048_576).toFixed(2)} MB`
}

function separator() {
  return `${c.cyan}${c.bold}${'─'.repeat(56)}${c.reset}`
}

/**
 * Recursively collect every .png file path under `dir`.
 * Case-insensitive extension check handles .PNG on Windows.
 */
async function collectPNGs(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const results = []

  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...await collectPNGs(fullPath))
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.png') {
      results.push(fullPath)
    }
  }

  return results
}

/**
 * Convert one PNG → WebP, creating output directories as needed.
 *
 * @returns {{ relPath, sourceSizeBytes, outputSizeBytes, wasResized, dims }}
 */
async function processImage(sourcePath) {
  // Mirror the source directory hierarchy under OUTPUT_DIR
  const relPath  = relative(SOURCE_DIR, sourcePath)
  const relDir   = dirname(relPath)
  const stem     = basename(sourcePath, extname(sourcePath))
  const outDir   = join(OUTPUT_DIR, relDir)
  const outPath  = join(outDir, `${stem}.webp`)

  // mkdir -p equivalent — idempotent
  mkdirSync(outDir, { recursive: true })

  const sourceStat   = await stat(sourcePath)
  const sourceSizeB  = sourceStat.size

  // Read metadata first so we can make an informed resize decision
  const meta         = await sharp(sourcePath).metadata()
  const { width, height } = meta
  const longestSide  = Math.max(width ?? 0, height ?? 0)
  const needsResize  = longestSide > MAX_DIMENSION

  let pipeline = sharp(sourcePath)
    .rotate()  // honour EXIF orientation before anything else

  if (needsResize) {
    pipeline = pipeline.resize(MAX_DIMENSION, MAX_DIMENSION, {
      fit              : 'inside',   // never crop
      withoutEnlargement: true,      // never upscale
      kernel           : sharp.kernel.lanczos3,
    })
  }

  await pipeline
    .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT })
    .toFile(outPath)

  const outStat  = await stat(outPath)
  const outSizeB = outStat.size

  return {
    relPath,
    sourceSizeBytes : sourceSizeB,
    outputSizeBytes : outSizeB,
    wasResized      : needsResize,
    dims            : `${width}×${height}px`,
  }
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function run() {
  console.log(`\n${separator()}`)
  console.log(`${c.bold}${c.cyan}  Vastra AI — Image Optimization Pipeline${c.reset}`)
  console.log(separator())
  console.log()
  console.log(fmt('Source dir',  SOURCE_DIR))
  console.log(fmt('Output dir',  OUTPUT_DIR))
  console.log(fmt('WebP quality', WEBP_QUALITY))
  console.log(fmt('WebP effort',  `${WEBP_EFFORT} / 6 (maximum)`))
  console.log(fmt('Max side',     `${MAX_DIMENSION}px (resize only if larger)`))
  console.log()

  // Guard: source directory must exist
  if (!existsSync(SOURCE_DIR)) {
    console.error(`${c.red}✗  Source directory not found:\n   ${SOURCE_DIR}${c.reset}\n`)
    process.exit(1)
  }

  console.log(`${c.dim}  Scanning ${SOURCE_DIR} …${c.reset}\n`)

  const pngFiles = await collectPNGs(SOURCE_DIR)

  if (pngFiles.length === 0) {
    console.log(`${c.yellow}  No PNG files found. Nothing to do.${c.reset}\n`)
    return
  }

  console.log(`${c.dim}  Found ${pngFiles.length} PNG file${pngFiles.length !== 1 ? 's' : ''}. Starting conversion …${c.reset}\n`)
  console.log(separator())
  console.log()

  let converted        = 0
  let failed           = 0
  let totalSourceBytes = 0
  let totalOutputBytes = 0
  const failLog        = []

  for (const filePath of pngFiles) {
    try {
      const result = processImage(filePath)  // start async work
      const r      = await result

      converted++
      totalSourceBytes += r.sourceSizeBytes
      totalOutputBytes += r.outputSizeBytes

      const pct       = r.sourceSizeBytes > 0
        ? (((r.sourceSizeBytes - r.outputSizeBytes) / r.sourceSizeBytes) * 100).toFixed(1)
        : '0.0'
      const resizeTag = r.wasResized
        ? `  ${c.yellow}[resized from ${r.dims}]${c.reset}`
        : ''

      const srcSize = formatBytes(r.sourceSizeBytes).padStart(9)
      const outSize = formatBytes(r.outputSizeBytes).padStart(9)

      console.log(`  ${c.green}✓${c.reset}  ${r.relPath}`)
      console.log(`     ${c.dim}${srcSize} PNG  →  ${outSize} WebP  (−${pct}%)${c.reset}${resizeTag}`)
      console.log()

    } catch (err) {
      failed++
      failLog.push({ filePath, message: err.message })

      const rel = relative(SOURCE_DIR, filePath)
      console.log(`  ${c.red}✗  ${rel}${c.reset}`)
      console.log(`     ${c.red}${err.message}${c.reset}`)
      console.log()
    }
  }

  // ── Summary ────────────────────────────────────────────────────────────────

  const totalSavedBytes = totalSourceBytes - totalOutputBytes
  const compressionPct  = totalSourceBytes > 0
    ? (((totalSavedBytes) / totalSourceBytes) * 100).toFixed(1)
    : '0.0'

  console.log(separator())
  console.log(`${c.bold}  Summary${c.reset}`)
  console.log(separator())
  console.log()
  console.log(`  ${c.green}${c.bold}✓  Converted   ${c.reset}${c.green}${converted} image${converted !== 1 ? 's' : ''}${c.reset}`)

  if (failed > 0) {
    console.log(`  ${c.red}${c.bold}✗  Failed      ${c.reset}${c.red}${failed} image${failed !== 1 ? 's' : ''}${c.reset}`)
  }

  console.log()
  console.log(fmt('Size before',   `${c.bold}${formatBytes(totalSourceBytes)}${c.reset}`))
  console.log(fmt('Size after',    `${c.bold}${formatBytes(totalOutputBytes)}${c.reset}`))
  console.log(fmt('Space saved',   `${c.bold}${c.green}${formatBytes(totalSavedBytes)}${c.reset}`))
  console.log(fmt('Compression',   `${c.bold}${c.green}−${compressionPct}%${c.reset}`))
  console.log()

  if (failLog.length > 0) {
    console.log(`${c.red}  Failed files:${c.reset}`)
    failLog.forEach(({ filePath, message }) => {
      const rel = relative(SOURCE_DIR, filePath)
      console.log(`  ${c.red}  •  ${rel}${c.reset}`)
      console.log(`     ${c.dim}${message}${c.reset}`)
    })
    console.log()
  }

  console.log(separator())
  console.log()

  // Exit non-zero if anything failed so CI can catch it
  if (failed > 0) process.exit(1)
}

run().catch(err => {
  console.error(`\n${c.red}${c.bold}Fatal:${c.reset} ${c.red}${err.message}${c.reset}\n`)
  process.exit(1)
})
