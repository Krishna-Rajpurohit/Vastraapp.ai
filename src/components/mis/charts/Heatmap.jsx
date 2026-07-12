import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../../../utilities/usePrefersReducedMotion'
import ChartCard, { ChartTip } from './ChartCard'
import { SEQ, fmt } from '../misChartTheme'

const EASE = [0.16, 1, 0.3, 1]

// Sequential heatmap — one gold ramp, darker = larger value (the dark-mode
// ramp flips its anchor in CSS so magnitude always reads the same way).
// Cells fade in one by one; every cell shows its value so color is never
// the only channel.
export default function Heatmap({ chart, linked }) {
  const reduced = usePrefersReducedMotion()
  const wrapRef = useRef(null)
  const [tip, setTip] = useState(null)

  const flat = chart.values.flat()
  const min = Math.min(...flat)
  const max = Math.max(...flat)
  const step = v => {
    if (max === min) return 3
    const t = (v - min) / (max - min)
    return Math.min(6, Math.floor(t * 7))
  }
  // Steps 6–7 (0-indexed 5–6) are deep in light mode and bright in dark
  // mode — in both cases the surface color is the readable ink on them;
  // lighter steps keep primary ink. Tooltip + sr-table carry every value
  // regardless, so mid-ramp cells never gate reading on contrast.
  const ink = s => (s >= 5 ? 'var(--bg-primary)' : 'var(--text-primary)')

  const cols = chart.cols.length

  const showTip = (e, r, c) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const wb = wrap.getBoundingClientRect()
    const cb = e.currentTarget.getBoundingClientRect()
    setTip({
      x: ((cb.left + cb.width / 2 - wb.left) / wb.width) * 100,
      y: ((cb.top - wb.top) / wb.height) * 100,
      title: `${chart.rows[r]} — ${chart.cols[c]}`,
      lines: [{ label: '', value: fmt(chart.format, chart.values[r][c]) }],
    })
  }

  return (
    <ChartCard
      chart={chart}
      linked={linked}
      table={{
        head: ['', ...chart.cols],
        rows: chart.rows.map((row, r) => [row, ...chart.values[r].map(v => fmt(chart.format, v))]),
      }}
    >
      {active => (
        <div ref={wrapRef} className="relative">
          <div
            className="grid gap-[2px] items-stretch"
            style={{ gridTemplateColumns: `minmax(64px, 88px) repeat(${cols}, 1fr)` }}
          >
            <span aria-hidden="true" />
            {chart.cols.map(c => (
              <span
                key={c}
                className="text-[10.5px] text-center pb-1 truncate"
                style={{ color: 'var(--text-muted)' }}
              >
                {c}
              </span>
            ))}

            {chart.rows.map((row, r) => (
              <RowCells
                key={row}
                row={row}
                r={r}
                chart={chart}
                step={step}
                ink={ink}
                active={active}
                reduced={reduced}
                cols={cols}
                showTip={showTip}
                hideTip={() => setTip(null)}
              />
            ))}
          </div>
          <ChartTip tip={tip} />
        </div>
      )}
    </ChartCard>
  )
}

function RowCells({ row, r, chart, step, ink, active, reduced, cols, showTip, hideTip }) {
  return (
    <>
      <span
        className="text-[11px] pr-2 flex items-center truncate"
        style={{ color: 'var(--text-secondary)' }}
      >
        {row}
      </span>
      {chart.values[r].map((v, c) => {
        const s = step(v)
        return (
          <motion.div
            key={c}
            className="rounded-[4px] min-h-[32px] flex items-center justify-center text-[10px] font-medium cursor-default hover:ring-1 hover:ring-[var(--gold)]"
            style={{ background: SEQ[s], color: ink(s), fontVariantNumeric: 'tabular-nums' }}
            initial={{ opacity: 0 }}
            animate={active ? { opacity: 1 } : {}}
            transition={{
              duration: reduced ? 0 : 0.35,
              ease: EASE,
              delay: reduced ? 0 : (r * cols + c) * 0.03,
            }}
            onPointerEnter={e => showTip(e, r, c)}
            onPointerLeave={hideTip}
          >
            {fmt(chart.format, v)}
          </motion.div>
        )
      })}
    </>
  )
}
