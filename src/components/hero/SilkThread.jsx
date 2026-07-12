import { motion, useTransform } from 'framer-motion'

const MAIN_PATH =
  'M -50,380 C 100,358 210,402 370,375 C 530,348 600,398 730,370'

const BRANCHES = [
  { d: 'M 730,370 Q 840,300 1000,240', delay: 0 },
  { d: 'M 730,370 Q 930,290 1220,240', delay: 0.1 },
  { d: 'M 730,370 Q 840,375 1000,400', delay: 0.2 },
  { d: 'M 730,370 Q 930,380 1220,400', delay: 0.3 },
  { d: 'M 730,370 Q 840,450 1000,570', delay: 0.4 },
  { d: 'M 730,370 Q 930,460 1220,570', delay: 0.5 },
]

const ENDPOINTS = [
  [1000, 240], [1220, 240],
  [1000, 400], [1220, 400],
  [1000, 570], [1220, 570],
]

const THREAD_DUR = 2.5
const BRANCH_START = 2.6
const BRANCH_DUR = 0.55
const EASE = [0.25, 0.1, 0.25, 1]

export default function SilkThread({ parallax }) {
  const threadX = useTransform(parallax.x, [-0.5, 0.5], [-10, 10])
  const threadY = useTransform(parallax.y, [-0.5, 0.5], [-10, 10])

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none hidden lg:block silk-breathe"
      style={{ zIndex: 5, x: threadX, y: threadY }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0.16 }}
      transition={{ duration: 2, delay: 5, ease: 'easeOut' }}
    >
      <svg
        viewBox="0 0 1440 900"
        className="w-full h-full silk-sway"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="silk" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C8A96A" stopOpacity="0" />
            <stop offset="8%" stopColor="#C8A96A" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#3786D4" />
            <stop offset="92%" stopColor="#C8A96A" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#C8A96A" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="silk-branch" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3786D4" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#C8A96A" stopOpacity="0.15" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="dot-glow">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {/* Main thread — glow layer */}
        <motion.path
          d={MAIN_PATH}
          stroke="url(#silk)"
          strokeWidth="8"
          strokeLinecap="round"
          opacity={0.22}
          filter="url(#glow)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: THREAD_DUR, ease: EASE }}
        />

        {/* Main thread — core */}
        <motion.path
          d={MAIN_PATH}
          stroke="url(#silk)"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: THREAD_DUR, ease: EASE }}
        />

        {/* Main thread — highlight */}
        <motion.path
          d={MAIN_PATH}
          stroke="#F0DFA0"
          strokeWidth="0.6"
          strokeLinecap="round"
          opacity={0.45}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: THREAD_DUR, ease: EASE }}
        />

        {/* Thread head — bright point traveling along the path */}
        <circle r="5" fill="#E8D5A0" opacity="0.9" filter="url(#dot-glow)">
          <animateMotion
            dur={`${THREAD_DUR}s`}
            fill="freeze"
            path={MAIN_PATH}
          />
          <animate
            attributeName="opacity"
            values="0;0.9;0.9;0"
            keyTimes="0;0.05;0.85;1"
            dur={`${THREAD_DUR}s`}
            fill="freeze"
          />
          <animate
            attributeName="r"
            values="3;5;4;2"
            keyTimes="0;0.2;0.8;1"
            dur={`${THREAD_DUR}s`}
            fill="freeze"
          />
        </circle>
        <circle r="2" fill="#FFF8E7" opacity="0.8">
          <animateMotion
            dur={`${THREAD_DUR}s`}
            fill="freeze"
            path={MAIN_PATH}
          />
          <animate
            attributeName="opacity"
            values="0;0.8;0.8;0"
            keyTimes="0;0.05;0.85;1"
            dur={`${THREAD_DUR}s`}
            fill="freeze"
          />
        </circle>

        {/* Branch paths */}
        {BRANCHES.map((b, i) => (
          <g key={i}>
            <motion.path
              d={b.d}
              stroke="#C8A96A"
              strokeWidth="4"
              strokeLinecap="round"
              opacity={0.12}
              filter="url(#glow)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: BRANCH_DUR, delay: BRANCH_START + b.delay, ease: EASE }}
            />
            <motion.path
              d={b.d}
              stroke="url(#silk-branch)"
              strokeWidth="1"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: BRANCH_DUR, delay: BRANCH_START + b.delay, ease: EASE }}
            />
          </g>
        ))}

        {/* Branch endpoint pulses */}
        {ENDPOINTS.map(([cx, cy], i) => (
          <g key={`ep-${i}`}>
            <motion.circle
              cx={cx} cy={cy} r="8"
              fill="#C8A96A"
              filter="url(#dot-glow)"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.3, scale: 1 }}
              transition={{
                duration: 0.5,
                delay: BRANCH_START + BRANCHES[i].delay + BRANCH_DUR,
                ease: 'easeOut',
              }}
            />
            <motion.circle
              cx={cx} cy={cy} r="3"
              fill="#3786D4"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.8, scale: 1 }}
              transition={{
                duration: 0.4,
                delay: BRANCH_START + BRANCHES[i].delay + BRANCH_DUR + 0.1,
                type: 'spring',
                stiffness: 300,
                damping: 20,
              }}
            />
          </g>
        ))}

        {/* Hub node at branch origin */}
        <motion.circle
          cx="730" cy="370" r="4"
          fill="#3786D4"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0.6], scale: [0, 1.5, 1] }}
          transition={{ duration: 0.8, delay: THREAD_DUR, ease: 'easeOut' }}
        />
        <motion.circle
          cx="730" cy="370" r="12"
          fill="none"
          stroke="#C8A96A"
          strokeWidth="1"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 0.4, 0.15], scale: [0, 1.8, 2.2] }}
          transition={{ duration: 1.2, delay: THREAD_DUR, ease: 'easeOut' }}
        />
      </svg>
    </motion.div>
  )
}
