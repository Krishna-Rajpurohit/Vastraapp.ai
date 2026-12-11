import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCountUp } from '../../utilities/useCountUp'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

const EASE = [0.16, 1, 0.3, 1]

const SECTIONS = [
  'Revenue Summary',
  'Sales Performance',
  'Customer Analysis',
  'Inventory Status',
  'Product Performance',
  'AI Recommendations',
]

const FIRST_STEP_MS = 800 // let the card land before the first ✓
const STEP_MS = 520
const SUCCESS_HOLD_MS = 2800 // success badge + glow stay readable before reset

// Scene 6 — the monthly MIS report compiles itself: each section checks off
// while the circular progress ring fills to 100%, then the success badge
// lands and the card glows once before the experience resets.
export default function MISReport({ onComplete }) {
  const reduced = usePrefersReducedMotion()
  const [step, setStep] = useState(0)
  const done = step >= SECTIONS.length

  useEffect(() => {
    if (reduced) {
      setStep(SECTIONS.length)
      return undefined
    }
    if (done) return undefined
    const t = setTimeout(() => setStep(s => s + 1), step === 0 ? FIRST_STEP_MS : STEP_MS)
    return () => clearTimeout(t)
  }, [step, done, reduced])

  useEffect(() => {
    if (!done) return undefined
    const t = setTimeout(onComplete, reduced ? 2000 : SUCCESS_HOLD_MS)
    return () => clearTimeout(t)
  }, [done, reduced, onComplete])

  const pct = useCountUp((step / SECTIONS.length) * 100, { duration: 0.5 })

  return (
    <section className="relative z-10 min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
      <div className="relative w-full max-w-[560px]">
        {/* Gold bloom — swells once when the report completes */}
        <motion.div
          className="absolute -inset-10 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(21, 153, 206, 0.28) 0%, transparent 65%)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: done ? [0, 1, 0.45] : 0 }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
          aria-hidden="true"
        />

        <div
          className="relative overflow-hidden rounded-3xl p-6 sm:p-8"
          style={{
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(24px) saturate(160%)',
            WebkitBackdropFilter: 'blur(24px) saturate(160%)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div className="glass-reflection-sweep" aria-hidden="true" />

          <div className="relative flex items-start justify-between gap-5 mb-6">
            <div>
              <p
                className="text-[11.5px] font-semibold tracking-[0.22em] uppercase mb-2.5"
                style={{ color: 'var(--gold)' }}
              >
                AI Report Generation
              </p>
              <h2
                className="text-[22px] sm:text-[24px] font-[350] tracking-[-0.02em]"
                style={{ color: 'var(--text-primary)' }}
              >
                Monthly MIS Report
              </h2>
              <p className="text-[12.5px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
                June 2026 · Sample textile business
              </p>
            </div>
            <ProgressRing pct={pct} />
          </div>

          <ul className="relative flex flex-col">
            {SECTIONS.map((label, i) => (
              <ReportRow key={label} label={label} index={i} checked={step > i} />
            ))}
          </ul>

          <div className="relative min-h-[54px] mt-5" role="status" aria-live="polite">
            <AnimatePresence>
              {done && (
                <motion.div
                  className="inline-flex items-center gap-2.5 rounded-full px-4 py-2.5"
                  style={{
                    background: 'color-mix(in srgb, var(--misx-good) 10%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--misx-good) 35%, transparent)',
                  }}
                  initial={{ opacity: 0, y: 12, filter: 'blur(5px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ delay: 0.35, duration: 0.6, ease: EASE }}
                >
                  <svg
                    width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="var(--misx-good)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    aria-hidden="true" className="flex-shrink-0"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 12.5l2.6 2.6L16 9.5" />
                  </svg>
                  <span
                    className="text-[13px] font-semibold"
                    style={{ color: 'var(--misx-good)' }}
                  >
                    Monthly MIS Report Generated Successfully
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

function ReportRow({ label, index, checked }) {
  return (
    <motion.li
      className="flex items-center gap-3 py-2.5"
      style={{ borderBottom: index < SECTIONS.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.15 + index * 0.07, duration: 0.5, ease: EASE }}
    >
      <span
        className="flex items-center justify-center w-[22px] h-[22px] rounded-full flex-shrink-0"
        style={{
          background: checked
            ? 'color-mix(in srgb, var(--misx-good) 14%, transparent)'
            : 'transparent',
          border: checked
            ? '1px solid color-mix(in srgb, var(--misx-good) 45%, transparent)'
            : '1px solid var(--border)',
          transition: 'background 300ms ease, border-color 300ms ease',
        }}
      >
        {checked && (
          <svg
            width="11" height="11" viewBox="0 0 24 24" fill="none"
            stroke="var(--misx-good)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true"
          >
            <motion.path
              d="M4 12.5l5 5L20 6.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </svg>
        )}
      </span>
      <span
        className="text-[14.5px]"
        style={{
          color: checked ? 'var(--text-primary)' : 'var(--text-muted)',
          transition: 'color 300ms ease',
        }}
      >
        {label}
      </span>
    </motion.li>
  )
}

function ProgressRing({ pct }) {
  const R = 30
  const C = 2 * Math.PI * R
  return (
    <div className="relative w-[76px] h-[76px] flex-shrink-0">
      <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90" aria-hidden="true">
        <circle cx="38" cy="38" r={R} fill="none" stroke="var(--border-subtle)" strokeWidth="5" />
        <circle
          cx="38" cy="38" r={R} fill="none"
          stroke="var(--gold)" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - pct / 100)}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-[15px] font-[680] tracking-[-0.02em]"
        style={{ color: 'var(--text-primary)' }}
      >
        {Math.round(pct)}%
      </span>
    </div>
  )
}
