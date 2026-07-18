import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import ImageSearchExperience from '../components/imagesearch/ImageSearchExperience'
import { CATALOG_SIZE } from '../components/imagesearch/imageSearchData'
import { BOOK_DEMO_HREF } from '../content/contact'

const EASE = [0.16, 1, 0.3, 1]


const VIEWPORT = { once: true, margin: '-100px' }

/* ── Scroll-entrance variants ─────────────────────────────────────────────
   Left column staggers badge → heading lines → description → benefits →
   CTA (the Data Entry showcase pattern, mirrored). The right column's
   stage settles first, then the window, then the floating metrics. */
const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: EASE },
  },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.11 } },
}

// Key Benefits dropdown — height-auto reveal with a staggered per-row
// entrance (same progressive-disclosure pattern used across the site).
const benefitsListVariants = {
  collapsed: { height: 0, opacity: 0, transition: { duration: 0.35, ease: EASE } },
  open: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.45, ease: EASE, staggerChildren: 0.06, delayChildren: 0.06 },
  },
}

const benefitsItemVariants = {
  collapsed: { opacity: 0, y: -6 },
  open: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
}

const stageVariants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.8, delay: 0.1, ease: EASE },
  },
}

const frameVariants = {
  hidden: { opacity: 0, scale: 0.955, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.85, delay: 0.3, ease: EASE },
  },
}

const metricsVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 1.0, ease: EASE } },
}

// The three live metrics below the window; values arrive per search cycle
// from ImageSearchExperience and refresh with every garment.
const METRIC_TILES = [
  { key: 'time', label: 'Avg. search time' },
  { key: 'searched', label: 'Products searched' },
  { key: 'matchPct', label: 'Top match accuracy' },
]

const BENEFITS = [
  'Search products using an image instead of keywords',
  'Instantly find similar designs',
  'Compare colors, fabrics and patterns',
  'View sizes and stock availability',
  'Eliminate manual searching',
  'Works only inside your VastraApp inventory',
]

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
      aria-hidden="true"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

export default function ImageSearchSection() {
  const [benefitsOpen, setBenefitsOpen] = useState(true)
  // Seeded with sensible defaults until the first search cycle reports in.
  const [metrics, setMetrics] = useState({ time: '0.4s', searched: CATALOG_SIZE, matchPct: 98 })

  const metricValue = key => {
    if (key === 'searched') return Number(metrics.searched).toLocaleString()
    if (key === 'matchPct') return `${metrics.matchPct}%`
    return metrics.time
  }

  return (
    <section
      id="ai-image-search"
      className="relative overflow-hidden"
    >
      {/* Ambient backdrop — same language as the rest of the page */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-[46fr_54fr] gap-14 xl:gap-16 items-start">
          {/* LEFT COLUMN (~46%) — badge, headline, description, benefits, CTA */}
          <motion.div
            className="flex flex-col items-start"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
          >
            {/* The shared AI-employee product title system (replaces the
                former badge pill + marketing headline) */}
            <AIEmployeeTitle as="h2" line1="AI Image" gold="Search" className="mb-6" />

            {/* Description */}
            <motion.div
              variants={fadeUp}
              className="text-[15px] sm:text-[16px] leading-[1.75] max-w-[560px] flex flex-col gap-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Google Lens for your product catalog.
              </p>
              <p>
                Upload any garment photo and Vastra AI instantly searches your
                own VastraApp inventory to find{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  visually similar products
                </span>
                .
              </p>
            </motion.div>

            {/* The critical differentiator — inventory-only search */}
            <motion.div
              variants={fadeUp}
              className="de-card w-full max-w-[560px] rounded-2xl p-5 mt-5 flex items-start gap-3.5"
              style={{ borderLeft: '2px solid var(--gold)' }}
            >
              <span
                className="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-xl"
                aria-hidden="true"
                style={{ background: 'rgba(42, 91, 150, 0.1)' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
              </span>
              <p className="text-[14px] leading-[1.7]" style={{ color: 'var(--text-secondary)' }}>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  This AI never searches the internet.
                </span>{' '}
                It searches only inside your own VastraApp catalog — your
                designs, your inventory, your data.
              </p>
            </motion.div>

            <motion.p
              variants={fadeUp}
              className="text-[15px] sm:text-[16px] leading-[1.75] max-w-[560px] mt-5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Perfect for manufacturers, wholesalers and sales teams that
              manage hundreds or thousands of products.
            </motion.p>

            {/* Key Benefits — collapsed dropdown; expands on demand. */}
            <motion.div variants={fadeUp} className="w-full mt-10">
              <button
                type="button"
                onClick={() => setBenefitsOpen(o => !o)}
                aria-expanded={benefitsOpen}
                aria-controls="image-search-benefits"
                className="w-full flex items-center gap-4"
              >
                <span
                  className="text-[13px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: 'var(--gold)' }}
                >
                  Key Benefits
                </span>
                <span
                  className="flex-1 h-px"
                  aria-hidden="true"
                  style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
                />
                <motion.svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--gold)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  animate={{ rotate: benefitsOpen ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <path d="M6 9l6 6 6-6" />
                </motion.svg>
              </button>

              <AnimatePresence initial={false}>
                {benefitsOpen && (
                  <motion.ul
                    id="image-search-benefits"
                    key="image-search-benefits"
                    variants={benefitsListVariants}
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    style={{ overflow: 'hidden' }}
                    className="w-full flex flex-col gap-2.5 list-none p-0 m-0 pt-4"
                  >
                    {BENEFITS.map(benefit => (
                      <motion.li
                        key={benefit}
                        variants={benefitsItemVariants}
                        className="de-card flex items-center gap-3 rounded-xl px-4 py-3"
                      >
                        <span
                          className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full"
                          aria-hidden="true"
                          style={{ background: 'rgba(42, 91, 150, 0.12)' }}
                        >
                          <CheckIcon size={10} />
                        </span>
                        <span
                          className="text-[13.5px] font-medium"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {benefit}
                        </span>
                      </motion.li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </motion.div>

            {/* CTA — directly under the Key Benefits dropdown */}
            <motion.div variants={fadeUp} className="w-full mt-6">
              <a href={BOOK_DEMO_HREF} className="btn-primary w-full sm:w-auto justify-center">
                Book Live Demo
                <svg
                  className="btn-arrow"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </a>
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN (~54%) — the continuously running search experience */}
          <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT}>
            <motion.div
              variants={stageVariants}
              className="relative rounded-3xl overflow-hidden px-5 sm:px-6 py-5 sm:py-6"
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {/* Subtle ambient lighting around the window */}
              <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div
                  className="absolute inset-0 bg-glow-breathe"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 35%, var(--studio-light) 0%, transparent 62%)',
                  }}
                />
                <div className="glass-reflection-sweep" />
                <div className="hero-vignette" />
              </div>

              <div className="relative w-full max-w-[720px] mx-auto flex flex-col gap-5">
                <motion.div variants={frameVariants}>
                  <ImageSearchExperience onMetrics={setMetrics} />
                </motion.div>

                {/* Live metrics — refresh with each search cycle */}
                <motion.div variants={metricsVariants} className="grid grid-cols-3 gap-3">
                  {METRIC_TILES.map((t, i) => {
                    const value = metricValue(t.key)
                    return (
                      <div
                        key={t.label}
                        className="de-card rounded-xl px-4 py-4 text-center"
                        style={{ animation: `misxFloat 9s ease-in-out ${i * 1.4}s infinite` }}
                      >
                        <motion.p
                          key={value}
                          className="text-[19px] font-[650] tracking-[-0.02em] tabular-nums"
                          style={{ color: 'var(--gold)' }}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, ease: EASE }}
                        >
                          {value}
                        </motion.p>
                        <p className="text-[10.5px] mt-1" style={{ color: 'var(--text-muted)' }}>
                          {t.label}
                        </p>
                      </div>
                    )
                  })}
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
