import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { LIBRARY_QUESTIONS } from './misData'

const EASE = [0.16, 1, 0.3, 1]

// The selected card holds its highlight for a beat before the AI takes over,
// so the click visibly registers before the thinking overlay fades in.
const SELECT_HOLD_MS = 550

const fadeUp = {
  hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: EASE },
  },
}

// Scene 1 — the Question Library. Every question the assistant can answer,
// visible at once: the visitor asks, the AI answers. Clicking a card
// highlights it (blue accent, soft glow, slight lift — the same linked-card
// language the dashboard uses), then hands the question to the AI.
export default function QuestionLibrary({ onAsk }) {
  const [selectedId, setSelectedId] = useState(null)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const handleSelect = question => {
    if (selectedId) return
    setSelectedId(question.id)
    timer.current = setTimeout(() => onAsk(question), SELECT_HOLD_MS)
  }

  return (
    <section className="relative min-h-screen">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-24">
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
            className="leading-[1.08] tracking-[-0.03em] text-[34px] sm:text-[44px] lg:text-[52px] font-[280] mb-5"
            style={{ color: 'var(--text-primary)' }}
          >
            Ask Your Business{' '}
            <span className="font-[680]" style={{ color: 'var(--gold)' }}>
              Anything
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-[15px] max-w-[520px] mb-12"
            style={{ color: 'var(--text-secondary)' }}
          >
            Choose a question. The AI answers with a full report — live KPIs,
            charts, insights and recommended actions.
          </motion.p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05, delayChildren: 0.4 } } }}
        >
          {LIBRARY_QUESTIONS.map(q => {
            const selected = selectedId === q.id
            return (
              <motion.button
                key={q.id}
                type="button"
                variants={fadeUp}
                onClick={() => handleSelect(q)}
                aria-pressed={selected}
                className={`misx-card px-6 py-6 text-left cursor-pointer${selected ? ' misx-card-linked' : ''}`}
                style={{
                  transform: selected ? 'translateY(-3px)' : undefined,
                  minHeight: 88,
                }}
              >
                <span
                  className="block text-[15.5px] leading-snug font-[450] tracking-[-0.01em]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {q.question}
                </span>
              </motion.button>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
