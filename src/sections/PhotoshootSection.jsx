import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import PhotoshootBackground from '../components/photoshoot/PhotoshootBackground'
import PhotoshootIntro from '../components/photoshoot/PhotoshootIntro'
import GenerateCTA from '../components/photoshoot/GenerateCTA'
import FabricRail from '../components/photoshoot/FabricRail'
import StudioStage from '../components/photoshoot/StudioStage'
import { FABRICS } from '../components/photoshoot/photoshootData'
import {
  usePhotoshootMachine,
  isConsoleVisible,
  isGalleryVisible,
  isStageDimmed,
} from '../utilities/usePhotoshootMachine'
import {
  EASE_PREMIUM,
  EASE_DISSOLVE_FRAMER,
  DURATION_BASE,
  DURATION_QUICK,
} from '../animations/motionTokens'

// React.lazy boundary (project-lock.md §7 / frontend-blueprint.md §7): neither
// component is needed until Generate is first clicked, so both are code-split
// out of the section's initial bundle.
const AIConsole = lazy(() => import('../components/photoshoot/AIConsole'))
const GalleryReveal = lazy(() => import('../components/photoshoot/GalleryReveal'))

export default function PhotoshootSection() {
  const sectionRef = useRef(null)
  const {
    status,
    consoleStageIndex,
    revealedCardCount,
    awaken,
    selectFabric,
    selectCamera,
    generate,
    advanceConsoleStage,
    consoleComplete,
    revealCard,
    galleryComplete,
  } = usePhotoshootMachine()

  // Sibling useState fields — orthogonal axes the FSM reads but doesn't own
  // (project-lock.md §6 / frontend-blueprint.md §4).
  const [activeFabricId, setActiveFabricId] = useState(FABRICS[0].id)
  const [cameraCode, setCameraCode] = useState('front')
  const [hasGeneratedThisSession, setHasGeneratedThisSession] = useState(false)
  const [isTransitionInFlight, setIsTransitionInFlight] = useState(false)

  // Whether any part of the section is in the viewport — controls ambient
  // animation play-state (motion-design-bible §13 rule 9 / architecture §3).
  // Separate from the FSM's 40%-visibility "Awakened" trigger.
  const [isSectionVisible, setIsSectionVisible] = useState(true)

  const activeFabric = useMemo(
    () => FABRICS.find(f => f.id === activeFabricId) ?? FABRICS[0],
    [activeFabricId],
  )

  // Derived — no new state: ambient glow and backdrop hue track active fabric's
  // category (architecture §7 environment system).
  const environmentSlug = activeFabric.categorySlug

  const locked    = isStageDimmed(status)
  const consoling = isConsoleVisible(status)

  // Section wake — Dormant → Awakened, one-time per visit, triggered at ≥40%
  // viewport visibility (motion-design-bible §2 / architecture §3).
  // Observer disconnects after first fire; re-scrolling won't replay it.
  useEffect(() => {
    const node = sectionRef.current
    if (!node) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          awaken()
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [awaken])

  // Ambient-motion visibility gate — pauses PhotoshootBackground's CSS loops
  // when the section is fully scrolled out of view to avoid paying animation
  // cost for content the visitor cannot see (architecture §3 / motion-design-
  // bible §13 rule 9). threshold: 0 → fires when any pixel enters/leaves.
  useEffect(() => {
    const node = sectionRef.current
    if (!node) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setIsSectionVisible(entry.isIntersecting),
      { threshold: 0 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Stable callbacks — useCallback ensures downstream memo'd components only
  // re-render when a dep they actually care about changes, not on every
  // PhotoshootSection render (e.g. revealedCardCount ticks, isSectionVisible).
  const handleFabricSelect = useCallback((id) => {
    // Guard prevents setActiveFabricId (→ weave animation) while stage is locked.
    // The reducer also guards, but this is the critical early-return that stops
    // the weave from launching during Consoling/Revealing.
    if (locked) return
    setActiveFabricId(id)
    selectFabric()
  }, [locked, selectFabric])

  const handleCameraChange = useCallback((code) => {
    if (locked) return
    setCameraCode(code)
    selectCamera()
  }, [locked, selectCamera])

  const handleGenerate = useCallback(() => {
    if (isTransitionInFlight || locked) return
    generate()
  }, [isTransitionInFlight, locked, generate])

  // Flips the ratchet only once the FIRST console session finishes, not when
  // it starts. Flipping it in handleGenerate instead would land in the same
  // batched update that sets status to Consoling, so AIConsole would read
  // hasGeneratedThisSession=true on its very first mount and always render
  // the abbreviated sequence — including the first Generate click ever.
  const handleConsoleComplete = useCallback(() => {
    setHasGeneratedThisSession(true)
    consoleComplete()
  }, [consoleComplete])

  // Stage dim style — architecture §8: "stage blurs, AI Console slides up"
  // A CSS filter is applied to the interactive stage grid when the console is
  // open so the model is still faintly visible behind the glass panel.
  const stageDimStyle = {
    transition: `filter ${DURATION_BASE}ms ${EASE_PREMIUM}, opacity ${DURATION_BASE}ms ${EASE_PREMIUM}`,
    filter:  consoling ? 'blur(2px) brightness(0.72)' : 'none',
    opacity: consoling ? 0.85 : 1,
    pointerEvents: locked ? 'none' : undefined,
  }

  return (
    <section
      ref={sectionRef}
      id="photoshoot"
      aria-labelledby="photoshoot-heading"
      className="relative py-24 lg:py-32 overflow-hidden"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      {/* Studio atmosphere — ambient mesh blobs, particles, vignette.
          Environment-tinted glow and status-reactive intensity. Sits at
          absolute layer 0 beneath the relative z-10 content wrapper. */}
      <PhotoshootBackground
        status={status}
        environmentSlug={environmentSlug}
        isVisible={isSectionVisible}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10">
        <PhotoshootIntro />

        {/* AI Studio workspace — fabric rail, stage, camera controls, and CTA
            share one glass surface + shadow so they read as a single tool.
            Also dims behind the console during Consoling. */}
        <div
          className="glass rounded-3xl p-6 sm:p-8 lg:p-10"
          style={{ ...stageDimStyle, boxShadow: 'var(--shadow-md)' }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 xl:gap-12 items-start">
            <div className="lg:col-span-1">
              <FabricRail
                activeFabricId={activeFabricId}
                onSelect={handleFabricSelect}
                disabled={locked}
              />
            </div>
            <div className="lg:col-span-2 flex flex-col gap-6">
              <StudioStage
                cameraCode={cameraCode}
                onCameraChange={handleCameraChange}
                fabric={activeFabric}
                dimmed={locked}
                status={status}
                onTransitionInFlightChange={setIsTransitionInFlight}
              />
              <div className="flex justify-center lg:justify-start">
                <GenerateCTA
                  onClick={handleGenerate}
                  disabled={isTransitionInFlight || locked}
                />
              </div>
            </div>
          </div>
        </div>

        {/* AI Console — AnimatePresence enables the exit dissolve animation */}
        <AnimatePresence>
          {consoling && (
            <div key="console" className="mt-16 lg:mt-20">
              <Suspense fallback={null}>
                <AIConsole
                  consoleStageIndex={consoleStageIndex}
                  hasGeneratedThisSession={hasGeneratedThisSession}
                  onStageAdvance={advanceConsoleStage}
                  onComplete={handleConsoleComplete}
                />
              </Suspense>
            </div>
          )}
        </AnimatePresence>

        {/* Gallery — AnimatePresence enables soft-collapse fade exit when
            the visitor picks a new fabric while in Reviewing state.
            architecture §9: "300ms fade+collapse — never a hard unmount." */}
        <AnimatePresence>
          {isGalleryVisible(status) && (
            <motion.div
              key="gallery"
              className="mt-16 lg:mt-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                transition: { duration: DURATION_QUICK / 1000, ease: EASE_DISSOLVE_FRAMER },
              }}
              transition={{ duration: 0 }}
            >
              <Suspense fallback={null}>
                <GalleryReveal
                  revealedCardCount={revealedCardCount}
                  fabric={activeFabric}
                  onRevealNext={revealCard}
                  onComplete={galleryComplete}
                />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
