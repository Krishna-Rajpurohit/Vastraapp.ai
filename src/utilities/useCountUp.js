import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

// Animated number for KPI / outcome values. Counts from the previous value
// (0 on first run) to `target` whenever target changes, so live nudges glide
// instead of jumping. Reduced motion snaps straight to the target.
export function useCountUp(target, { duration = 1.4, start = true } = {}) {
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(0)
  const latest = useRef(0)

  useEffect(() => {
    if (!start) return undefined
    if (reduced) {
      latest.current = target
      setValue(target)
      return undefined
    }
    const controls = animate(latest.current, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: v => {
        latest.current = v
        setValue(v)
      },
    })
    return () => controls.stop()
  }, [target, start, reduced, duration])

  return value
}
