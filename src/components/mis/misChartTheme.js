// Chart color roles for the MIS experience. The actual hex values live in
// index.css as `--misx-*` custom properties (light + dark), validated with
// the dataviz six checks against both surfaces — charts reference the roles
// so theme switching needs no JS. Series color follows the entity, never its
// rank; slot order is the CVD-safety mechanism and must not be re-sorted.

export const SERIES = [
  'var(--misx-s1)',
  'var(--misx-s2)',
  'var(--misx-s3)',
  'var(--misx-s4)',
]

// Sequential sapphire ramp, low → high magnitude (heatmap cells)
export const SEQ = [
  'var(--misx-seq-1)',
  'var(--misx-seq-2)',
  'var(--misx-seq-3)',
  'var(--misx-seq-4)',
  'var(--misx-seq-5)',
  'var(--misx-seq-6)',
  'var(--misx-seq-7)',
]

export const GOOD = 'var(--misx-good)'
export const BAD = 'var(--misx-bad)'
export const WARN = 'var(--misx-warn)'
export const GRID = 'var(--misx-grid)'
export const AXIS = 'var(--misx-axis)'

// De-emphasis stroke for context series (emphasis form: one series in the
// accent hue, the rest recede)
export const CONTEXT = 'var(--text-muted)'

// ₹ formatting in Indian business units — lakh / crore, the way a textile
// owner actually reads revenue.
export function formatINR(value) {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 1e7) return `${sign}₹${trimZero((abs / 1e7).toFixed(abs >= 1e9 ? 0 : 1))}Cr`
  if (abs >= 1e5) return `${sign}₹${trimZero((abs / 1e5).toFixed(1))}L`
  if (abs >= 1e3) return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`
  return `${sign}₹${Math.round(abs)}`
}

export function formatNum(value) {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 1e5) return `${sign}${trimZero((abs / 1e5).toFixed(1))}L`
  if (abs >= 1e4) return `${sign}${trimZero((abs / 1e3).toFixed(1))}K`
  if (abs >= 1e3) return `${sign}${Math.round(abs).toLocaleString('en-IN')}`
  return `${sign}${Math.round(abs)}`
}

export function formatPct(value) {
  return `${trimZero(value.toFixed(1))}%`
}

function trimZero(str) {
  return str.replace(/\.0$/, '')
}

// value formatter lookup used by KPI cards and chart axes/tooltips
export const FORMATTERS = {
  inr: formatINR,
  num: formatNum,
  pct: formatPct,
  days: v => `${Math.round(v * 10) / 10} days`,
  m: v => `${formatNum(v)} m`,
  kg: v => `${formatNum(v)} kg`,
  raw: v => `${Math.round(v * 10) / 10}`,
}

export function fmt(kind, value) {
  return (FORMATTERS[kind] || FORMATTERS.raw)(value)
}
