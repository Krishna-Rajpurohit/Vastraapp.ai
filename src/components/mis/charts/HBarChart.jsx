import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../utilities/usePrefersReducedMotion'
import ChartCard from './ChartCard'
import { SERIES, fmt } from '../misChartTheme'
import { niceMax } from './chartUtils'

const EASE = [0.16, 1, 0.3, 1]

// Horizontal bar chart — one nominal series, so every bar wears slot 1 and
// each value is direct-labeled at the row end (no hover needed to read it).
export default function HBarChart({ chart, linked }) {
  const reduced = usePrefersReducedMotion()
  const max = niceMax(Math.max(...chart.items.map(i => i.value)))

  return (
    <ChartCard
      chart={chart}
      linked={linked}
      table={{
        head: ['Item', 'Value'],
        rows: chart.items.map(i => [i.label, fmt(chart.unit, i.value)]),
      }}
    >
      {active => (
        <div className="flex flex-col gap-[15px] pt-1">
          {chart.items.map((item, i) => (
            <motion.div
              key={item.label}
              className="group"
              initial={{ opacity: 0, x: -10 }}
              animate={active ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: reduced ? 0 : 0.5, ease: EASE, delay: reduced ? 0 : i * 0.09 }}
            >
              <div className="flex items-baseline justify-between gap-3 mb-[5px]">
                <span className="text-[12.5px] truncate" style={{ color: 'var(--text-secondary)' }}>
                  {item.label}
                </span>
                <span
                  className="text-[12.5px] font-semibold flex-shrink-0"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {fmt(chart.unit, item.value)}
                </span>
              </div>
              <div
                className="w-full h-[10px] rounded-r-[4px] overflow-hidden"
                style={{ background: 'var(--misx-grid)' }}
              >
                <motion.div
                  className="h-full rounded-r-[4px] transition-[filter] duration-300 group-hover:brightness-110"
                  style={{ background: SERIES[0] }}
                  initial={{ width: 0 }}
                  animate={active ? { width: `${(item.value / max) * 100}%` } : {}}
                  transition={{
                    duration: reduced ? 0 : 0.9,
                    ease: EASE,
                    delay: reduced ? 0 : 0.15 + i * 0.09,
                  }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </ChartCard>
  )
}
