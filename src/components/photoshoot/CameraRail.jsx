import { memo } from 'react'
import { motion } from 'framer-motion'
import { CAMERA_PRESETS } from './photoshootData'
import { resolveSequenceStill, DEFAULT_FABRIC } from '../../utilities/resolveAssetPath'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { SPRING_POP, DURATION_QUICK, EASE_PREMIUM } from '../../animations/motionTokens'

function prefetch(cameraCode) {
  const { src } = resolveSequenceStill(cameraCode, DEFAULT_FABRIC)
  const img = new Image()
  img.src = src
}

const CameraRail = memo(function CameraRail({ activeCode, onSelect, disabled }) {
  const reducedMotion = usePrefersReducedMotion()
  const lift = reducedMotion ? {} : { y: -3, scale: 1.015 }

  return (
    <div className="flex-shrink-0 lg:w-[88px]">
      <h3 className="sr-only">Camera angle</h3>
      <ul
        className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0"
        aria-label="Camera angle selector"
      >
        {CAMERA_PRESETS.map(preset => {
          const isActive = preset.code === activeCode
          return (
            <li key={preset.code} className="flex-shrink-0 lg:w-full">
              <motion.button
                type="button"
                whileHover={disabled ? {} : lift}
                transition={{ type: 'spring', ...SPRING_POP }}
                className="flex flex-col items-center justify-center gap-1 w-[68px] lg:w-full aspect-square rounded-2xl min-h-[44px]"
                style={{
                  background: 'var(--bg-glass)',
                  backdropFilter: 'blur(16px) saturate(150%)',
                  WebkitBackdropFilter: 'blur(16px) saturate(150%)',
                  border: isActive ? '1px solid var(--gold)' : '1px solid var(--border)',
                  // Active ring only — the AI Studio card owns the drop shadow.
                  boxShadow: isActive
                    ? '0 0 0 1px rgba(21, 153, 206,0.18)'
                    : 'none',
                  transition: `border-color ${DURATION_QUICK}ms ${EASE_PREMIUM}, box-shadow ${DURATION_QUICK}ms ${EASE_PREMIUM}`,
                  cursor: disabled ? 'default' : 'pointer',
                  opacity: disabled && !isActive ? 0.6 : 1,
                }}
                aria-pressed={isActive}
                aria-label={`${preset.label} camera angle — ${preset.intent}`}
                disabled={disabled}
                onMouseEnter={() => prefetch(preset.code)}
                onFocus={() => prefetch(preset.code)}
                onClick={() => onSelect(preset.code)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={isActive ? 'var(--gold)' : 'var(--text-muted)'}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                  <circle cx="12" cy="13" r="3.2" />
                </svg>
                <span
                  className="text-[10px] font-medium"
                  style={{ color: isActive ? 'var(--gold)' : 'var(--text-muted)' }}
                >
                  {preset.label}
                </span>
              </motion.button>
            </li>
          )
        })}
      </ul>
    </div>
  )
})

export default CameraRail
