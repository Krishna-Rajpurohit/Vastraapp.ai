import { useId, useState } from 'react'
import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../utilities/usePrefersReducedMotion'
import ChartCard, { ChartTip } from './ChartCard'
import { SERIES, GRID, AXIS } from '../misChartTheme'
import { fmt } from '../misChartTheme'
import { niceMax, ticks } from './chartUtils'

const W = 560
const H = 260
const PAD = { l: 52, r: 18, t: 16, b: 28 }
const EASE = [0.16, 1, 0.3, 1]

// Line / area chart. Lines draw themselves (pathLength), an optional area
// wash flows in left→right behind a single series, the latest point carries
// a live pulse, and a crosshair tooltip follows the pointer.
export default function LineChart({ chart, linked }) {
  const reduced = usePrefersReducedMotion()
  const clipId = useId()
  const [hoverI, setHoverI] = useState(null)

  const labels = chart.labels
  const n = labels.length
  const max = niceMax(Math.max(...chart.series.flatMap(s => s.values)))
  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const x = i => PAD.l + (i * plotW) / (n - 1)
  const y = v => PAD.t + plotH * (1 - v / max)

  const linePath = values =>
    values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')

  const areaPath = values =>
    `${linePath(values)}L${x(n - 1).toFixed(1)},${(PAD.t + plotH).toFixed(1)}L${PAD.l},${(
      PAD.t + plotH
    ).toFixed(1)}Z`

  const labelStep = Math.ceil(n / 8)
  const dur = reduced ? 0 : 1.4

  const handleMove = e => {
    const rect = e.currentTarget.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((svgX - PAD.l) / plotW) * (n - 1))
    setHoverI(Math.max(0, Math.min(n - 1, i)))
  }

  const tip =
    hoverI == null
      ? null
      : {
          x: (x(hoverI) / W) * 100,
          y: (Math.min(...chart.series.map(s => y(s.values[hoverI]))) / H) * 100,
          title: labels[hoverI],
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
        head: ['Period', ...chart.series.map(s => s.name)],
        rows: labels.map((l, i) => [l, ...chart.series.map(s => fmt(chart.unit, s.values[i]))]),
      }}
    >
      {active => (
        <>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block"
            role="img"
            aria-label={chart.title}
            onPointerMove={handleMove}
            onPointerLeave={() => setHoverI(null)}
          >
            {/* gridlines + y ticks */}
            {ticks(max).map(t => (
              <g key={t}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth="1" />
                <text
                  x={PAD.l - 8}
                  y={y(t) + 3.5}
                  textAnchor="end"
                  fontSize="10.5"
                  fill="var(--text-muted)"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {fmt(chart.unit, t)}
                </text>
              </g>
            ))}
            <line
              x1={PAD.l} x2={W - PAD.r}
              y1={PAD.t + plotH} y2={PAD.t + plotH}
              stroke={AXIS} strokeWidth="1"
            />

            {/* x labels */}
            {labels.map((l, i) =>
              i % labelStep === 0 ? (
                <text
                  key={i}
                  x={x(i)}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--text-muted)"
                >
                  {l}
                </text>
              ) : null
            )}

            {/* area wash (single series) — flows in behind the line */}
            {chart.area && chart.series.length === 1 && (
              <>
                <clipPath id={clipId}>
                  <motion.rect
                    x={PAD.l}
                    y={0}
                    height={H}
                    initial={{ width: 0 }}
                    animate={active ? { width: plotW } : {}}
                    transition={{ duration: dur, ease: EASE, delay: reduced ? 0 : 0.2 }}
                  />
                </clipPath>
                <path
                  d={areaPath(chart.series[0].values)}
                  fill={SERIES[0]}
                  opacity="0.1"
                  clipPath={`url(#${clipId})`}
                />
              </>
            )}

            {/* annotation marker */}
            {chart.annotate && (
              <g>
                <line
                  x1={x(chart.annotate.index)} x2={x(chart.annotate.index)}
                  y1={PAD.t} y2={PAD.t + plotH}
                  stroke="var(--gold)" strokeWidth="1" opacity="0.55"
                />
                <text
                  x={Math.min(x(chart.annotate.index) + 6, W - 130)}
                  y={PAD.t + 10}
                  fontSize="10"
                  fill="var(--text-secondary)"
                >
                  {chart.annotate.text}
                </text>
              </g>
            )}

            {/* series lines */}
            {chart.series.map((s, si) => (
              <motion.path
                key={s.name}
                d={linePath(s.values)}
                fill="none"
                stroke={SERIES[si]}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={active ? { pathLength: 1 } : {}}
                transition={{ duration: dur, ease: EASE, delay: reduced ? 0 : si * 0.25 }}
              />
            ))}

            {/* end markers + selective end labels */}
            {chart.series.map((s, si) => {
              const lastV = s.values[n - 1]
              return (
                <motion.g
                  key={s.name}
                  initial={{ opacity: 0 }}
                  animate={active ? { opacity: 1 } : {}}
                  transition={{ delay: reduced ? 0 : dur + si * 0.25, duration: 0.3 }}
                >
                  {si === 0 && !reduced && (
                    <circle
                      className="active-dot"
                      cx={x(n - 1)} cy={y(lastV)} r="8"
                      fill={SERIES[si]} opacity="0.25"
                    />
                  )}
                  <circle
                    cx={x(n - 1)} cy={y(lastV)} r="4.5"
                    fill={SERIES[si]}
                    stroke="var(--bg-primary)" strokeWidth="2"
                  />
                  <text
                    x={x(n - 1)}
                    y={y(lastV) - 10}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight="600"
                    fill="var(--text-secondary)"
                  >
                    {fmt(chart.unit, lastV)}
                  </text>
                </motion.g>
              )
            })}

            {/* crosshair */}
            {hoverI != null && (
              <g>
                <line
                  x1={x(hoverI)} x2={x(hoverI)}
                  y1={PAD.t} y2={PAD.t + plotH}
                  stroke={AXIS} strokeWidth="1"
                />
                {chart.series.map((s, si) => (
                  <circle
                    key={si}
                    cx={x(hoverI)} cy={y(s.values[hoverI])} r="4"
                    fill={SERIES[si]}
                    stroke="var(--bg-primary)" strokeWidth="2"
                  />
                ))}
              </g>
            )}
          </svg>
          <ChartTip tip={tip} />
        </>
      )}
    </ChartCard>
  )
}
