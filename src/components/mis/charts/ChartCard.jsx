import { useRef } from 'react'
import { useInView } from 'framer-motion'

// Glass wrapper shared by every MIS chart: Card glass tier, title block,
// optional legend, a screen-reader table twin (every value stays reachable
// without hover or color), and an in-view flag so each chart draws itself
// only when it scrolls into frame. `children` is a render function that
// receives that flag.
export default function ChartCard({ chart, linked, legend, table, span2, children }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <div
      ref={ref}
      className={`misx-card relative overflow-hidden p-5 sm:p-6${linked ? ' misx-card-linked' : ''}${
        span2 ? ' lg:col-span-2' : ''
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-4">
        <div>
          <h3
            className="text-[14.5px] font-semibold tracking-[-0.01em]"
            style={{ color: 'var(--text-primary)' }}
          >
            {chart.title}
          </h3>
          {chart.subtitle && (
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {chart.subtitle}
            </p>
          )}
        </div>
        {legend && legend.length > 1 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {legend.map(item => (
              <span
                key={item.name}
                className="inline-flex items-center gap-1.5 text-[11.5px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: item.color }}
                  aria-hidden="true"
                />
                {item.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="relative">{children(inView)}</div>

      {table && (
        <table className="misx-sr-only">
          <caption>{chart.title}</caption>
          <thead>
            <tr>
              {table.head.map(h => (
                <th key={h} scope="col">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

// Small glass tooltip positioned in % of the chart body. `lines` items may
// carry a swatch color; text itself always wears text tokens.
export function ChartTip({ tip }) {
  if (!tip) return null
  return (
    <div className="misx-tip" style={{ left: `${tip.x}%`, top: `${tip.y}%` }}>
      {tip.title && (
        <div className="font-semibold mb-0.5" style={{ color: 'var(--text-primary)' }}>
          {tip.title}
        </div>
      )}
      {tip.lines.map((line, i) => (
        <div key={i} className="flex items-center gap-1.5">
          {line.color && (
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: line.color }}
              aria-hidden="true"
            />
          )}
          <span style={{ color: 'var(--text-secondary)' }}>{line.label}</span>
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {line.value}
          </span>
        </div>
      ))}
    </div>
  )
}
