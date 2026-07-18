import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import QuestionLibrary from './QuestionLibrary'
import AIThinking from './AIThinking'
import MISDashboard from './MISDashboard'
import MISReport from './MISReport'

const EASE = [0.16, 1, 0.3, 1]

// How long the finished dashboard dwells before the report scene begins.
const DASHBOARD_MS = 16000

// The interactive MIS experience — the visitor asks, the AI answers: a
// question is chosen from the library → the AI thinks → the dashboard comes
// alive → the monthly report compiles → the library returns for the next
// question. The library stays mounted (blurred beneath the thinking overlay)
// so Scene 2 reads as the interface itself dissolving, not a page swap.
export default function MISExperience() {
  const [scene, setScene] = useState('library') // library → thinking → dashboard → report → library
  const [question, setQuestion] = useState(null)

  const handleAsk = useCallback(q => {
    setQuestion(q)
    setScene('thinking')
  }, [])

  const handleThinkingComplete = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setScene('dashboard')
  }, [])

  // The dashboard dwells, then the report begins.
  useEffect(() => {
    if (scene !== 'dashboard') return undefined
    const t = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'auto' })
      setScene('report')
    }, DASHBOARD_MS)
    return () => clearTimeout(t)
  }, [scene])

  // Back to the library — via the report completing or "Ask another question".
  const handleBackToLibrary = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setQuestion(null)
    setScene('library')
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
            key={`dash-${question.id}`}
            initial={{ opacity: 0, y: 16, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 0.4, ease: EASE } }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <MISDashboard question={question} onBack={handleBackToLibrary} />
          </motion.div>
        ) : scene === 'report' ? (
          <motion.div
            key={`report-${question.id}`}
            initial={{ opacity: 0, y: 16, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 0.45, ease: EASE } }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <MISReport onComplete={handleBackToLibrary} />
          </motion.div>
        ) : (
          <motion.div
            key="library"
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
            <QuestionLibrary onAsk={handleAsk} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {scene === 'thinking' && question && (
          <AIThinking question={question} onComplete={handleThinkingComplete} />
        )}
      </AnimatePresence>
    </div>
  )
}
