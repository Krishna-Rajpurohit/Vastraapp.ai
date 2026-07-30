import { useState } from 'react'
import { motion } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1]

const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: EASE },
  },
}

const VIEWPORT = { once: true, margin: '-100px' }

/* AI-vision letter scan (goldEffect="scan") — opt-in replacement for the
   brushed-metal shimmer, used only where the gold word should read as the
   AI actively scanning its own product (currently just Image Search's
   "Search"). Each letter gets its own staggered ::after highlight
   (.ais-scan-letter in index.css) so the light visibly crosses the word
   left to right, plus a blueprint-points overlay. Runs continuously on a
   fixed delay rather than the shimmer's scroll-armed state — ambient
   effects elsewhere in this codebase (mesh blobs, dex-ambient) already run
   off-screen for free, so there's nothing to gate. */
function ScanLetters({ text }) {
  return text.split('').map((ch, i) => (
    <span
      key={i}
      className="ais-scan-letter"
      data-text={ch === ' ' ? ' ' : ch}
      style={{ '--i': i }}
    >
      {ch === ' ' ? ' ' : ch}
    </span>
  ))
}

// Blueprint recognition points + hairline connectors that flash on as the
// scan crosses each letter, plus two particles drifting toward the product
// experience beside the heading. Coordinates are illustrative marks over a
// stretched viewBox, not literal glyph tracing — kept that way deliberately,
// per-letter geometry tracking would need JS measurement for a decorative
// detail this subtle.
function AiScanBlueprint() {
  return (
    <svg
      className="ais-scan-blueprint"
      viewBox="0 0 220 70"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <circle className="ais-scan-point" cx="14" cy="12" r="2" style={{ '--d': '0s' }} />
      <circle className="ais-scan-point" cx="52" cy="58" r="2" style={{ '--d': '0.32s' }} />
      <circle className="ais-scan-point" cx="96" cy="10" r="2" style={{ '--d': '0.64s' }} />
      <circle className="ais-scan-point" cx="138" cy="60" r="2" style={{ '--d': '0.96s' }} />
      <circle className="ais-scan-point" cx="180" cy="12" r="2" style={{ '--d': '1.28s' }} />
      <line className="ais-scan-line" x1="14" y1="12" x2="52" y2="58" style={{ '--d': '0.16s' }} />
      <line className="ais-scan-line" x1="52" y1="58" x2="96" y2="10" style={{ '--d': '0.48s' }} />
      <line className="ais-scan-line" x1="96" y1="10" x2="138" y2="60" style={{ '--d': '0.8s' }} />
      <line className="ais-scan-line" x1="138" y1="60" x2="180" y2="12" style={{ '--d': '1.12s' }} />
      <circle className="ais-scan-particle" cx="196" cy="24" r="1.6" style={{ '--d': '1.1s' }} />
      <circle className="ais-scan-particle" cx="210" cy="46" r="1.3" style={{ '--d': '1.3s' }} />
    </svg>
  )
}

/**
 * The product title system — every AI Workforce employee announces itself
 * with the same editorial two-line heading (the AI MIS Assistant treatment):
 *
 *   AI Data Entry        ← text-primary, ultra-light
 *   Operator             ← gold, 680 weight, slow brushed-metal shimmer
 *
 * The shimmer (the mis-hero-* classes in index.css) arms only after the
 * heading's entrance completes, then sweeps every ~8s. Pass margins /
 * alignment via className.
 *
 * `standalone` makes the heading its own scroll-trigger; omit it when the
 * heading sits inside a parent that already propagates hidden/visible
 * variants (the stagger-column pattern).
 *
 * Defaults to <h2> — the landing page already has its one <h1> in the Hero.
 * Pass as="h1" only when the title is the top heading of a dedicated page
 * (PhotoshootPage / MISAssistantPage thread this via the section's titleAs).
 *
 * `goldEffect="scan"` swaps the gold word's shimmer for the AI-vision letter
 * scan above — opt in per call site, every other heading is untouched.
 */
export default function AIEmployeeTitle({
  line1,
  gold,
  as: tag = 'h2',
  standalone = false,
  className = '',
  goldEffect,
}) {
  const [shimmerPlay, setShimmerPlay] = useState(false)
  const Heading = motion[tag]
  const rootProps = standalone
    ? { initial: 'hidden', whileInView: 'visible', viewport: VIEWPORT }
    : {}
  const scanning = goldEffect === 'scan'

  return (
    <Heading
      variants={fadeUp}
      {...rootProps}
      onAnimationComplete={definition => {
        if (definition === 'visible') setShimmerPlay(true)
      }}
      className={`mis-hero-heading leading-[1.06] tracking-[-0.03em] text-[44px] sm:text-[54px] lg:text-[60px] xl:text-[68px] font-[280]${
        shimmerPlay ? ' mis-shimmer-play' : ''
      } ${className}`}
      style={{ color: 'var(--text-primary)' }}
    >
      {line1}
      <br />
      {scanning ? (
        <span className="ais-scan-word font-[680]" style={{ color: 'var(--gold)' }}>
          <ScanLetters text={gold} />
          <AiScanBlueprint />
        </span>
      ) : (
        <span
          className="mis-hero-gold font-[680]"
          data-text={gold}
          style={{ color: 'var(--gold)' }}
        >
          {gold}
        </span>
      )}
    </Heading>
  )
}
