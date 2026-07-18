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
 */
export default function AIEmployeeTitle({
  line1,
  gold,
  as: tag = 'h2',
  standalone = false,
  className = '',
}) {
  const [shimmerPlay, setShimmerPlay] = useState(false)
  const Heading = motion[tag]
  const rootProps = standalone
    ? { initial: 'hidden', whileInView: 'visible', viewport: VIEWPORT }
    : {}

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
      <span
        className="mis-hero-gold font-[680]"
        data-text={gold}
        style={{ color: 'var(--gold)' }}
      >
        {gold}
      </span>
    </Heading>
  )
}
