import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

const EASE = [0.16, 1, 0.3, 1]

// Scene 1 choreography: the stage settles, then the question types itself,
// pauses, stays readable for a beat, and hands off to the AI (Scene 2).
const START_MS = 900
const HOLD_MS = 1500

// Human typing texture — bursts, with rests at spaces and punctuation
// (same feel as the Data Entry Operator's ConversationPanel).
function humanDelay(prevChar) {
  if (prevChar && ',.?'.includes(prevChar)) return 200 + Math.random() * 140
  if (prevChar === ' ') return 55 + Math.random() * 70
  return 26 + Math.random() * 46
}

const fadeUp = {
  hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: EASE },
  },
}

// Scene 1 — the business question asks itself. No input, no chips: the
// visitor watches the AI's day unfold. Below the prompt, the dashboard
// waits as shimmering skeletons (they stay visible, blurred, through the
// thinking overlay of Scene 2).
export default function AutoPrompt({ question, active, onComplete }) {
  const reduced = usePrefersReducedMotion()
  const text = question.question
  const [typed, setTyped] = useState(0)
  const done = typed >= text.length

  useEffect(() => {
    if (!active) return undefined
    if (reduced) {
      setTyped(text.length)
      const t = setTimeout(onComplete, 1800)
      return () => clearTimeout(t)
    }
    if (done) {
      const t = setTimeout(onComplete, HOLD_MS)
      return () => clearTimeout(t)
    }
    const t = setTimeout(
      () => setTyped(c => c + 1),
      typed === 0 ? START_MS : humanDelay(text[typed - 1])
    )
    return () => clearTimeout(t)
  }, [active, reduced, done, typed, text, onComplete])

  return (
    <section className="relative min-h-screen">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-20">
        <motion.div
          className="flex flex-col items-center text-center"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.14 } } }}
        >
          <motion.p
            variants={fadeUp}
            className="text-[12px] font-semibold tracking-[0.22em] uppercase mb-5"
            style={{ color: 'var(--gold)' }}
          >
            Vastra AI · MIS Assistant
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="leading-[1.08] tracking-[-0.03em] text-[34px] sm:text-[44px] lg:text-[52px] font-[280] mb-9"
            style={{ color: 'var(--text-primary)' }}
          >
            Ask Your Business{' '}
            <span className="font-[680]" style={{ color: 'var(--gold)' }}>
              Anything
            </span>
          </motion.h1>

          {/* Prompt bar — the question types itself */}
          <motion.div variants={fadeUp} className="w-full max-w-[620px]">
            <div
              className="glass flex items-center gap-3 rounded-full px-5 py-3.5 text-left"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <svg
                width="17" height="17" viewBox="0 0 24 24" fill="none"
                stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true" className="flex-shrink-0"
              >
                <path d="M12 3l1.7 4.6L18 9.3l-4.3 1.7L12 15.6l-1.7-4.6L6 9.3l4.3-1.7z" />
                <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
              </svg>
              <p className="flex-1 min-w-0 text-[14.5px] leading-relaxed">
                <span className="misx-sr-only">{text}</span>
                <span aria-hidden="true" style={{ color: 'var(--text-primary)' }}>
                  {text.slice(0, typed)}
                  {!done && typed === 0 && (
                    <span style={{ color: 'var(--text-muted)' }}>
                      Ask anything about your business…
                    </span>
                  )}
                  {!done && <span className="dex-caret" />}
                </span>
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Scene 2 backdrop — skeleton dashboard shimmering in wait */}
        <div aria-hidden="true" className="mt-14 flex flex-col gap-5 sm:gap-6">
          <motion.div
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.5 } } }}
            initial="hidden"
            animate="visible"
          >
            {[0, 1, 2, 3].map(i => (
              <motion.div key={i} variants={fadeUp} className="misx-card p-4 sm:p-5">
                <div className="misx-skel h-3 w-2/3 mb-4" />
                <div className="misx-skel h-7 w-1/2 mb-3" />
                <div className="misx-skel h-3 w-1/3" />
              </motion.div>
            ))}
          </motion.div>
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.75 } } }}
            initial="hidden"
            animate="visible"
          >
            {[0, 1].map(i => (
              <motion.div key={i} variants={fadeUp} className="misx-card p-5 sm:p-6">
                <div className="misx-skel h-3.5 w-1/3 mb-2.5" />
                <div className="misx-skel h-3 w-1/2 mb-5" />
                <div className="misx-skel h-[150px] sm:h-[180px] w-full" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
