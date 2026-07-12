import { useEffect, useState } from 'react'

// Single shared matchMedia query — one OS-level listener regardless of how many
// components call this hook. Each component subscribes to the module-level Set;
// when the OS preference changes, all subscribers are notified in one pass.
const QUERY = '(prefers-reduced-motion: reduce)'

let currentValue =
  typeof window !== 'undefined' && window.matchMedia(QUERY).matches

const subscribers = new Set()

if (typeof window !== 'undefined') {
  window.matchMedia(QUERY).addEventListener('change', e => {
    currentValue = e.matches
    subscribers.forEach(fn => fn(currentValue))
  })
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => currentValue)

  useEffect(() => {
    // Re-read at mount in case the preference changed between module init and
    // the first render (e.g. server-side hydration mismatch).
    setReduced(currentValue)
    subscribers.add(setReduced)
    return () => subscribers.delete(setReduced)
  }, [])

  return reduced
}
