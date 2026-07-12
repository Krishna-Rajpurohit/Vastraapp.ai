import { memo } from 'react'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { STATUS } from '../../utilities/usePhotoshootMachine'
import { DURATION_BASE, DURATION_MODERATE, EASE_PREMIUM } from '../../animations/motionTokens'

// Photoshoot-specific ambient particles — positioned along section edges,
// sparser than Hero's 12-particle spread (architecture §11 / motion-design-bible §13 rule 9)
const PARTICLES = [
  { size: 2,   top: '6%',  left: '4%',   opacity: 0.11, dur: 22, delay: 0   },
  { size: 2.5, top: '34%', left: '1.5%', opacity: 0.09, dur: 19, delay: 4.2 },
  { size: 2,   top: '70%', left: '7%',   opacity: 0.10, dur: 25, delay: 8.0 },
  { size: 2,   top: '16%', right: '4%',  opacity: 0.08, dur: 20, delay: 2.5 },
  { size: 2.5, top: '56%', right: '5%',  opacity: 0.09, dur: 23, delay: 6.7 },
  { size: 2,   top: '84%', right: '9%',  opacity: 0.07, dur: 18, delay: 3.1 },
]

// Environment-tinted glow color per categorySlug (architecture §7 mood table).
// Applied as inline `background` on .photoshoot-mesh-1 and .photoshoot-mesh-2
// so the blob hue shifts per fabric category with a 900ms CSS transition.
const ENV_GLOW = {
  cotton:               'rgba(210, 225, 235, 0.065)',
  silk:                 'rgba(200, 169, 110, 0.075)',
  'wedding-collection': 'rgba(212, 175, 112, 0.090)',
  floral:               'rgba(155, 195, 155, 0.065)',
  'office-collection':  'rgba(155, 185, 215, 0.065)',
  casual:               'rgba(210, 200, 185, 0.065)',
}

// Ambient intensity per FSM status.
// Consoling: dims to reinforce the console glass overlay (stage blur already
//   at 0.85 opacity — this pulls the background further without conflict).
// Revealing: holds at 1; the reveal-bloom layer is what brightens, not the blobs.
const STATUS_OPACITY = {
  [STATUS.DORMANT]:   0,
  [STATUS.AWAKENED]:  1,
  [STATUS.DRESSING]:  1,
  [STATUS.FRAMING]:   1,
  [STATUS.CONSOLING]: 0.35,
  [STATUS.REVEALING]: 1,
  [STATUS.REVIEWING]: 1,
}

// ─────────────────────────────────────────────────────────────────────────────
// PhotoshootBackground
//
// Ambient atmosphere layer for the entire Photoshoot section. Parallels
// HeroBackground in pattern but has a studio character (overhead light drift
// vs Hero's showroom sweep, environment-tinted blobs vs Hero's fixed gold/silver).
//
// Props:
//   status          — FSM status string (controls ambient intensity)
//   environmentSlug — active fabric's categorySlug (controls glow hue)
//   isVisible       — true when any part of the section is in viewport;
//                     false → pauses all CSS animation loops for performance
//                     (motion-design-bible §13 rule 9 / architecture §3)
// ─────────────────────────────────────────────────────────────────────────────
const PhotoshootBackground = memo(function PhotoshootBackground({
  status,
  environmentSlug,
  isVisible,
}) {
  const reduced = usePrefersReducedMotion()

  const glowColor      = ENV_GLOW[environmentSlug] ?? ENV_GLOW.silk
  const ambientOpacity = STATUS_OPACITY[status] ?? 1
  const isDormant      = status === STATUS.DORMANT
  const isReveal       = status === STATUS.REVEALING || status === STATUS.REVIEWING

  // CSS transition shared by all environment-reactive elements (duration-moderate)
  const envTrans      = `background ${DURATION_MODERATE}ms ${EASE_PREMIUM}`
  // CSS transition for status-driven opacity (duration-base)
  const alphaTrans    = `opacity ${DURATION_BASE}ms ${EASE_PREMIUM}`
  // Reveal-bloom opacity fade shares duration-moderate with envTrans, on `opacity` not `background`
  const bloomTrans    = `opacity ${DURATION_MODERATE}ms ${EASE_PREMIUM}`

  // Under reduced-motion: static radial tint only — no loops, no drift
  if (reduced) {
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
      >
        <div className="photoshoot-vignette" />
        {!isDormant && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(ellipse 70% 50% at 60% 40%, ${glowColor} 0%, transparent 65%)`,
              opacity: ambientOpacity,
              transition: `${envTrans}, ${alphaTrans}`,
            }}
          />
        )}
      </div>
    )
  }

  return (
    <div
      className={`absolute inset-0 overflow-hidden${!isVisible ? ' photoshoot-ambient-paused' : ''}`}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      {/* Warmer vignette than Hero — draws eye to the central stage area */}
      <div className="photoshoot-vignette" />

      {/* Studio ambient sweep — vertical drift (overhead light breathing) */}
      {!isDormant && (
        <div
          className="photoshoot-ambient-sweep"
          style={{
            opacity: ambientOpacity * 0.9,
            transition: alphaTrans,
          }}
        />
      )}

      {/* Environment-tinted primary glow blob */}
      {!isDormant && (
        <div
          className="photoshoot-mesh-1"
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 68%)`,
            opacity: ambientOpacity,
            transition: `${envTrans}, ${alphaTrans}`,
          }}
        />
      )}

      {/* Environment-tinted secondary blob — bottom-left counter-balance */}
      {!isDormant && (
        <div
          className="photoshoot-mesh-2"
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 68%)`,
            opacity: ambientOpacity * 0.65,
            transition: `${envTrans}, ${alphaTrans}`,
          }}
        />
      )}

      {/* Fixed gold accent blob — constant depth layer regardless of environment */}
      {!isDormant && (
        <div
          className="photoshoot-mesh-3"
          style={{
            opacity: ambientOpacity * 0.5,
            transition: alphaTrans,
          }}
        />
      )}

      {/* Reveal bloom — a surge of ambient warmth timed to the gallery reveal payoff.
          Fades in when Revealing, stays for Reviewing, fades out on new generate. */}
      <div
        className="photoshoot-reveal-bloom"
        style={{
          background: `radial-gradient(ellipse 70% 50% at 50% 60%, ${glowColor} 0%, transparent 70%)`,
          opacity: isReveal ? 1 : 0,
          transition: bloomTrans,
        }}
      />

      {/* Studio atmosphere particles — subtler than Hero's, scattered at section edges */}
      {!isDormant && PARTICLES.map((p, i) => (
        <div
          key={i}
          className="particle"
          style={{
            width:  p.size,
            height: p.size,
            top:    p.top,
            left:   p.left,
            right:  p.right,
            opacity: p.opacity * Math.min(ambientOpacity, 1),
            animationDuration: `${p.dur}s`,
            animationDelay:    `${p.delay}s`,
            transition: alphaTrans,
          }}
        />
      ))}
    </div>
  )
})

export default PhotoshootBackground
