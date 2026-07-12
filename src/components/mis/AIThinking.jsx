import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

const EASE = [0.16, 1, 0.3, 1]

// Each status message holds for 300–500ms (spec) — three beats total, so
// the AI reads as fast, not as loading. No bars, no spinners: the orb and
// its data particles are the only motion.
const MESSAGE_MS = 420

// Deterministic particle ring — radius / duration / delay per particle
const PARTICLES = [
  { r: 96, d: 2.1, delay: 0 },
  { r: 118, d: 2.7, delay: 0.35 },
  { r: 84, d: 1.9, delay: 0.7 },
  { r: 128, d: 3.1, delay: 0.15 },
  { r: 104, d: 2.4, delay: 1.05 },
  { r: 90, d: 2.2, delay: 1.4 },
  { r: 122, d: 2.9, delay: 0.55 },
  { r: 110, d: 2.5, delay: 1.75 },
]

// Scene 2 — the interface blurs away and the AI thinks.
export default function AIThinking({ question, onComplete }) {
  const reduced = usePrefersReducedMotion()
  const messages = question.thinking
  const [msgIndex, setMsgIndex] = useState(0)

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(onComplete, 350)
      return () => clearTimeout(t)
    }
    if (msgIndex >= messages.length - 1) {
      const t = setTimeout(onComplete, MESSAGE_MS)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setMsgIndex(i => i + 1), MESSAGE_MS)
    return () => clearTimeout(t)
  }, [msgIndex, messages.length, onComplete, reduced])

  return (
    <motion.div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center"
      style={{
        background: 'color-mix(in srgb, var(--bg-primary) 55%, transparent)',
        backdropFilter: 'blur(16px) saturate(140%)',
        WebkitBackdropFilter: 'blur(16px) saturate(140%)',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(6px)' }}
      transition={{ duration: 0.3, ease: EASE }}
      role="status"
      aria-live="polite"
    >
      <motion.div
        className="relative flex items-center justify-center"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <div className="misx-orb">
          <div className="misx-orb-halo" aria-hidden="true" />
        </div>
        {!reduced &&
          PARTICLES.map((p, i) => (
            <span
              key={i}
              className="misx-orb-particle"
              style={{ '--r': `${p.r}px`, '--d': `${p.d}s`, '--delay': `${p.delay}s` }}
              aria-hidden="true"
            />
          ))}
      </motion.div>

      <div className="h-8 mt-12 overflow-visible">
        <AnimatePresence mode="wait">
          <motion.p
            key={reduced ? 'static' : msgIndex}
            className="text-[15px] font-medium tracking-[0.01em]"
            style={{ color: 'var(--text-secondary)' }}
            initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            {reduced ? messages[0] : messages[msgIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
