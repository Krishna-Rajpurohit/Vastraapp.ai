import { useState } from 'react'
import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../utilities/usePrefersReducedMotion'
import { useCountUp } from '../../../utilities/useCountUp'
import ChartCard, { ChartTip } from './ChartCard'
import { SERIES, CONTEXT, fmt } from '../misChartTheme'

const SIZE = 240
const C = SIZE / 2
const R = 88
const STROKE = 30
const PAD_ANGLE = 2.5
const EASE = [0.16, 1, 0.3, 1]

// Donut for part-to-whole (≤5 slices). Slices reveal one by one; a trailing
// "Others"-style 5th slice wears the de-emphasis gray, never a 5th hue.
// The hero total counts up in the center.
export default function DonutChart({ chart, linked }) {
  const reduced = usePrefersReducedMotion()
  const [hover, setHover] = useState(null)

  const total = chart.slices.reduce((a, s) => a + s.value, 0)
  const color = i => (i < 4 ? SERIES[i] : CONTEXT)

  let angle = -90
  const arcs = chart.slices.map((s, i) => {
    const sweep = (s.value / total) * 360
    const a0 = angle + PAD_ANGLE / 2
    const a1 = angle + sweep - PAD_ANGLE / 2
    angle += sweep
    return { ...s, i, a0, a1, mid: (a0 + a1) / 2 }
  })

  const pt = (a, r) => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)]
  const arcPath = ({ a0, a1 }) => {
    const [x0, y0] = pt(a0, R)
    const [x1, y1] = pt(a1, R)
    return `M${x0.toFixed(2)},${y0.toFixed(2)}A${R},${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`
  }

  const tip =
    hover == null
      ? null
      : (() => {
          const a = arcs[hover]
          const [tx, ty] = pt(a.mid, R + STROKE / 2)
          return {
            x: (tx / SIZE) * 100,
            y: (ty / SIZE) * 100,
            title: a.label,
            lines: [
              { color: color(hover), label: '', value: fmt(chart.unit, a.value) },
              { label: 'Share', value: `${((a.value / total) * 100).toFixed(1)}%` },
            ],
          }
        })()

  return (
    <ChartCard
      chart={chart}
      linked={linked}
      table={{
        head: ['Slice', 'Value', 'Share'],
        rows: chart.slices.map(s => [
          s.label,
          fmt(chart.unit, s.value),
          `${((s.value / total) * 100).toFixed(1)}%`,
        ]),
      }}
    >
      {active => (
        <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7">
          <div className="relative flex-shrink-0 w-[200px]">
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full h-auto block" role="img" aria-label={chart.title}>
              {arcs.map(a => (
                <motion.path
                  key={a.label}
                  d={arcPath(a)}
                  fill="none"
                  stroke={color(a.i)}
                  strokeWidth={hover === a.i ? STROKE + 4 : STROKE}
                  strokeLinecap="butt"
                  style={{ transition: 'stroke-width 220ms ease' }}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={active ? { pathLength: 1, opacity: 1 } : {}}
                  transition={{
                    duration: reduced ? 0 : 0.55,
                    ease: EASE,
                    delay: reduced ? 0 : a.i * 0.16,
                  }}
                  onPointerEnter={() => setHover(a.i)}
                  onPointerLeave={() => setHover(null)}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <CenterTotal total={total} unit={chart.unit} active={active} />
              <span className="text-[10.5px] tracking-[0.14em] uppercase" style={{ color: 'var(--text-muted)' }}>
                Total
              </span>
            </div>
            <ChartTip tip={tip} />
          </div>

          <ul className="flex-1 w-full flex flex-col gap-2.5">
            {chart.slices.map((s, i) => (
              <motion.li
                key={s.label}
                className="flex items-center gap-2.5 text-[12.5px] cursor-default"
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                initial={{ opacity: 0, x: 8 }}
                animate={active ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: reduced ? 0 : 0.4, ease: EASE, delay: reduced ? 0 : 0.25 + i * 0.12 }}
              >
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color(i) }} aria-hidden="true" />
                <span className="flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {fmt(chart.unit, s.value)}
                </span>
                <span
                  className="w-11 text-right"
                  style={{ color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}
                >
                  {((s.value / total) * 100).toFixed(1)}%
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </ChartCard>
  )
}

function CenterTotal({ total, unit, active }) {
  const value = useCountUp(total, { start: active, duration: 1.2 })
  return (
    <span className="text-[21px] font-[680] tracking-[-0.02em]" style={{ color: 'var(--text-primary)' }}>
      {fmt(unit, value)}
    </span>
  )
}
