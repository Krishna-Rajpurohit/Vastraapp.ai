import { memo, useState, useEffect, useRef, useMemo } from 'react'
import { resolveSequenceStill, DEFAULT_FABRIC } from '../../utilities/resolveAssetPath'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { createDissolveMasks } from '../../utilities/createDissolveMask'
import { CAMERA_PRESETS } from './photoshootData'
import WeaveParticles from './WeaveParticles'
import {
  DURATION_SLOW,
  DURATION_CINEMATIC,
  EASE_SETTLE,
  EASE_PREMIUM,
  EASE_DISSOLVE,
  WEAVE_DISSOLVE_OUT,
  WEAVE_PARTICLE_FLOW,
  WEAVE_IN,
  WEAVE_SETTLE,
} from '../../animations/motionTokens'

const MASK_SIZE = '160px 160px'

function presetFor(code) {
  return CAMERA_PRESETS.find(p => p.code === code)
}

function PlaceholderShot({ label }) {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center gap-3"
      style={{ background: 'var(--bg-primary)' }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(21, 153, 206,0.07) 0%, transparent 62%)',
        }}
        aria-hidden="true"
      />
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--text-muted)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
        <circle cx="12" cy="13" r="4" />
      </svg>
      <span className="text-[12px] font-medium" style={{ color: 'var(--text-muted)' }}>
        {label} preview
      </span>
    </div>
  )
}

// memo: during weave transitions ModelViewport renders 3 SequenceLayer instances
// simultaneously. The outgoing layer's props don't change during the weave —
// memo prevents it from re-rendering on every ModelViewport state tick.
const SequenceLayer = memo(function SequenceLayer({ cameraCode, fabric, breathing }) {
  const [failed, setFailed] = useState(false)
  const preset = presetFor(cameraCode)
  const { avif, webp, src } = useMemo(
    () => resolveSequenceStill(cameraCode, fabric),
    [cameraCode, fabric]
  )

  useEffect(() => {
    setFailed(false)
  }, [cameraCode, fabric])

  if (failed) {
    return <PlaceholderShot label={`${fabric.name} — ${preset?.label ?? cameraCode}`} />
  }

  return (
    <picture className={breathing ? 'block w-full h-full bg-glow-breathe' : 'block w-full h-full'}>
      <source type="image/avif" srcSet={avif} sizes="(min-width: 1024px) 560px, 100vw" />
      <source type="image/webp" srcSet={webp} sizes="(min-width: 1024px) 560px, 100vw" />
      <img
        src={src}
        alt={`${fabric.name} — ${preset?.label ?? cameraCode} view`}
        className="w-full h-full object-cover"
        decoding="async"
        loading="eager"
        fetchPriority="high"
        onError={() => setFailed(true)}
      />
    </picture>
  )
})

export default function ModelViewport({
  cameraCode,
  fabric = DEFAULT_FABRIC,
  onTransitionStateChange,
  onWeaveStateChange,
}) {
  // Camera dolly (crossfade between angles of the same fabric)
  const [displayedCode, setDisplayedCode] = useState(cameraCode)
  const [incomingCode, setIncomingCode] = useState(null)
  const [incomingActive, setIncomingActive] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const dollySettleTimeout = useRef(null)
  const dollyActivateFrame = useRef(null)

  // Fabric weave (four-layer composite — motion-design-bible.md §3)
  const [displayedFabric, setDisplayedFabric] = useState(fabric)
  const [weaveTarget, setWeaveTarget] = useState(null)
  const [weaveActive, setWeaveActive] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const [showSettleSweep, setShowSettleSweep] = useState(false)
  const weaveTimers = useRef({})
  const weaveActivateFrame = useRef(null)
  const queuedFabricRef = useRef(null)
  const masks = useMemo(() => createDissolveMasks(), [])

  const reducedMotion = usePrefersReducedMotion()

  // ── Camera dolly ──────────────────────────────────────────────
  useEffect(() => {
    if (cameraCode === displayedCode) return undefined

    if (reducedMotion) {
      setDisplayedCode(cameraCode)
      return undefined
    }

    setIncomingCode(cameraCode)
    setIncomingActive(false)
    setIsTransitioning(true)
    onTransitionStateChange?.(true)

    dollyActivateFrame.current = requestAnimationFrame(() => {
      dollyActivateFrame.current = requestAnimationFrame(() => setIncomingActive(true))
    })

    clearTimeout(dollySettleTimeout.current)
    dollySettleTimeout.current = setTimeout(() => {
      setDisplayedCode(cameraCode)
      setIncomingCode(null)
      setIncomingActive(false)
      setIsTransitioning(false)
      onTransitionStateChange?.(false)
    }, DURATION_SLOW)

    return () => {
      clearTimeout(dollySettleTimeout.current)
      cancelAnimationFrame(dollyActivateFrame.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraCode])

  // ── Fabric weave ──────────────────────────────────────────────
  function clearWeaveTimers() {
    Object.values(weaveTimers.current).forEach(clearTimeout)
    weaveTimers.current = {}
  }

  function startWeave(target) {
    setWeaveTarget(target)
    setWeaveActive(false)
    setShowParticles(false)
    setShowSettleSweep(false)
    onWeaveStateChange?.(true)

    weaveActivateFrame.current = requestAnimationFrame(() => {
      weaveActivateFrame.current = requestAnimationFrame(() => setWeaveActive(true))
    })

    clearWeaveTimers()
    weaveTimers.current.particlesOn = setTimeout(
      () => setShowParticles(true),
      WEAVE_PARTICLE_FLOW.start
    )
    weaveTimers.current.particlesOff = setTimeout(
      () => setShowParticles(false),
      WEAVE_PARTICLE_FLOW.end
    )
    weaveTimers.current.settleOn = setTimeout(() => setShowSettleSweep(true), WEAVE_SETTLE.start)
    weaveTimers.current.settleOff = setTimeout(() => setShowSettleSweep(false), WEAVE_SETTLE.end)
    weaveTimers.current.complete = setTimeout(() => {
      setDisplayedFabric(target)
      setWeaveTarget(null)
      setWeaveActive(false)
      onWeaveStateChange?.(false)

      const next = queuedFabricRef.current
      queuedFabricRef.current = null
      if (next && next.id !== target.id) {
        startWeave(next)
      }
    }, DURATION_CINEMATIC)
  }

  useEffect(() => {
    if (fabric.id === displayedFabric.id) return
    if (weaveTarget?.id === fabric.id) return

    if (reducedMotion) {
      setDisplayedFabric(fabric)
      return
    }

    if (weaveTarget) {
      // A weave is already running — queue this one rather than interrupt it
      // (motion-design-bible.md §13 rule 5).
      queuedFabricRef.current = fabric
      return
    }

    startWeave(fabric)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fabric])

  useEffect(() => {
    return () => {
      clearWeaveTimers()
      cancelAnimationFrame(weaveActivateFrame.current)
    }
  }, [])

  const activePreset = presetFor(displayedCode)
  const isWeaving = Boolean(weaveTarget)

  return (
    <div
      className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden"
      style={{
        background: 'var(--bg-primary)',
        // No drop shadow — the AI Studio card in PhotoshootSection owns the
        // single shared shadow for the whole workspace.
        border: '1px solid var(--border)',
      }}
    >
      <span className="sr-only" aria-live="polite">
        {displayedFabric.name} — {activePreset?.label} camera angle
      </span>

      {/* outgoing fabric (dissolves out through the noise mask, or simply rests) */}
      <div
        className="absolute inset-0"
        style={
          isWeaving
            ? {
                opacity: weaveActive ? 0 : 1,
                WebkitMaskImage: `url(${masks.mask})`,
                maskImage: `url(${masks.mask})`,
                WebkitMaskSize: MASK_SIZE,
                maskSize: MASK_SIZE,
                WebkitMaskRepeat: 'repeat',
                maskRepeat: 'repeat',
                transition: `opacity ${WEAVE_DISSOLVE_OUT.end - WEAVE_DISSOLVE_OUT.start}ms ${EASE_DISSOLVE}`,
                willChange: 'opacity',
              }
            : undefined
        }
      >
        <SequenceLayer
          cameraCode={displayedCode}
          fabric={displayedFabric}
          breathing={!isTransitioning && !isWeaving && !reducedMotion}
        />
      </div>

      {/* camera dolly crossfade */}
      {incomingCode && (
        <div
          className="absolute inset-0"
          style={{
            opacity: incomingActive ? 1 : 0,
            transform: incomingActive ? 'scale(1) translateX(0)' : 'scale(1.045) translateX(1.5%)',
            transition: `opacity ${DURATION_SLOW}ms ${EASE_SETTLE}, transform ${DURATION_SLOW}ms ${EASE_SETTLE}`,
            willChange: 'opacity, transform',
          }}
        >
          <SequenceLayer cameraCode={incomingCode} fabric={displayedFabric} breathing={false} />
        </div>
      )}

      {/* fabric weave-in (condenses out of the particle field, through the inverted mask) */}
      {weaveTarget && (
        <div
          className="absolute inset-0"
          style={{
            opacity: weaveActive ? 1 : 0,
            WebkitMaskImage: `url(${masks.maskInverted})`,
            maskImage: `url(${masks.maskInverted})`,
            WebkitMaskSize: MASK_SIZE,
            maskSize: MASK_SIZE,
            WebkitMaskRepeat: 'repeat',
            maskRepeat: 'repeat',
            transitionProperty: 'opacity',
            transitionDuration: `${WEAVE_IN.end - WEAVE_IN.start}ms`,
            transitionTimingFunction: EASE_PREMIUM,
            transitionDelay: `${WEAVE_IN.start}ms`,
            willChange: 'opacity',
          }}
        >
          <SequenceLayer cameraCode={displayedCode} fabric={weaveTarget} breathing={false} />
        </div>
      )}

      {showParticles && <WeaveParticles active={showParticles} />}

      {isTransitioning && <div className="camera-dolly-veil" aria-hidden="true" />}
      {showSettleSweep && <div className="weave-settle-sweep" aria-hidden="true" />}
    </div>
  )
}
