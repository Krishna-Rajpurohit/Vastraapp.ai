import { memo, useState } from 'react'
import { motion } from 'framer-motion'
import { EASE } from '../../animations/variants'
import {
  SPRING_POP,
  EASE_SNAP,
  DURATION_QUICK,
  DURATION_BASE,
  DURATION_INSTANT,
} from '../../animations/motionTokens'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

function Placeholder() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--text-muted)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// GalleryCard
//
// Wrapped in React.memo — GalleryReveal re-renders on every revealedCardCount
// tick, but each individual card only re-renders when its own `revealed` prop
// changes (from false → true, exactly once per session).
//
// Entrance animation (architecture §9 / motion-design-bible §9):
//   fade-up 16px → 0, scale 0.97 → 1, blur-in 4px → 0
//   duration-base (500ms), ease-expo-out
//   reduced-motion: opacity only, duration-instant (150ms)
//
// Hover (motion-design-bible §12):
//   Framer whileHover: y -4, scale 1.015, spring-pop
//   CSS: border-color + box-shadow deepen, duration-quick, ease-snap
//
// Props:
//   type         — { id, label }
//   src          — resolved WebP URL or null
//   fabric       — active fabric object (name used in alt text)
//   revealed     — boolean, true once this card's REVEAL_CARD has fired
//   revealIndex  — 0-based position (used for lazy-loading below-fold cards)
// ─────────────────────────────────────────────────────────────────────────────
const GalleryCard = memo(function GalleryCard({
  type,
  src,
  fabric,
  revealed,
  revealIndex,
}) {
  const reduced    = usePrefersReducedMotion()
  const [failed, setFailed] = useState(false)
  const [hovered, setHovered] = useState(false)

  const showImage = Boolean(src) && !failed

  // Alt text: fabric name + shot type — frontend-blueprint.md §10 / architecture §13
  const altText = `${fabric?.name ?? 'Campaign'} — ${type.label}`

  // ── Entrance animation ────────────────────────────────────────────────────
  // Full motion: fade-up + scale + blur-in, ease-expo-out.
  // Reduced motion: opacity only, duration-instant, no translate/scale/filter.
  const initial = reduced
    ? { opacity: 0 }
    : { opacity: 0, y: 16, scale: 0.97, filter: 'blur(4px)' }

  const animate = reduced
    ? { opacity: revealed ? 1 : 0 }
    : {
        opacity: revealed ? 1 : 0,
        y:       revealed ? 0 : 16,
        scale:   revealed ? 1 : 0.97,
        filter:  revealed ? 'blur(0px)' : 'blur(4px)',
      }

  const entranceTransition = {
    duration: reduced ? DURATION_INSTANT / 1000 : DURATION_BASE / 1000,
    ease: EASE,
  }

  // ── Hover animation ───────────────────────────────────────────────────────
  const hoverProps = !reduced
    ? {
        whileHover: {
          y: -4,
          scale: 1.015,
          transition: { type: 'spring', ...SPRING_POP },
        },
      }
    : {}

  // ── Border / shadow — CSS side of the two-system hover split ─────────────
  const borderColor = hovered ? 'var(--gold)' : 'var(--border)'
  const shadowValue = hovered ? 'var(--shadow-md)' : 'var(--shadow-card)'
  const cssTrans    = `border-color ${DURATION_QUICK}ms ${EASE_SNAP}, box-shadow ${DURATION_QUICK}ms ${EASE_SNAP}`

  return (
    <motion.article
      initial={initial}
      animate={animate}
      transition={entranceTransition}
      {...hoverProps}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative rounded-2xl overflow-hidden"
      style={{
        background:           'var(--bg-glass)',
        backdropFilter:       'blur(16px) saturate(150%)',
        WebkitBackdropFilter: 'blur(16px) saturate(150%)',
        border:               `1px solid ${borderColor}`,
        boxShadow:             shadowValue,
        transition:            cssTrans,
        // Prevent hover / pointer events on cards that haven't appeared yet
        pointerEvents: revealed ? 'auto' : 'none',
      }}
      aria-label={altText}
    >
      {/* One-shot specular sweep timed to card arrival (motion-design-bible §9).
          Mounts only when revealed so it fires exactly once per card.
          Omitted under reduced-motion — this is a detail effect, not structural. */}
      {revealed && !reduced && (
        <span className="gallery-card-sweep" aria-hidden="true" />
      )}

      {/* Image well — fixed aspect ratio prevents layout shift (frontend-blueprint §6) */}
      <div
        className="relative flex items-center justify-center w-full aspect-[4/5] overflow-hidden"
        style={{ background: 'rgba(21, 153, 206,0.06)' }}
      >
        {showImage ? (
          <img
            src={src}
            alt={altText}
            className="absolute inset-0 w-full h-full object-cover"
            // First row visible on desktop (4-up grid): eager-load indices 0-3.
            // Below-fold cards: lazy — frontend-blueprint.md §7.
            loading={revealIndex >= 4 ? 'lazy' : undefined}
            decoding="async"
            onError={() => setFailed(true)}
          />
        ) : (
          <Placeholder />
        )}
      </div>

      <p
        className="text-[12px] leading-[1.55] p-4"
        style={{ color: 'var(--text-muted)' }}
      >
        {type.label}
      </p>
    </motion.article>
  )
})

export default GalleryCard
