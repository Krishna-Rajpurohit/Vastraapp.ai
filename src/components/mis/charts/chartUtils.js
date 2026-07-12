// Small scale helpers shared by the MIS chart components.

// Round a raw maximum up to a clean axis ceiling (1/2/2.5/4/5/8 × 10^n)
export function niceMax(v) {
  if (v <= 0) return 1
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 4 ? 4 : n <= 5 ? 5 : n <= 8 ? 8 : 10
  return m * p
}

// Evenly spaced tick values from 0 to max inclusive
export function ticks(max, count = 4) {
  const out = []
  for (let i = 0; i <= count; i++) out.push((max / count) * i)
  return out
}

// Split a category label onto at most two lines for column-chart x-axes
export function splitLabel(label, maxChars = 10) {
  if (label.length <= maxChars) return [label]
  const words = label.split(' ')
  if (words.length === 1) return [label]
  let first = words[0]
  let i = 1
  while (i < words.length && (first + ' ' + words[i]).length <= maxChars) {
    first += ' ' + words[i]
    i++
  }
  const rest = words.slice(i).join(' ')
  return rest ? [first, rest] : [first]
}
