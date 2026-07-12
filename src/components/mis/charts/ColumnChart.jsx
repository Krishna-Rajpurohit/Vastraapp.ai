import { useState } from 'react'
import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../utilities/usePrefersReducedMotion'
import ChartCard, { ChartTip } from './ChartCard'
import { SERIES, GRID, AXIS, fmt } from '../misChartTheme'
import { niceMax, ticks, splitLabel } from './chartUtils'

const W = 560
const H = 280
const PAD = { l: 52, r: 14, t: 16, b: 40 }
const EASE = [0.16, 1, 0.3, 1]
const GAP = 2 // surface gap between touching marks

// Vertical columns — single, grouped (2 series) or stacked (≤4 series).
// Bars cap at 24px, grow upward from the baseline, rounded 4px at the
// data end only. Stacked segments are separated by a 2px surface gap.
export default function ColumnChart({ chart, linked }) {
  const reduced = usePrefersReducedMotion()
  const [hoverI, setHoverI] = useState(null)

  const n = chart.labels.length
  const stacked = !!chart.stacked
  const grouped = !stacked && chart.series.length > 1

  const sums = chart.labels.map((_, i) =>
    chart.series.reduce((acc, s) => acc + s.values[i], 0)
  )
  const max = niceMax(stacked ? Math.max(...sums) : Math.max(...chart.series.flatMap(s => s.values)))

  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const baseY = PAD.t + plotH
  const band = plotW / n
  const barW = grouped
    ? Math.min(20, band * 0.32)
    : Math.min(24, band * 0.44)
  const y = v => PAD.t + plotH * (1 - v / max)
  const hgt = v => (v / max) * plotH

  // Rounded only at the data end (top); square at the baseline
  const topRect = (bx, by, bw, bh, round) => {
    const r = round ? Math.min(4, bh) : 0
    return `M${bx},${by + bh}V${by + r}Q${bx},${by} ${bx + r},${by}H${bx + bw - r}Q${bx + bw},${by} ${bx + bw},${by + r}V${by + bh}Z`
  }

  const dur = reduced ? 0 : 0.7

  const tip =
    hoverI == null
      ? null
      : {
          x: ((PAD.l + hoverI * band + band / 2) / W) * 100,
          y: (y(stacked ? sums[hoverI] : Math.max(...chart.series.map(s => s.values[hoverI]))) / H) * 100,
          title: chart.labels[hoverI],
          lines: chart.series.map((s, si) => ({
            color: SERIES[si],
            label: chart.series.length > 1 ? s.name : '',
            value: fmt(chart.unit, s.values[hoverI]),
          })),
        }

  return (
    <ChartCard
      chart={chart}
      linked={linked}
      legend={chart.series.map((s, i) => ({ name: s.name, color: SERIES[i] }))}
      table={{
        head: ['Category', ...chart.series.map(s => s.name)],
        rows: chart.labels.map((l, i) => [l, ...chart.series.map(s => fmt(chart.unit, s.values[i]))]),
      }}
    >
      {active => (
        <>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block"
            role="img"
            aria-label={chart.title}
            onPointerLeave={() => setHoverI(null)}
          >
            {ticks(max).map(t => (
              <g key={t}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth="1" />
                <text
                  x={PAD.l - 8} y={y(t) + 3.5}
                  textAnchor="end" fontSize="10.5"
                  fill="var(--text-muted)"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {fmt(chart.unit, t)}
                </text>
              </g>
            ))}
            <line x1={PAD.l} x2={W - PAD.r} y1={baseY} y2={baseY} stroke={AXIS} strokeWidth="1" />

            {chart.labels.map((label, i) => {
              const cx = PAD.l + i * band + band / 2
              return (
                <g key={label}>
                  {splitLabel(label, 12).map((line, li) => (
                    <text
                      key={li}
                      x={cx} y={baseY + 14 + li * 11}
                      textAnchor="middle" fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {line}
                    </text>
                  ))}
                </g>
              )
            })}

            {chart.labels.map((label, i) => {
              const cx = PAD.l + i * band + band / 2
              if (stacked) {
                let acc = 0
                return (
                  <g key={label}>
                    {chart.series.map((s, si) => {
                      const v = s.values[i]
                      const segTopFull = y(acc + v)
                      const segH = Math.max(hgt(v) - (si < chart.series.length - 1 ? GAP : 0), 1)
                      const isTop = si === chart.series.length - 1
                      const d = topRect(cx - barW / 2, segTopFull, barW, segH, isTop)
                      acc += v
                      return (
                        <motion.path
                          key={s.name}
                          d={d}
                          fill={SERIES[si]}
                          style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
                          initial={{ scaleY: 0 }}
                          animate={active ? { scaleY: 1 } : {}}
                          transition={{
                            duration: dur, ease: EASE,
                            delay: reduced ? 0 : i * 0.07 + si * 0.12,
                          }}
                        />
                      )
                    })}
                  </g>
                )
              }
              return (
                <g key={label}>
                  {chart.series.map((s, si) => {
                    const v = s.values[i]
                    const bx = grouped
                      ? cx - barW - GAP / 2 + si * (barW + GAP)
                      : cx - barW / 2
                    return (
                      <g key={s.name}>
                        <motion.path
                          d={topRect(bx, y(v), barW, hgt(v), true)}
                          fill={SERIES[si]}
                          style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
                          initial={{ scaleY: 0 }}
                          animate={active ? { scaleY: 1 } : {}}
                          transition={{
                            duration: dur, ease: EASE,
                            delay: reduced ? 0 : i * 0.08 + si * 0.1,
                          }}
                        />
                        {!grouped && n <= 6 && (
                          <motion.text
                            x={cx} y={y(v) - 6}
                            textAnchor="middle" fontSize="10.5" fontWeight="600"
                            fill="var(--text-secondary)"
                            initial={{ opacity: 0 }}
                            animate={active ? { opacity: 1 } : {}}
                            transition={{ delay: reduced ? 0 : 0.5 + i * 0.08, duration: 0.3 }}
                          >
                            {fmt(chart.unit, v)}
                          </motion.text>
                        )}
                      </g>
                    )
                  })}
                </g>
              )
            })}

            {/* hover hit bands */}
            {chart.labels.map((_, i) => (
              <rect
                key={i}
                x={PAD.l + i * band} y={PAD.t}
                width={band} height={plotH}
                fill="transparent"
                onPointerEnter={() => setHoverI(i)}
              />
            ))}
          </svg>
          <ChartTip tip={tip} />
        </>
      )}
    </ChartCard>
  )
}
