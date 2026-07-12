import { motion, AnimatePresence } from 'framer-motion'

// Cinematic golden-thread weave — fired when "Watch AI Features" is clicked.
// Travels from the button to the AI Workforce panel, then hands off to the
// panel/card illumination pulses in AIWorkforceDashboard/AIAgentCard.
const EASE = [0.16, 1, 0.3, 1]
export const THREAD_DURATION = 0.6

function quadPoint(t, p0, p1, p2) {
  const mt = 1 - t
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  }
}

export default function FeatureThreadWeave({ active, origin, target, weaveId }) {
  if (!origin || !target) return null

  const dx = target.x - origin.x
  const dy = target.y - origin.y
  const midX = origin.x + dx * 0.5
  const controlY = Math.min(origin.y, target.y) - Math.max(70, Math.abs(dy) * 0.35 + 40)
  const control = { x: midX, y: controlY }
  const pathD = `M ${origin.x} ${origin.y} Q ${control.x} ${control.y} ${target.x} ${target.y}`

  const samples = [0, 0.2, 0.4, 0.6, 0.8, 1].map(t => quadPoint(t, origin, control, target))

  return (
    <AnimatePresence>
      {active && (
        <motion.svg
          key={weaveId}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 30, overflow: 'visible' }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: 'easeOut' } }}
        >
          <defs>
            <linearGradient id="weaveThreadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C8A96A" stopOpacity="0" />
              <stop offset="14%" stopColor="#3786D4" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#F0DFA0" />
              <stop offset="100%" stopColor="#4A7FC0" stopOpacity="0.95" />
            </linearGradient>
            <filter id="weaveGlowFilter" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* glow underlay — soft woven bloom */}
          <motion.path
            d={pathD}
            stroke="url(#weaveThreadGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            opacity={0.28}
            filter="url(#weaveGlowFilter)"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: THREAD_DURATION, ease: EASE }}
          />

          {/* core thread */}
          <motion.path
            d={pathD}
            stroke="url(#weaveThreadGrad)"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: THREAD_DURATION, ease: EASE }}
          />

          {/* fine highlight — woven-silk texture, timed a touch behind the core */}
          <motion.path
            d={pathD}
            stroke="#FFF8E7"
            strokeWidth="0.6"
            strokeLinecap="round"
            opacity={0.5}
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: THREAD_DURATION, ease: EASE, delay: 0.04 }}
          />

          {/* traveling glowing head — the thread "knows where it's going" */}
          <motion.circle
            r="4.5"
            fill="#C0DBF5"
            filter="url(#weaveGlowFilter)"
            initial={{ opacity: 0 }}
            animate={{
              cx: samples.map(p => p.x),
              cy: samples.map(p => p.y),
              opacity: [0, 1, 1, 1, 1, 0],
            }}
            transition={{ duration: THREAD_DURATION, ease: EASE, times: [0, 0.2, 0.4, 0.6, 0.8, 1] }}
          />

          {/* arrival bloom at the workforce panel */}
          <motion.circle
            cx={target.x}
            cy={target.y}
            r="6"
            fill="#3786D4"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.7, 0], scale: [0, 2.2, 2.8] }}
            transition={{ duration: 0.5, delay: THREAD_DURATION, ease: 'easeOut' }}
          />
        </motion.svg>
      )}
    </AnimatePresence>
  )
}
