import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../utilities/usePrefersReducedMotion'
import ChartCard from './ChartCard'
import { fmt } from '../misChartTheme'

const EASE = [0.16, 1, 0.3, 1]
const STATUS_COLOR = {
  good: 'var(--misx-good)',
  warn: 'var(--misx-warn)',
  bad: 'var(--misx-bad)',
}
const STATUS_WORD = { good: 'Healthy', warn: 'Watch', bad: 'Critical' }

// Status meters — the fill carries severity, the track is the same hue at
// low opacity so state reads across the whole bar. Value + status word are
// always written out; color never carries the meaning alone.
export default function ProgressBars({ chart, linked }) {
  const reduced = usePrefersReducedMotion()

  return (
    <ChartCard
      chart={chart}
      linked={linked}
      table={{
        head: ['Item', 'Value', 'Status'],
        rows: chart.items.map(i => [i.label, fmt(chart.format, i.value), STATUS_WORD[i.status]]),
      }}
    >
      {active => (
        <div className="flex flex-col gap-[17px] pt-1">
          {chart.items.map((item, i) => {
            const color = STATUS_COLOR[item.status]
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                animate={active ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: reduced ? 0 : 0.45, ease: EASE, delay: reduced ? 0 : i * 0.1 }}
              >
                <div className="flex items-baseline justify-between gap-3 mb-[5px]">
                  <span className="text-[12.5px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {item.label}
                  </span>
                  <span className="flex items-baseline gap-2 flex-shrink-0">
                    <span className="text-[12.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {fmt(chart.format, item.value)}
                    </span>
                    <span className="text-[10.5px] tracking-[0.06em] uppercase" style={{ color }}>
                      {STATUS_WORD[item.status]}
                    </span>
                  </span>
                </div>
                <div
                  className="w-full h-[8px] rounded-full overflow-hidden"
                  style={{ background: `color-mix(in srgb, ${color} 14%, transparent)` }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={active ? { width: `${Math.min(100, (item.value / chart.max) * 100)}%` } : {}}
                    transition={{
                      duration: reduced ? 0 : 0.9,
                      ease: EASE,
                      delay: reduced ? 0 : 0.12 + i * 0.1,
                    }}
                  />
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </ChartCard>
  )
}
