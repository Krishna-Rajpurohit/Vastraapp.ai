import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import HeroBackground from '../components/hero/HeroBackground'
import HeroContent from '../components/hero/HeroContent'
import AIWorkforceDashboard from '../components/hero/AIWorkforceDashboard'
import SilkThread from '../components/hero/SilkThread'
import ScrollIndicator from '../components/hero/ScrollIndicator'
import FeatureThreadWeave, { THREAD_DURATION } from '../components/hero/FeatureThreadWeave'
import { useActiveSection } from '../utilities/useActiveSection'

const SPRING = { stiffness: 40, damping: 22, mass: 0.6 }

// Feature section ids the AI Workforce cards scroll to — one per agent, in
// the intended page order. Ids without a section on the page yet are simply
// never reported active (and their cards stay non-interactive).
const FEATURE_SECTION_IDS = [
  'ai-model-photoshoot',
  'ai-mis-assistant',
  'ai-data-entry-operator',
  'ai-calling-agent',
  'ai-image-search',
  'suggestive-ai',
]

// Golden-thread weave timing (Task 2): thread travel, then a staggered
// card-by-card illumination on the AI Workforce panel, then settle. Kept in
// the ~1.2–1.6s cinematic window.
const CARD_ILLUMINATE_SPAN = 750 // ms — last card's stagger + its own pulse

export default function HeroSection() {
  const [hoveredCard, setHoveredCard] = useState(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const parallaxX = useSpring(mouseX, SPRING)
  const parallaxY = useSpring(mouseY, SPRING)

  const headlineX = useTransform(parallaxX, [-0.5, 0.5], [-2, 2])
  const headlineY = useTransform(parallaxY, [-0.5, 0.5], [-2, 2])
  const dashboardX = useTransform(parallaxX, [-0.5, 0.5], [-15, 15])
  const dashboardY = useTransform(parallaxY, [-0.5, 0.5], [-15, 15])

  const sectionRef = useRef(null)
  const workforcePanelRef = useRef(null)
  const scheduledTimeouts = useRef([])

  const activeSection = useActiveSection(FEATURE_SECTION_IDS)

  const [isWeaving, setIsWeaving] = useState(false)
  const [weaveId, setWeaveId] = useState(0)
  const [threadGeometry, setThreadGeometry] = useState(null)
  const [illuminateSignal, setIlluminateSignal] = useState(0)

  useEffect(() => {
    return () => scheduledTimeouts.current.forEach(clearTimeout)
  }, [])

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  // Fires the golden thread from the "Watch AI Features" button to the AI
  // Workforce panel, then hands off to the panel/card illumination pulses.
  const handleWatchFeatures = (e) => {
    const sectionEl = sectionRef.current
    const panelEl = workforcePanelRef.current
    if (!sectionEl || !panelEl) return

    const sectionRect = sectionEl.getBoundingClientRect()
    const btnRect = e.currentTarget.getBoundingClientRect()
    const panelRect = panelEl.getBoundingClientRect()

    setThreadGeometry({
      origin: {
        x: btnRect.left + btnRect.width / 2 - sectionRect.left,
        y: btnRect.top + btnRect.height / 2 - sectionRect.top,
      },
      target: {
        x: panelRect.left + panelRect.width / 2 - sectionRect.left,
        y: panelRect.top + panelRect.height / 2 - sectionRect.top,
      },
    })

    scheduledTimeouts.current.forEach(clearTimeout)
    scheduledTimeouts.current = []

    setWeaveId(id => id + 1)
    setIsWeaving(true)

    const threadMs = THREAD_DURATION * 1000
    scheduledTimeouts.current.push(
      setTimeout(() => setIlluminateSignal(Date.now()), threadMs),
      setTimeout(() => setIsWeaving(false), threadMs + CARD_ILLUMINATE_SPAN),
    )
  }

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <HeroBackground hoveredCard={hoveredCard} parallax={{ x: parallaxX, y: parallaxY }} />
      <SilkThread parallax={{ x: parallaxX, y: parallaxY }} />
      <FeatureThreadWeave
        active={isWeaving}
        origin={threadGeometry?.origin}
        target={threadGeometry?.target}
        weaveId={weaveId}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-24 pb-28 lg:pt-32 lg:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-10 xl:gap-16 items-start">
          <motion.div style={{ x: headlineX, y: headlineY }}>
            <HeroContent onWatchFeatures={handleWatchFeatures} />
          </motion.div>
          <motion.div
            className="lg:pl-4 xl:pl-6 lg:pt-[76px] w-full max-w-[560px] mx-auto lg:mx-0 lg:max-w-none"
            style={{ x: dashboardX, y: dashboardY }}
          >
            <AIWorkforceDashboard
              onCardHover={setHoveredCard}
              panelRef={workforcePanelRef}
              illuminateSignal={illuminateSignal}
              activeSection={activeSection}
            />
          </motion.div>
        </div>
      </div>

      <ScrollIndicator />
    </section>
  )
}
