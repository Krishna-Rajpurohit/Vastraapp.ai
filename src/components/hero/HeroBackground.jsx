import { useMemo } from 'react'
import { motion, useTransform } from 'framer-motion'

const PARTICLES = [
  { size: 2.5, top: '14%', left: '7%',   opacity: 0.18, dur: 19, delay: 0    },
  { size: 2,   top: '38%', left: '2.5%', opacity: 0.13, dur: 23, delay: 3.2  },
  { size: 3,   top: '67%', left: '11%',  opacity: 0.16, dur: 17, delay: 6.1  },
  { size: 2,   top: '82%', left: '4%',   opacity: 0.12, dur: 25, delay: 1.4  },
  { size: 2.5, top: '22%', left: '19%',  opacity: 0.10, dur: 21, delay: 4.5  },
  { size: 2,   top: '72%', left: '24%',  opacity: 0.11, dur: 20, delay: 8.2  },
  { size: 2.5, top: '9%',  left: '44%',  opacity: 0.08, dur: 22, delay: 2.1  },
  { size: 2,   top: '90%', left: '39%',  opacity: 0.12, dur: 18, delay: 5.7  },
  { size: 3,   top: '18%', right: '14%', opacity: 0.10, dur: 24, delay: 7.3  },
  { size: 2,   top: '52%', right: '7%',  opacity: 0.09, dur: 19, delay: 9.1  },
  { size: 2.5, top: '78%', right: '19%', opacity: 0.12, dur: 21, delay: 3.6  },
  { size: 2,   top: '42%', right: '29%', opacity: 0.08, dur: 26, delay: 6.8  },
]

const SPOTLIGHT_POSITIONS = [
  { top: '-22%', right: '8%'  },
  { top: '-12%', right: '-6%' },
  { top: '-8%',  right: '8%'  },
  { top: '2%',   right: '-6%' },
  { top: '6%',   right: '8%'  },
  { top: '16%',  right: '-6%' },
  { top: '-2%',  right: '1%'  },
]

export default function HeroBackground({ hoveredCard, parallax }) {
  const spotlight = useMemo(() => {
    if (hoveredCard === null || hoveredCard === undefined) {
      return { top: '-16%', right: '-4%' }
    }
    return SPOTLIGHT_POSITIONS[hoveredCard] ?? { top: '-16%', right: '-4%' }
  }, [hoveredCard])

  const glowX = useTransform(parallax.x, [-0.5, 0.5], [-5, 5])
  const glowY = useTransform(parallax.y, [-0.5, 0.5], [-5, 5])

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      {/* Soft vignette around the edges */}
      <div className="hero-vignette" />

      {/* Ambient sweeping light — sunlight drifting through a showroom */}
      <div className="ambient-sweep" />

      <motion.div className="absolute inset-0" style={{ x: glowX, y: glowY }}>
        {/* Layer 2: Silver diagonal gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, transparent 40%, rgba(168,162,156,0.04) 60%, transparent 80%)',
          }}
        />

        {/* Layer 3: Warm gold ambient center */}
        <div
          className="absolute inset-0 bg-glow-breathe"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 60% 50%, rgba(21, 153, 206,0.05) 0%, transparent 65%)',
          }}
        />

        {/* Layer 4: Animated mesh blobs */}
        <div className="mesh-blob mesh-1" />
        <div className="mesh-blob mesh-2" />
        <div className="mesh-blob mesh-3" />
        <div className="mesh-blob mesh-4" />
      </motion.div>

      {/* Layer 5: Floating particles */}
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          className="particle"
          style={{
            width: p.size,
            height: p.size,
            top: p.top,
            left: p.left,
            right: p.right,
            opacity: p.opacity,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      {/* Layer 6: Responsive spotlight — reacts to card hover */}
      <div
        className="hero-spotlight"
        style={{
          top: spotlight.top,
          right: spotlight.right,
        }}
      />
    </div>
  )
}
