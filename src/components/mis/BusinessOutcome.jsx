import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useCountUp } from '../../utilities/useCountUp'
import { fmt } from './misChartTheme'

const EASE = [0.16, 1, 0.3, 1]

const TONE_COLOR = {
  gold: 'var(--misx-s1)',
  good: 'var(--misx-good)',
  warn: 'var(--misx-warn)',
  bad: 'var(--misx-bad)',
}

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
}

const tile = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: EASE },
  },
}

// Scene 5 — the business outcome summary. Numeric values count up; verdict
// values fade in. The card floats gently once settled.
export default function BusinessOutcome({ outcome }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <div ref={ref} className="misx-float">
      <motion.div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(24px) saturate(160%)',
          WebkitBackdropFilter: 'blur(24px) saturate(160%)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-md)',
        }}
        variants={container}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
      >
        <div className="glass-reflection-sweep" aria-hidden="true" />

        <motion.div variants={tile} className="relative flex items-center gap-2.5 mb-6">
          <h2
            className="text-[12px] font-semibold tracking-[0.2em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            Business Outcome
          </h2>
          <div
            className="flex-1 h-px"
            style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
            aria-hidden="true"
          />
        </motion.div>

        <div className="relative grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-7">
          {outcome.metrics.map(metric => (
            <motion.div key={metric.label} variants={tile}>
              <p
                className="text-[10.5px] font-semibold tracking-[0.12em] uppercase mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                {metric.label}
              </p>
              <MetricValue metric={metric} active={inView} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

function MetricValue({ metric, active }) {
  const color = TONE_COLOR[metric.tone] || 'var(--text-primary)'
  if (metric.num != null && metric.format) {
    return <CountedValue metric={metric} active={active} color={color} />
  }
  return (
    <span className="text-[21px] sm:text-[23px] font-[680] tracking-[-0.02em]" style={{ color }}>
      {metric.display}
    </span>
  )
}

function CountedValue({ metric, active, color }) {
  const value = useCountUp(metric.num, { start: active, duration: 1.5 })
  // The display string is authoritative (e.g. "+18%", "₹12.4L") — re-derive
  // its animated form with the same formatter, keeping any sign prefix.
  const prefix = metric.display.startsWith('+') ? '+' : ''
  return (
    <span className="text-[21px] sm:text-[23px] font-[680] tracking-[-0.02em]" style={{ color }}>
      {prefix}
      {fmt(metric.format, value)}
    </span>
  )
}
