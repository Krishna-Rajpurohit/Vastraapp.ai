import { useCallback } from 'react'
import { useMotionValue, useSpring } from 'framer-motion'

// Subtle magnetic hover: the element leans a few pixels toward the pointer
// and springs back to rest on leave. Spread the returned handlers onto a
// framer-motion element and merge `style` into its style prop:
//
//   const magnet = useMagnetic(3)
//   <motion.button onMouseMove={magnet.onMouseMove}
//                  onMouseLeave={magnet.onMouseLeave}
//                  style={{ ...magnet.style, ... }} />
//
// `max` is the maximum pull in px — keep it small (2–4); magnetism should
// be felt, not seen.
export function useMagnetic(max = 3) {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 260, damping: 22 })
  const y = useSpring(rawY, { stiffness: 260, damping: 22 })

  const onMouseMove = useCallback(
    e => {
      const r = e.currentTarget.getBoundingClientRect()
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
      rawX.set(Math.max(-1, Math.min(1, dx)) * max)
      rawY.set(Math.max(-1, Math.min(1, dy)) * max)
    },
    [max, rawX, rawY]
  )

  const onMouseLeave = useCallback(() => {
    rawX.set(0)
    rawY.set(0)
  }, [rawX, rawY])

  return { style: { x, y }, onMouseMove, onMouseLeave }
}
