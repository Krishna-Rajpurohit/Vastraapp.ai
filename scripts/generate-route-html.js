/**
 * Vastra AI — per-route static HTML emitter (runs after `vite build`).
 *
 * Social scrapers (WhatsApp, LinkedIn, X…) and many crawlers never execute
 * JavaScript, so per-route metadata must exist in the HTML itself. This
 * script reads dist/index.html as a template and, for every route in
 * src/seo/seoConfig.js, replaces the block between the <!-- seo:start -->
 * and <!-- seo:end --> markers with that route's full head — title, meta
 * description, canonical, Open Graph, Twitter Card, and JSON-LD — then
 * writes dist/<route>/index.html. The homepage's dist/index.html is
 * rewritten in place.
 *
 * Because every known route becomes a real file, the static host needs no
 * SPA rewrite: unknown paths fall through to the host's 404 (public/404.html).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { SEO_CONFIG, SITE_ORIGIN, SITE_NAME, DEFAULT_OG_IMAGE } from '../src/seo/seoConfig.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

function headBlock(path, entry) {
  const url = `${SITE_ORIGIN}${path}`
  const image = `${SITE_ORIGIN}${entry.ogImage ?? DEFAULT_OG_IMAGE}`
  const lines = [
    `<title>${esc(entry.title)}</title>`,
    `<meta name="description" content="${esc(entry.description)}" />`,
  ]
  if (entry.robots) lines.push(`<meta name="robots" content="${entry.robots}" />`)
  else lines.push(`<link rel="canonical" href="${url}" />`)
  lines.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:title" content="${esc(entry.title)}" />`,
    `<meta property="og:description" content="${esc(entry.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(entry.title)}" />`,
    `<meta name="twitter:description" content="${esc(entry.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`
  )
  if (entry.jsonLd) {
    const json = JSON.stringify(entry.jsonLd).replace(/</g, '\\u003c')
    lines.push(`<script type="application/ld+json">${json}</script>`)
  }
  return lines.map(l => `    ${l}`).join('\n')
}

const template = readFileSync(join(DIST, 'index.html'), 'utf8')
const MARKER = /[ \t]*<!-- seo:start[\s\S]*?<!-- seo:end -->/
if (!MARKER.test(template)) {
  console.error('generate-route-html: seo markers missing from dist/index.html — check index.html')
  process.exit(1)
}

let count = 0
for (const [path, entry] of Object.entries(SEO_CONFIG)) {
  if (path === '*') continue
  if (!entry.title || !entry.description) {
    console.error(`generate-route-html: ${path} is missing title or description`)
    process.exit(1)
  }
  const html = template.replace(MARKER, headBlock(path, entry))
  const out = path === '/' ? join(DIST, 'index.html') : join(DIST, ...path.split('/').filter(Boolean), 'index.html')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html)
  count++
}
console.log(`generate-route-html: wrote ${count} route pages`)
