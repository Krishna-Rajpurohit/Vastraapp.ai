import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../utilities/usePrefersReducedMotion'
import ChartCard from './ChartCard'

const EASE = [0.16, 1, 0.3, 1]
const STATUS_COLOR = { good: 'var(--misx-good)', warn: 'var(--misx-warn)', bad: 'var(--misx-bad)' }
const STATUS_WORD = { good: 'On track', warn: 'Slipping', bad: 'Stuck' }

// Dispatch timeline — each shipment is a row of stage dots; the filled
// portion carries the shipment's status color and the current stage pulses.
// The delay reason is written beside every row, never color-alone.
export default function Timeline({ chart, linked }) {
  const reduced = usePrefersReducedMotion()
  const nStages = chart.stages.length

  return (
    <ChartCard
      chart={chart}
      linked={linked}
      span2
      table={{
        head: ['Order', 'Current stage', 'Status', 'Note'],
        rows: chart.items.map(it => [it.label, chart.stages[it.stage], STATUS_WORD[it.status], it.note]),
      }}
    >
      {active => (
        <div className="flex flex-col gap-5">
          {/* stage header — aligned with every row's track below */}
          <div className="hidden sm:grid gap-x-4" style={{ gridTemplateColumns: '2fr 3fr' }}>
            <span />
            <div className="flex justify-between px-[5px]">
              {chart.stages.map(s => (
                <span key={s} className="text-[10px] tracking-[0.05em] uppercase" style={{ color: 'var(--text-muted)' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>

          {chart.items.map((item, i) => {
            const color = STATUS_COLOR[item.status]
            const progress = item.stage / (nStages - 1)
            return (
              <motion.div
                key={item.label}
                className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] gap-x-4 gap-y-2 items-center"
                initial={{ opacity: 0, y: 10 }}
                animate={active ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: reduced ? 0 : 0.5, ease: EASE, delay: reduced ? 0 : i * 0.12 }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-semibold tracking-[0.05em] uppercase px-1.5 py-0.5 rounded-md flex-shrink-0"
                      style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}
                    >
                      {STATUS_WORD[item.status]}
                    </span>
                    <span className="text-[12.5px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.label}
                    </span>
                  </div>
                  <p className="text-[11.5px] mt-1" style={{ color: 'var(--text-muted)' }}>
                    {item.note}
                  </p>
                </div>

                <div className="relative flex items-center justify-between h-[22px]">
                  {/* track */}
                  <div
                    className="absolute left-[5px] right-[5px] h-[2px] rounded-full"
                    style={{ background: 'var(--misx-grid)' }}
                  />
                  {/* filled portion */}
                  <motion.div
                    className="absolute left-[5px] h-[2px] rounded-full"
                    style={{ background: color, maxWidth: 'calc(100% - 10px)' }}
                    initial={{ width: 0 }}
                    animate={active ? { width: `${progress * 100}%` } : {}}
                    transition={{ duration: reduced ? 0 : 0.9, ease: EASE, delay: reduced ? 0 : 0.15 + i * 0.12 }}
                  />
                  {chart.stages.map((s, si) => {
                    const reached = si <= item.stage
                    const current = si === item.stage
                    return (
                      <span
                        key={s}
                        className={`relative w-[10px] h-[10px] rounded-full flex-shrink-0${
                          current && !reduced ? ' active-dot' : ''
                        }`}
                        style={{
                          background: reached ? color : 'var(--bg-secondary)',
                          border: `2px solid ${reached ? color : 'var(--border-subtle)'}`,
                        }}
                        title={s}
                      />
                    )
                  })}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </ChartCard>
  )
}
