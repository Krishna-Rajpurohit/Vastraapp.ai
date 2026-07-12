import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useCountUp } from '../../utilities/useCountUp'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { fmt } from './misChartTheme'

const EASE = [0.16, 1, 0.3, 1]

// Scene 3 opening beat — the four KPI tiles reveal one after another
// (Revenue → Profit → …), each counting up. Hovering a KPI highlights the
// chart it is derived from (via onLink → misx-card-linked).
export default function KPISection({ kpis, onLink }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {kpis.map((kpi, i) => (
        <motion.div
          key={kpi.label}
          initial={{ opacity: 0, y: 22, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.16 }}
        >
          <KPICard kpi={kpi} onLink={onLink} />
        </motion.div>
      ))}
    </div>
  )
}

function KPICard({ kpi, onLink }) {
  const reduced = usePrefersReducedMotion()
  // Live tiles drift ±0.3% every few seconds so the dashboard feels
  // connected to a running business, not a static screenshot.
  const [target, setTarget] = useState(kpi.value)
  useEffect(() => {
    if (!kpi.live || reduced) return undefined
    const id = setInterval(() => {
      setTarget(kpi.value * (1 + (Math.random() - 0.5) * 0.006))
    }, 4500)
    return () => clearInterval(id)
  }, [kpi.live, kpi.value, reduced])

  const value = useCountUp(target, { duration: 1.3 })

  const deltaGood = kpi.delta != null && (kpi.invertDelta ? kpi.delta < 0 : kpi.delta > 0)

  return (
    <div
      className="misx-card p-4 sm:p-5 h-full cursor-default"
      onPointerEnter={() => onLink(kpi.chartId || null)}
      onPointerLeave={() => onLink(null)}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span
          className="text-[11px] font-semibold tracking-[0.1em] uppercase truncate"
          style={{ color: 'var(--text-muted)' }}
        >
          {kpi.label}
        </span>
        {kpi.live && (
          <span className="flex items-center gap-1.5 flex-shrink-0" title="Live value">
            <span
              className="active-dot w-1.5 h-1.5 rounded-full"
              style={{ background: 'var(--gold)' }}
              aria-hidden="true"
            />
            <span className="text-[9.5px] tracking-[0.14em] uppercase" style={{ color: 'var(--gold)' }}>
              Live
            </span>
          </span>
        )}
      </div>

      <div
        className="text-[24px] sm:text-[27px] font-[680] tracking-[-0.02em] leading-none"
        style={{ color: 'var(--text-primary)' }}
      >
        {fmt(kpi.format, value)}
      </div>

      <div className="flex items-baseline gap-1.5 mt-2.5 min-h-[17px] flex-wrap">
        {kpi.delta != null && (
          <span
            className="text-[12px] font-semibold"
            style={{ color: deltaGood ? 'var(--misx-good)' : 'var(--misx-bad)' }}
          >
            {kpi.delta > 0 ? '↑' : '↓'} {Math.abs(kpi.delta)}%
          </span>
        )}
        {kpi.deltaLabel && (
          <span className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
            {kpi.deltaLabel}
          </span>
        )}
      </div>
    </div>
  )
}
