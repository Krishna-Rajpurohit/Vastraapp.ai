import { motion } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'

const EASE = [0.16, 1, 0.3, 1]

const VIEWPORT = { once: true, margin: '-100px' }

/* ── Reveal timeline (seconds, one scroll trigger) ────────────────────────
   0.0  canvas powers on (ambient glow fades in)
   0.3  blueprint grid becomes visible
   0.5  workflow lines draw themselves
   1.3  nodes illuminate, energy pulses begin flowing
   1.7  light converges toward the centre
   1.95 the title materializes out of that energy
   2.2  supporting copy settles
   2.45 cards follow — then the whole system idles. */
// Same choreography as before, just compressed to half the wait — the
// section was firing its title/cards too late after scrolling into view.
const T = {
  glow: 0,
  grid: 0.15,
  draw: 0.25,
  nodes: 0.65,
  converge: 0.85,
  title: 0.98,
  copy: 1.1,
  cards: 1.23,
}

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.6',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

// Static shell — the interactive workflow workspace and the unified
// GSAP/ScrollTrigger motion pass land in later steps, same as every section.
const FEATURES = [
  {
    title: 'Smart Delivery Planner',
    description:
      'Teach Vastra your delivery workflow one time. From then on, pick the customer, design and quantity — the complete delivery plan rebuilds itself in seconds.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <path d="M1 5h13v11H1z" />
        <path d="M14 9h4l4 4v3h-8z" />
        <circle cx="6" cy="19" r="2" />
        <circle cx="18" cy="19" r="2" />
      </svg>
    ),
  },
  {
    title: 'Smart Purchase Order',
    description:
      'Save a purchase order once and Vastra remembers every detail. For repeat orders, just select the design and quantity to get a ready-to-send PO.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8M8 17h5" />
      </svg>
    ),
  },
  {
    title: 'Smart QR Generator',
    description:
      'One QR code covers every size of a design. Each scan recognises the size on its own and keeps inventory counts current — no per-size labels needed.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <path d="M14 14h3v3h-3zM21 14v.01M14 21h.01M18 18h3v3" />
      </svg>
    ),
  },
  {
    title: 'Smart Job Slip',
    description:
      'Record a production process once. When the next batch arrives, choose the design and quantity and the job slip regenerates instantly.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" />
        <rect x="8" y="2" width="8" height="4" rx="1" />
        <path d="M9 13l2 2 4-4" />
      </svg>
    ),
  },
]

/* ── The technology canvas ────────────────────────────────────────────────
   A schematic workflow network: two operation clusters feeding a central
   core that feeds two more — deliberate and symmetric, read left to right.
   Coordinates live in a 900×420 blueprint space stretched to the canvas. */
const NODES = [
  { x: 70, y: 210 },
  { x: 250, y: 115 },
  { x: 250, y: 305 },
  { x: 450, y: 210, core: true },
  { x: 650, y: 115 },
  { x: 650, y: 305 },
  { x: 830, y: 210 },
]

const LINKS = [
  'M 70 210 C 140 210, 180 115, 250 115',
  'M 70 210 C 140 210, 180 305, 250 305',
  'M 250 115 C 330 115, 370 210, 450 210',
  'M 250 305 C 330 305, 370 210, 450 210',
  'M 450 210 C 530 210, 570 115, 650 115',
  'M 450 210 C 530 210, 570 305, 650 305',
  'M 650 115 C 720 115, 760 210, 830 210',
  'M 650 305 C 720 305, 760 210, 830 210',
]

// Idle energy: one slow pulse per link, de-synced so the network reads as
// quietly exchanging light rather than cycling.
const PULSE = LINKS.map((d, i) => ({
  d,
  duration: 9 + (i % 4) * 2.5,
  delay: T.nodes + i * 1.15,
}))

const drawVariant = i => ({
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.1, delay: T.draw + i * 0.07, ease: EASE },
      opacity: { duration: 0.3, delay: T.draw + i * 0.07 },
    },
  },
})

const nodeVariant = i => ({
  hidden: { opacity: 0, scale: 0.4 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, delay: T.nodes + i * 0.09, ease: EASE },
  },
})

function TechnologyCanvas() {
  return (
    <div
      className="absolute inset-x-0 -top-12 -bottom-8 mx-auto w-full max-w-[940px] pointer-events-none"
      aria-hidden="true"
      style={{
        // The rectangle itself dissolves into the page — only its light
        // reveals it. No hard edges anywhere.
        maskImage:
          'radial-gradient(ellipse 72% 82% at 50% 45%, black 42%, transparent 94%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 72% 82% at 50% 45%, black 42%, transparent 94%)',
      }}
    >
      {/* LAYER 1 — ambient glow, breathing once the system is on */}
      <motion.div
        className="absolute inset-0 bg-glow-breathe"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(21, 153, 206, 0.11) 0%, rgba(21, 153, 206, 0.045) 45%, transparent 72%)',
        }}
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 1.1, delay: T.glow, ease: 'easeOut' } },
        }}
      />

      {/* LAYER 2 — glass reflections: the site's slow shine plus an
          occasional scanning beam crossing the display */}
      <motion.div
        className="absolute inset-0 overflow-hidden"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 1.2, delay: T.grid } },
        }}
      >
        <div className="glass-reflection-sweep" />
        <div className="sbp-scanline" style={{ animationDelay: `${T.cards + 3}s` }} />
      </motion.div>

      {/* LAYERS 3 + 4 — blueprint workflow network and its light pulses */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 900 420"
        preserveAspectRatio="none"
      >
        {/* Minimal blueprint grid, barely there */}
        <defs>
          <pattern id="sbp-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="var(--gold)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <motion.rect
          width="900"
          height="420"
          fill="url(#sbp-grid)"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 0.055, transition: { duration: 1.4, delay: T.grid } },
          }}
        />

        {/* Workflow lines drawing themselves */}
        {LINKS.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke="var(--gold)"
            strokeWidth="1"
            strokeOpacity="0.22"
            variants={drawVariant(i)}
          />
        ))}

        {/* Idle light pulses travelling the network, forever */}
        {PULSE.map(pulse => (
          <motion.path
            key={`pulse-${pulse.d}`}
            d={pulse.d}
            fill="none"
            stroke="var(--gold-bright)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeOpacity="0.5"
            pathLength="1"
            strokeDasharray="0.07 0.93"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { duration: 0.6, delay: pulse.delay } },
            }}
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: -1 }}
            transition={{
              duration: pulse.duration,
              delay: pulse.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Nodes — soft halo + point of light; the core sits beneath the
            title and reads slightly stronger */}
        {NODES.map((node, i) => (
          <motion.g key={`${node.x}-${node.y}`} variants={nodeVariant(i)}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.core ? 16 : 10}
              fill="var(--gold)"
              opacity="0.12"
            />
            <circle
              cx={node.x}
              cy={node.y}
              r={node.core ? 3.5 : 2.4}
              fill="var(--gold-bright)"
              opacity="0.85"
            />
          </motion.g>
        ))}
      </svg>

      {/* Convergence — two light streaks travel inward and meet beneath the
          title; a soft bloom hands the energy to the word itself. */}
      {[-1, 1].map(dir => (
        <motion.div
          key={dir}
          className="absolute top-[38%] left-1/2 h-px w-[150px]"
          style={{
            background:
              dir === -1
                ? 'linear-gradient(90deg, transparent, rgba(127, 204, 236, 0.9))'
                : 'linear-gradient(270deg, transparent, rgba(127, 204, 236, 0.9))',
            boxShadow: '0 0 12px rgba(127, 204, 236, 0.55)',
          }}
          variants={{
            hidden: { opacity: 0, x: dir * 380 - 75 },
            visible: {
              opacity: [0, 1, 0],
              x: -75,
              transition: { duration: 0.85, delay: T.converge, ease: 'easeIn' },
            },
          }}
        />
      ))}
      <motion.div
        className="absolute top-[24%] left-1/2 -translate-x-1/2 w-[440px] max-w-full h-[190px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(127, 204, 236, 0.28) 0%, transparent 65%)',
        }}
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: [0, 1, 0],
            transition: { duration: 1.2, delay: T.converge + 0.55, ease: 'easeOut' },
          },
        }}
      />
    </div>
  )
}

export default function SmartBusinessPlanningSection() {
  return (
    <section id="smart-business-planning" className="relative overflow-hidden">
      {/* Quiet page backdrop only — the cinematic layer lives in the
          technology canvas behind the title, not across the section. */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" style={{ opacity: 0.55 }} />
        <div className="hero-vignette" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-20 lg:pt-24 lg:pb-28">
        {/* One scroll trigger drives the whole timeline via variant
            propagation — canvas, title, copy and cards stay in sync. */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
        >
          {/* HERO STAGE — the technology canvas and the content it powers */}
          <div className="relative flex flex-col items-center text-center">
            <TechnologyCanvas />

            {/* LAYER 5 — the title, always the brightest element. It doesn't
                fade in; it materializes out of the converged energy. */}
            <motion.div
              className="relative"
              variants={{
                hidden: { opacity: 0, scale: 1.04, filter: 'blur(16px)' },
                visible: {
                  opacity: 1,
                  scale: 1,
                  filter: 'blur(0px)',
                  transition: { duration: 1.15, delay: T.title, ease: EASE },
                },
              }}
            >
              <AIEmployeeTitle as="h2" line1="Smart Business" gold="Planning" className="mb-6" />
            </motion.div>

            <motion.div
              className="relative text-[15px] sm:text-[16px] leading-[1.75] max-w-[640px] flex flex-col gap-4"
              style={{ color: 'var(--text-secondary)' }}
              variants={{
                hidden: { opacity: 0, y: 14, filter: 'blur(5px)' },
                visible: {
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                  transition: { duration: 0.8, delay: T.copy, ease: EASE },
                },
              }}
            >
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Know Today's Priorities. Take the Right Actions. Grow Every Day.
              </p>
              <p>
                Smart Business Planning acts as your{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  AI Business Manager
                </span>
                , analysing orders, inventory, production, and customer data to
                generate daily priorities. It recommends what to manufacture,
                dispatch, restock, and follow up on, helping you make faster
                decisions and run your business more efficiently.
              </p>
            </motion.div>
          </div>

          {/* FEATURE CARDS — calm, no cinematic layer. Premium glass and the
              subtle travelling blue edge only. */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12 text-left">
            {FEATURES.map((feature, i) => (
              <motion.article
                key={feature.title}
                variants={{
                  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    transition: { duration: 0.7, delay: T.cards + i * 0.12, ease: EASE },
                  },
                }}
                className="de-card relative overflow-hidden rounded-2xl p-5 flex flex-col"
              >
                <div
                  className="de-border-ring sbp-ring"
                  aria-hidden="true"
                  style={{ '--ring-delay': `${i * 2.75}s` }}
                />

                <span className="sbp-icon-orb mb-4" aria-hidden="true">
                  {feature.icon}
                </span>
                <h3
                  className="text-[15px] font-semibold leading-snug mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {feature.title}
                </h3>
                <p
                  className="text-[13.5px] leading-[1.7] m-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {feature.description}
                </p>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
