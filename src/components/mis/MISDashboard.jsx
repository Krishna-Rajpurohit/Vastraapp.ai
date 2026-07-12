import { useState } from 'react'
import { motion } from 'framer-motion'
import KPISection from './KPISection'
import MISChart from './charts/MISChart'
import AIInsightPanel from './AIInsightPanel'
import BusinessOutcome from './BusinessOutcome'
import LaunchCTA from './LaunchCTA'

const EASE = [0.16, 1, 0.3, 1]

// Scene 3+ — the dashboard comes alive progressively: header → KPI tiles →
// charts → AI explanation → business outcome → CTA. Hovering a KPI lights
// up the chart it comes from. `onBack` is optional — the continuous
// experience runs without any manual controls.
export default function MISDashboard({ question, onBack }) {
  const [linkedChart, setLinkedChart] = useState(null)

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-24 lg:pt-28 pb-20 flex flex-col gap-6 sm:gap-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {onBack && (
          <button type="button" onClick={onBack} className="btn-secondary mb-7 text-[13.5px]" style={{ padding: '9px 16px' }}>
            <svg
              width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Ask another question
          </button>
        )}

        <p
          className="text-[11.5px] font-semibold tracking-[0.22em] uppercase mb-3"
          style={{ color: 'var(--gold)' }}
        >
          AI Business Intelligence
        </p>
        <h1
          className="text-[26px] sm:text-[32px] lg:text-[36px] font-[350] tracking-[-0.02em] leading-tight max-w-[760px]"
          style={{ color: 'var(--text-primary)' }}
        >
          {question.question}
        </h1>
        <p className="text-[13px] mt-3" style={{ color: 'var(--text-muted)' }}>
          <span
            className="active-dot inline-block w-1.5 h-1.5 rounded-full mr-2 align-middle"
            style={{ background: 'var(--gold)' }}
            aria-hidden="true"
          />
          Analysed just now · Data through June 2026 · Sample textile business
        </p>
      </motion.div>

      {/* KPI row */}
      <KPISection kpis={question.kpis} onLink={setLinkedChart} />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-start">
        {question.charts.map((chart, i) => (
          <motion.div
            key={chart.id}
            className={chart.type === 'timeline' ? 'lg:col-span-2' : undefined}
            initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.75 + i * 0.2 }}
          >
            <MISChart chart={chart} linked={linkedChart === chart.id} />
          </motion.div>
        ))}
      </div>

      <AIInsightPanel insight={question.insight} />
      <BusinessOutcome outcome={question.outcome} />
      <LaunchCTA onAskAnother={onBack} />
    </div>
  )
}
