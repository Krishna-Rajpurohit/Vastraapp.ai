import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AutoPrompt from './AutoPrompt'
import AIThinking from './AIThinking'
import MISDashboard from './MISDashboard'
import MISReport from './MISReport'
import { QUESTIONS } from './misData'

const EASE = [0.16, 1, 0.3, 1]

// How long the finished dashboard dwells before the report scene begins.
const DASHBOARD_MS = 16000

// Fisher–Yates on a copy — one shuffled order per visit, so consecutive
// cycles never repeat a question and every visit starts differently.
function shuffled(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// The continuous MIS experience — a self-running loop with no start, replay,
// or manual interaction: a business question types itself → the AI thinks →
// the dashboard comes alive → the monthly report compiles → everything
// gently resets and the next question begins. The prompt scene stays mounted
// (blurred beneath the thinking overlay) so Scene 2 reads as the interface
// itself dissolving, not a page swap.
export default function MISExperience() {
  const order = useMemo(() => shuffled(QUESTIONS), [])
  const [cycle, setCycle] = useState(0)
  const [scene, setScene] = useState('typing') // typing → thinking → dashboard → report → next cycle
  const question = order[cycle % order.length]

  const handleTyped = useCallback(() => setScene('thinking'), [])

  const handleThinkingComplete = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setScene('dashboard')
  }, [])

  // Scene 3–5 dwell, then the report begins.
  useEffect(() => {
    if (scene !== 'dashboard') return undefined
    const t = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'auto' })
      setScene('report')
    }, DASHBOARD_MS)
    return () => clearTimeout(t)
  }, [scene])

  // Scene 7 — reset and continue with a different question, forever.
  const handleReportComplete = useCallback(() => {
    setCycle(c => c + 1)
    setScene('typing')
  }, [])

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Ambient stage — same light language as the rest of the site */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="mesh-blob mesh-1" />
        <div className="mesh-blob mesh-2" />
        <div className="hero-vignette" />
      </div>

      <AnimatePresence mode="wait">
        {scene === 'dashboard' ? (
          <motion.div
            key={`dash-${cycle}`}
            initial={{ opacity: 0, y: 16, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 0.4, ease: EASE } }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <MISDashboard question={question} />
          </motion.div>
        ) : scene === 'report' ? (
          <motion.div
            key={`report-${cycle}`}
            initial={{ opacity: 0, y: 16, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 0.45, ease: EASE } }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <MISReport onComplete={handleReportComplete} />
          </motion.div>
        ) : (
          <motion.div
            key={`ask-${cycle}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 0.985,
              filter: 'blur(10px)',
              transition: { duration: 0.3, ease: EASE },
            }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <AutoPrompt
              question={question}
              active={scene === 'typing'}
              onComplete={handleTyped}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {scene === 'thinking' && (
          <AIThinking question={question} onComplete={handleThinkingComplete} />
        )}
      </AnimatePresence>
    </div>
  )
}
