import { useEffect, useRef, useState } from 'react'
import { motion, animate } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { useCountUp } from '../../utilities/useCountUp'
import {
  PRODUCTS,
  CYCLES,
  AI_THOUGHTS,
  CATALOG_SIZE,
  COLOR_HEX,
  imageFor,
} from './imageSearchData'

const EASE = [0.16, 1, 0.3, 1]

/* ── Loop phases ──────────────────────────────────────────────────────────
   UPLOAD  a garment image drifts into the empty upload area
   SCAN    AI Vision pass over the image (beam, brackets, grid, thoughts)
   SEARCH  the catalog shuffles while the counter races upward
   RESULTS ranked matches reveal one by one, similarity counting up
   FADE    the screen softly clears, then the next garment begins */
const UPLOAD = 0
const SCAN = 1
const SEARCH = 2
const RESULTS = 3
const FADE = 4

const THOUGHT_MS = 660

const PHASE_MS = {
  [UPLOAD]: 1700,
  [SCAN]: AI_THOUGHTS.length * THOUGHT_MS + 400,
  [SEARCH]: 2300,
  [RESULTS]: 5600,
  [FADE]: 650,
}

/* ── Garment illustrations ────────────────────────────────────────────────
   Hand-drawn line-art silhouettes (the MIS charts approach): every product
   and query renders without photography, and a real WebP replaces the art
   automatically once it exists in assets/ai-search-images-webp/. */
const SILHOUETTES = {
  kurti: (
    <>
      <path d="M17 7 L21 5 C21 8 27 8 27 5 L31 7 L37 13 L34 19 L31 16.5 L31 42 L17 42 L17 16.5 L14 19 L11 13 Z" />
      <path d="M21 42 L21 36 M27 42 L27 36" />
    </>
  ),
  shirt: (
    <>
      <path d="M17 7 L21 5 L24 9.5 L27 5 L31 7 L37 13 L34 19 L31 16.5 L31 37 L17 37 L17 16.5 L14 19 L11 13 Z" />
      <path d="M24 10.5 L24 37" />
    </>
  ),
  saree: (
    <>
      <path d="M30 5 L36 9.5 C29 18 26 28 26 42 L14 42 C14 28 20 13.5 30 5 Z" />
      <path d="M22 42 C22 31 24 22 28 15 M18 42 C18 31 20.5 20 25 13" />
    </>
  ),
  lehenga: (
    <>
      <path d="M19 7 L29 7 L31 14 L17 14 Z" />
      <path d="M17 14 L10 40 C15 42.5 33 42.5 38 40 L31 14 Z" />
      <path d="M20.5 16 L17 39 M24 16 L24 40 M27.5 16 L31 39" />
    </>
  ),
  dress: (
    <>
      <path d="M19 6 L24 9 L29 6 L31 12 L28 17 L33 39.5 C27 42 21 42 15 39.5 L20 17 L17 12 Z" />
      <path d="M20.5 17 L27.5 17" />
    </>
  ),
}

// Tinted tile with either the real product WebP or its line-art silhouette.
function GarmentArt({ slug, silhouette, tint, alt = '', className = '' }) {
  const hex = COLOR_HEX[tint]
  const src = imageFor(slug)
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{ background: `linear-gradient(145deg, ${hex}30, ${hex}0d)` }}
    >
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover" />
      ) : (
        <svg
          viewBox="0 0 48 48"
          className="w-[62%] h-[62%]"
          fill="none"
          stroke={hex}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {SILHOUETTES[silhouette]}
        </svg>
      )}
    </div>
  )
}

function CheckIcon({ size = 11, color = 'var(--gold)' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

/* ── AI Vision scan overlay ───────────────────────────────────────────────
   Corner brackets, golden grid, travelling beam, pulsing detection points,
   drifting particles — mounted only while the SCAN phase runs. */
const DETECT_POINTS = [
  [32, 22],
  [64, 34],
  [42, 52],
  [68, 68],
  [30, 78],
]

const BRACKETS = [
  { top: 6, left: 6, borderWidth: '1.5px 0 0 1.5px' },
  { top: 6, right: 6, borderWidth: '1.5px 1.5px 0 0' },
  { bottom: 6, left: 6, borderWidth: '0 0 1.5px 1.5px' },
  { bottom: 6, right: 6, borderWidth: '0 1.5px 1.5px 0' },
]

function ScanOverlay() {
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      {/* Golden AI grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(21, 153, 206,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(21, 153, 206,0.14) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Scanning beam */}
      <div className="ais-scan-beam" />

      {/* Computer-vision corner brackets */}
      {BRACKETS.map((pos, i) => (
        <span
          key={i}
          className="absolute w-4 h-4"
          style={{ ...pos, borderStyle: 'solid', borderColor: 'var(--gold-bright)' }}
        />
      ))}

      {/* Detection points */}
      {DETECT_POINTS.map(([x, y], i) => (
        <motion.span
          key={i}
          className="absolute w-[7px] h-[7px] -ml-[3.5px] -mt-[3.5px] rounded-full"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            background: 'var(--gold-bright)',
            boxShadow: '0 0 8px rgba(21, 153, 206,0.9)',
          }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.5 + i * 0.55, ease: EASE }}
        >
          <span className="ais-detect-ring" />
        </motion.span>
      ))}

      {/* Subtle floating particles */}
      {[18, 55, 80, 38, 70, 26].map((x, i) => (
        <span
          key={i}
          className="absolute w-[3px] h-[3px] rounded-full"
          style={{
            left: `${x}%`,
            top: `${18 + ((i * 23) % 62)}%`,
            background: 'var(--gold)',
            opacity: 0.55,
            animation: `particleFloat ${2.6 + i * 0.5}s ease-in-out ${i * 0.4}s infinite`,
          }}
        />
      ))}
    </motion.div>
  )
}

/* ── Searching shuffle ────────────────────────────────────────────────────
   A wall of blurred catalog tiles flickering while the counter races. */
function SearchShuffle({ counterRef }) {
  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="relative flex-1 overflow-hidden rounded-xl">
        <div className="absolute inset-0 grid grid-cols-4 gap-2 p-1.5">
          {Array.from({ length: 16 }, (_, i) => (
            <span
              key={i}
              className="ais-shuffle-tile rounded-md"
              style={{ animationDelay: `${-(i * 0.17) % 0.9}s` }}
            />
          ))}
        </div>
        {/* Counter overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
          <span
            className="text-[11px] font-semibold tracking-[0.2em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            Searching…
          </span>
          <span
            className="text-[28px] font-[650] tracking-[-0.02em] tabular-nums"
            style={{ color: 'var(--text-primary)' }}
          >
            <span ref={counterRef}>0</span>{' '}
            <span className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Products
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}

/* ── Result card ──────────────────────────────────────────────────────────*/
function SimilarityPct({ target }) {
  const value = useCountUp(target, { duration: 1.5 })
  return <>{Math.round(value)}%</>
}

function ResultCard({ productId, match, index }) {
  const p = PRODUCTS[productId]
  return (
    <motion.div
      className="ais-card rounded-xl p-3 flex gap-3.5 items-center"
      initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.55, delay: 0.25 + index * 0.4, ease: EASE }}
    >
      <GarmentArt
        slug={p.image}
        silhouette={p.silhouette}
        tint={p.tint}
        alt={p.name}
        className="w-[64px] h-[74px] rounded-lg flex-shrink-0"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <p
            className="text-[13px] font-semibold truncate"
            style={{ color: 'var(--text-primary)' }}
          >
            {p.name}
          </p>
          <span
            className="text-[17px] font-[680] tabular-nums flex-shrink-0"
            style={{ color: 'var(--gold)' }}
          >
            <SimilarityPct target={match} />
          </span>
        </div>

        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10.5px] font-medium" style={{ color: 'var(--text-muted)' }}>
            {p.code}
          </span>
          <span className="flex gap-1">
            {p.colors.map(c => (
              <span
                key={c}
                title={c}
                className="w-[10px] h-[10px] rounded-full"
                style={{ background: COLOR_HEX[c], border: '1px solid var(--border-subtle)' }}
              />
            ))}
          </span>
          <span className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
            {p.sizes.join(' · ')}
          </span>
        </div>

        <div className="flex items-center justify-between mt-2">
          <span className="flex items-center gap-1.5 text-[10.5px]" style={{ color: 'var(--text-secondary)' }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#12B778' }} />
            {p.stock} in stock
          </span>
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold"
            style={{
              color: 'var(--gold)',
              border: '1px solid var(--border)',
              background: 'rgba(21, 153, 206,0.07)',
            }}
          >
            View Product
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </motion.div>
  )
}

/* ── The window ───────────────────────────────────────────────────────────*/
export default function ImageSearchExperience({ onMetrics }) {
  const reduced = usePrefersReducedMotion()
  const frameRef = useRef(null)
  const counterRef = useRef(null)

  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState(UPLOAD)
  const [cycle, setCycle] = useState(0)
  const [thoughtIdx, setThoughtIdx] = useState(0)

  // The loop only runs while the window is actually on screen.
  useEffect(() => {
    const el = frameRef.current
    if (!el || reduced) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setRunning(entry.isIntersecting),
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  // Phase clock — FADE hands over to the next garment, forever.
  useEffect(() => {
    if (!running || reduced) return undefined
    const t = setTimeout(() => {
      if (phase === FADE) {
        setCycle(c => (c + 1) % CYCLES.length)
        setPhase(UPLOAD)
      } else {
        setPhase(phase + 1)
      }
    }, PHASE_MS[phase])
    return () => clearTimeout(t)
  }, [phase, running, reduced])

  // AI thoughts advance while scanning; a fresh cycle starts them over.
  useEffect(() => {
    if (phase === UPLOAD) setThoughtIdx(0)
    if (phase !== SCAN || !running) return undefined
    const t = setInterval(
      () => setThoughtIdx(i => Math.min(i + 1, AI_THOUGHTS.length - 1)),
      THOUGHT_MS
    )
    return () => clearInterval(t)
  }, [phase, running])

  // Surface the current search's headline metrics so the tiles below the
  // window reflect each garment's real result — search time and top-match
  // vary per cycle in the data; products-searched varies believably too.
  useEffect(() => {
    if (!onMetrics) return
    const active = reduced ? RESULTS : phase
    if (active !== RESULTS) return
    const cur = CYCLES[reduced ? 0 : cycle]
    onMetrics({
      time: cur.time,
      matchPct: cur.results[0].match,
      searched: CATALOG_SIZE - ((cycle * 47) % 190),
    })
  }, [phase, cycle, reduced, onMetrics])

  // Inventory counter — imperative (no re-render per frame).
  useEffect(() => {
    if (phase !== SEARCH || !counterRef.current) return undefined
    const ctrl = animate(0, CATALOG_SIZE, {
      duration: PHASE_MS[SEARCH] / 1000 - 0.2,
      ease: 'easeOut',
      onUpdate: v => {
        if (counterRef.current) counterRef.current.textContent = Math.round(v).toLocaleString()
      },
    })
    return () => ctrl.stop()
  }, [phase])

  // Reduced motion: hold the completed results of the first cycle statically.
  const p = reduced ? RESULTS : phase
  const q = CYCLES[reduced ? 0 : cycle]
  // The garment settles mid-UPLOAD; the dropzone border turns gold with it.
  const uploaded = p >= SCAN
  const scanning = p === SCAN
  const topMatch = q.results[0].match

  return (
    <div
      ref={frameRef}
      className="ais-window-frame w-full"
      role="img"
      aria-label="Continuous demo: a garment photo is uploaded, Vastra AI scans it and searches only your own VastraApp catalog, then reveals the closest matching products with similarity scores, colors, sizes and stock."
    >
      <div className="ais-window" aria-hidden="true">
        {/* Title bar */}
        <div
          className="flex items-center gap-2 px-4 h-11"
          style={{
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(16px) saturate(150%)',
            WebkitBackdropFilter: 'blur(16px) saturate(150%)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <span className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(224,101,95,0.75)' }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(233,185,77,0.75)' }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(95,194,109,0.75)' }} />
          </span>
          <span
            className="ml-2 text-[11.5px] font-medium tracking-wide truncate"
            style={{ color: 'var(--text-muted)' }}
          >
            Vastra AI — Image Search
          </span>
          <span
            className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0"
            style={{
              background: 'rgba(21, 153, 206,0.08)',
              border: '1px solid var(--border)',
            }}
          >
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
            <span className="text-[10px] font-medium" style={{ color: 'var(--gold)' }}>
              Your Catalog Only
            </span>
          </span>
        </div>

        {/* Screen — fades out at the end of each cycle before the next begins */}
        <motion.div
          className="grid sm:grid-cols-[42fr_58fr] gap-4 p-5"
          style={{ background: 'var(--bg-secondary)' }}
          animate={{ opacity: p === FADE ? 0 : 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {/* LEFT — upload area */}
          <div className="flex flex-col gap-2.5 justify-center">
            <p
              className="text-[11px] font-semibold tracking-[0.16em] uppercase"
              style={{ color: 'var(--gold)' }}
            >
              Upload Garment Photo
            </p>
            <div
              className="relative overflow-hidden rounded-xl h-64 sm:h-[400px]"
              style={{
                background: 'var(--bg-primary)',
                border: `1.5px dashed ${uploaded ? 'rgba(21, 153, 206,0.4)' : 'var(--border-subtle)'}`,
                transition: 'border-color 500ms ease',
              }}
            >
              {/* Empty-state hint stays beneath; the garment covers it */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                </svg>
                <span className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                  Drop any garment image
                </span>
              </div>

              {/* The garment drifts in */}
              <motion.div
                key={`garment-${q.slug}`}
                className="absolute inset-0"
                initial={reduced ? false : { opacity: 0, y: -22, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.45, ease: EASE }}
              >
                <GarmentArt
                  slug={q.image}
                  silhouette={q.silhouette}
                  tint={q.tint}
                  alt={PRODUCTS[q.slug].name}
                  className="w-full h-full"
                />
              </motion.div>

              {scanning && !reduced && <ScanOverlay />}
            </div>

            {/* Filename chip — fixed height so phases never shift layout */}
            <div className="h-8 flex items-center">
              <motion.span
                key={`file-${q.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10.5px] font-medium max-w-full"
                style={{
                  background: 'rgba(21, 153, 206,0.08)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                }}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.9, ease: EASE }}
              >
                <CheckIcon size={9} />
                <span className="truncate">{q.file}</span>
              </motion.span>
            </div>
          </div>

          {/* RIGHT — the AI's side of the story; absolutely layered views so
              the window never changes size between phases */}
          <div className="relative h-[360px] sm:h-auto sm:min-h-[560px]">
            {/* UPLOAD — waiting */}
            {p === UPLOAD && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <span className="inline-flex gap-[4px]">
                  {[0, 1, 2].map(i => (
                    <span
                      key={i}
                      className="w-[5px] h-[5px] rounded-full"
                      style={{
                        background: 'var(--gold)',
                        animation: `dotPulse 1.2s ease-in-out ${i * 0.18}s infinite`,
                      }}
                    />
                  ))}
                </span>
                <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  Vastra AI is ready — waiting for an image…
                </span>
              </div>
            )}

            {/* SCAN — AI Vision thoughts */}
            {p === SCAN && (
              <div className="absolute inset-0 flex flex-col justify-center gap-2.5 px-1.5">
                <p
                  className="text-[11px] font-semibold tracking-[0.16em] uppercase mb-2"
                  style={{ color: 'var(--gold)' }}
                >
                  AI Vision Analysis
                </p>
                {AI_THOUGHTS.map((thought, i) => {
                  const done = i < thoughtIdx
                  const current = i === thoughtIdx
                  return (
                    <motion.div
                      key={thought}
                      className="flex items-center gap-3 h-7"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: done || current ? 1 : 0.35, x: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.06, ease: EASE }}
                    >
                      <span className="w-4 flex-shrink-0 flex items-center justify-center">
                        {done ? (
                          <CheckIcon size={12} />
                        ) : current ? (
                          <span
                            className="w-[8px] h-[8px] rounded-full active-dot"
                            style={{ background: 'var(--gold-bright)', boxShadow: '0 0 8px rgba(21, 153, 206,0.8)' }}
                          />
                        ) : (
                          <span className="w-[6px] h-[6px] rounded-full" style={{ background: 'var(--border)' }} />
                        )}
                      </span>
                      <span
                        className="text-[13px] font-medium"
                        style={{ color: current ? 'var(--gold)' : done ? 'var(--text-secondary)' : 'var(--text-muted)' }}
                      >
                        {thought}
                      </span>
                    </motion.div>
                  )
                })}
              </div>
            )}

            {/* SEARCH — catalog shuffle + racing counter */}
            {p === SEARCH && <SearchShuffle counterRef={counterRef} />}

            {/* RESULTS — ranked matches */}
            {p >= RESULTS && (
              <div className="absolute inset-0 flex flex-col gap-3">
                <motion.div
                  className="flex items-center justify-between"
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <span className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                    <CheckIcon size={11} />
                    Top matches in your inventory
                  </span>
                  <span
                    className="text-[10.5px] font-medium px-2.5 py-[4px] rounded-full tabular-nums"
                    style={{ background: 'rgba(18, 183, 120,0.08)', border: '1px solid rgba(18, 183, 120,0.2)', color: '#12B778' }}
                  >
                    {CATALOG_SIZE.toLocaleString()} searched · {q.time}
                  </span>
                </motion.div>

                {/* AI confidence meter */}
                <motion.div
                  className="flex items-center gap-2.5"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.15 }}
                >
                  <span className="text-[10px] font-semibold tracking-[0.14em] uppercase flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                    AI Confidence
                  </span>
                  <span className="flex-1 h-[5px] rounded-full overflow-hidden" style={{ background: 'rgba(21, 153, 206,0.12)' }}>
                    <motion.span
                      className="block h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, var(--gold), var(--gold-bright))' }}
                      initial={reduced ? { width: `${topMatch}%` } : { width: '0%' }}
                      animate={{ width: `${topMatch}%` }}
                      transition={{ duration: 1.5, delay: 0.3, ease: EASE }}
                    />
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums flex-shrink-0" style={{ color: 'var(--gold)' }}>
                    <SimilarityPct target={topMatch} />
                  </span>
                </motion.div>

                <div className="flex flex-col gap-3 flex-1 justify-evenly">
                  {q.results.map((r, i) => (
                    <ResultCard key={`${cycle}-${r.id}`} productId={r.id} match={r.match} index={i} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Animated border — gold hairline with a slow travelling light */}
      <div className="ais-border-ring" aria-hidden="true" />
    </div>
  )
}
