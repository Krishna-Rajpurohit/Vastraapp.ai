import { memo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { fabricThumbUrl } from './photoshootData'
import {
  SPRING_POP,
  EASE_SETTLE_FRAMER,
  DURATION_BASE,
  DURATION_QUICK,
  EASE_PREMIUM,
} from '../../animations/motionTokens'

function FabricGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--gold)"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="M3.5 9.5L9.5 3.5M3.5 16.5L16.5 3.5M8.5 20.5L20.5 8.5M15.5 20.5L20.5 15.5" />
    </svg>
  )
}

// memo: each swatch re-renders only when its own isActive or disabled prop
// changes — not on every FabricRail render or FSM tick.
// onSelect receives fabric.id directly (string), matching handleFabricSelect's
// signature in PhotoshootSection so FabricRail can pass it through without a
// wrapper lambda that would defeat memo.
const FabricSwatch = memo(function FabricSwatch({ fabric, isActive, onSelect, disabled }) {
  const reducedMotion = usePrefersReducedMotion()
  const lift = reducedMotion || disabled ? {} : { y: -3, scale: 1.015 }
  const [imgFailed, setImgFailed] = useState(false)
  const thumbUrl = fabricThumbUrl(fabric)
  const showThumb = Boolean(thumbUrl) && !imgFailed

  return (
    <li className="flex-shrink-0 w-[96px] lg:w-full">
      <motion.button
        type="button"
        whileHover={lift}
        transition={{ type: 'spring', ...SPRING_POP }}
        className="group relative flex flex-col items-center lg:items-stretch gap-1.5 w-full rounded-2xl p-2 min-h-[44px]"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(16px) saturate(150%)',
          WebkitBackdropFilter: 'blur(16px) saturate(150%)',
          border: '1px solid var(--border)',
          // Active ring only — drop shadows belong to the AI Studio card, not
          // the controls inside it.
          boxShadow: isActive ? '0 0 0 1px rgba(21, 153, 206,0.18)' : 'none',
          transition: `border-color ${DURATION_QUICK}ms ${EASE_PREMIUM}, box-shadow ${DURATION_QUICK}ms ${EASE_PREMIUM}`,
          opacity: disabled && !isActive ? 0.5 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
        aria-pressed={isActive}
        aria-label={`Select fabric: ${fabric.name}, ${fabric.category}`}
        disabled={disabled}
        onClick={disabled ? undefined : () => onSelect(fabric.id)}
        onMouseEnter={disabled ? undefined : e => {
          e.currentTarget.style.borderColor = 'rgba(21, 153, 206,0.38)'
        }}
        onMouseLeave={disabled ? undefined : e => {
          e.currentTarget.style.borderColor = 'var(--border)'
        }}
      >
        {/* hover glow bloom — ambient gold light behind the card */}
        <span
          className="absolute -inset-3 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: 'radial-gradient(circle, var(--gold) 0%, transparent 70%)',
            filter: 'blur(14px)',
            zIndex: -1,
          }}
          aria-hidden="true"
        />

        {/* soft border illumination ring, separate from the active selection ring */}
        <span
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ boxShadow: 'inset 0 0 0 1px rgba(21, 153, 206,0.45), 0 0 20px rgba(21, 153, 206,0.16)' }}
          aria-hidden="true"
        />

        {/* animated active indicator — glides between swatches on selection */}
        {isActive && (
          <motion.span
            layoutId="fabric-selection-ring"
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ border: '1px solid var(--gold)' }}
            transition={{ type: 'tween', duration: DURATION_BASE / 1000, ease: EASE_SETTLE_FRAMER }}
          />
        )}

        <span
          className="relative flex items-center justify-center w-full aspect-square rounded-xl overflow-hidden"
          style={{ background: 'rgba(21, 153, 206,0.08)' }}
        >
          {showThumb ? (
            <img
              src={thumbUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-300 group-hover:brightness-110"
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <FabricGlyph />
          )}

          <AnimatePresence>
            {isActive && (
              <motion.span
                key="check"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', ...SPRING_POP }}
                className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 rounded-full"
                style={{ background: 'var(--gold)' }}
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="var(--bg-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        <span
          className="text-[11px] font-medium leading-snug text-center lg:text-left line-clamp-1"
          style={{ color: isActive ? 'var(--gold)' : 'var(--text-secondary)' }}
        >
          {fabric.name}
        </span>
        <span
          className="hidden lg:block text-[10px] leading-snug"
          style={{ color: 'var(--text-muted)' }}
        >
          {fabric.category}
        </span>

        {/* hover/focus metadata tooltip */}
        <span
          className="absolute left-1/2 -translate-x-1/2 -bottom-10 z-20 px-3 py-1.5 rounded-full text-[12px] whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(20px) saturate(160%)',
            WebkitBackdropFilter: 'blur(20px) saturate(160%)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
          }}
        >
          {fabric.name} · {fabric.category}
        </span>
      </motion.button>
    </li>
  )
})

export default FabricSwatch
