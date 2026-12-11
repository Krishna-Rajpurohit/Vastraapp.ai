import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import WhyBusinessesLoveIt from '../components/photoshoot/WhyBusinessesLoveIt'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import GlowWave, { trackCursor } from '../components/GlowWave'
import { usePrefersReducedMotion } from '../utilities/usePrefersReducedMotion'
import fabricPhoto from '../../assets/images/AI Model Photoshoot Main Website WebP/fabric_photo.webp'
import modelPhoto from '../../assets/images/AI Model Photoshoot Main Website WebP/model_photo.webp'

const EASE = [0.16, 1, 0.3, 1]

// Click-to-transform phases: 'idle' (only fabric) → 'processing' (cinematic
// build sequence) → 'revealed' (model visible until the section is left).
// Choreography inside 'processing':
//   0ms    fabric illuminates, light pulse enters the thread
//   ~250ms AI core brightens
//   ~450ms blueprint construction lines draw
//   ~850ms particles gather toward the centre
//   ~1.3s  studio scan light activates
//   2.6s   → 'revealed': the model materialises out of blur
const PROCESSING_MS = 2600

const VIEWPORT_ONCE = { once: true, margin: '-80px' }

// Both comparison cards share this exact surface so they carry identical
// visual weight — same radius, border, shadow, and glass treatment.
const CARD_SURFACE = {
  background: 'var(--bg-glass)',
  backdropFilter: 'blur(16px) saturate(150%)',
  WebkitBackdropFilter: 'blur(16px) saturate(150%)',
  border: '1px solid var(--border)',
  boxShadow: 'var(--shadow-md)',
}

function Caption({ children, dimmed = false, accent = false }) {
  return (
    <motion.figcaption
      className="text-[12px] font-medium tracking-wide uppercase text-center"
      style={{
        color: accent ? 'var(--gold)' : 'var(--text-muted)',
        transition: 'color 500ms ease',
      }}
      initial={false}
      animate={{ opacity: dimmed ? 0.45 : 1 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {accent && (
        <span className="ps-caption-sparkle" aria-hidden="true">
          ✦{' '}
        </span>
      )}
      {children}
    </motion.figcaption>
  )
}

// Luminous thread binding the fabric to the AI workspace. Always present —
// a faint resting filament at idle (the two panels are never disconnected),
// it carries a travelling light pulse fabric → model while the AI works,
// then settles into a quietly undulating thread once the model is revealed
// (rotate-90 keeps the flow top → bottom on mobile, where the cards stack).
const FLOW_PATH = 'M2 16C12 6 22 26 36 16S58 8 64 15'
// Same command structure as FLOW_PATH so framer can morph between them —
// the revealed-state wave gently relaxes and tightens.
const FLOW_PATH_SOFT = 'M2 16C12 11 22 21 36 16S58 12 64 15'

function TransformFlow({ phase }) {
  const revealed = phase === 'revealed'
  const stateClass =
    phase === 'processing'
      ? 'ps-flow-hot'
      : revealed
        ? 'ps-flow-dim'
        : 'ps-flow-idle'
  return (
    <motion.div
      className="flex-shrink-0 flex items-center justify-center rotate-90 sm:rotate-0"
      aria-hidden="true"
      initial={false}
      animate={{ opacity: phase === 'idle' ? 0.6 : 1 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <svg width="72" height="32" viewBox="0 0 72 32" fill="none">
        <defs>
          <linearGradient id="psFlowGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.35" />
            <stop offset="55%" stopColor="var(--gold-bright)" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <motion.path
          className={`ps-flow-base ${stateClass}`}
          stroke="url(#psFlowGrad)"
          initial={false}
          animate={
            revealed
              ? { d: [FLOW_PATH, FLOW_PATH_SOFT, FLOW_PATH] }
              : { d: FLOW_PATH }
          }
          transition={
            revealed
              ? { duration: 6, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.3 }
          }
        />
        <path
          d="M58 8l9 7-9 8"
          className={`ps-flow-base ${stateClass}`}
          stroke="url(#psFlowGrad)"
        />
        {phase === 'processing' && (
          <path
            d={FLOW_PATH}
            pathLength="1"
            className="ps-flow-comet"
            stroke="var(--gold-bright)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
      </svg>
    </motion.div>
  )
}

// Cursor tilt ceiling — the fabric sample leans like a card held in hand,
// never like a game element.
const TILT_MAX = 3.5

function FabricVisual({ phase, onActivate }) {
  const idle = phase === 'idle'
  const reducedMotion = usePrefersReducedMotion()
  const rotateX = useSpring(useMotionValue(0), { stiffness: 160, damping: 22 })
  const rotateY = useSpring(useMotionValue(0), { stiffness: 160, damping: 22 })

  const handleTilt = e => {
    trackCursor(e) // feeds the sheen highlight (--mx/--my)
    if (!idle || reducedMotion) return
    const r = e.currentTarget.getBoundingClientRect()
    rotateX.set(-((e.clientY - r.top) / r.height - 0.5) * TILT_MAX * 2)
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * TILT_MAX * 2)
  }

  const resetTilt = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.figure
      className="flex-1 min-w-0 flex flex-col items-center gap-3"
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
    >
      <div className="relative w-full ps-fabric-wrap">
        {/* Ambient breathing glow — the card quietly invites the click */}
        {idle && <span className="ps-fabric-glow" aria-hidden="true" />}

        {/* Golden pulse radiating outward from the fabric on click */}
        {phase === 'processing' && (
          <motion.span
            className="absolute inset-0 rounded-2xl pointer-events-none z-10"
            style={{
              border: '1.5px solid var(--gold)',
              boxShadow: '0 0 34px rgba(21, 153, 206,0.35)',
            }}
            initial={{ opacity: 0.65, scale: 1 }}
            animate={{ opacity: 0, scale: 1.12 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        )}

        <motion.button
          type="button"
          onClick={onActivate}
          aria-label="Click the fabric to generate an AI fashion model"
          className={`relative block w-full aspect-[3/4] rounded-2xl overflow-hidden ${idle ? 'cursor-pointer' : 'cursor-default'}`}
          style={{
            ...CARD_SURFACE,
            rotateX,
            rotateY,
            transformPerspective: 900,
            transition: 'box-shadow 300ms ease, border-color 300ms ease',
          }}
          whileHover={idle ? { y: -4, scale: 1.012 } : {}}
          whileTap={idle ? { scale: 0.97 } : {}}
          onMouseMove={handleTilt}
          onMouseEnter={e => {
            if (!idle) return
            e.currentTarget.style.borderColor = 'rgba(21, 153, 206,0.45)'
            e.currentTarget.style.boxShadow =
              'var(--shadow-lg), 0 0 0 1px rgba(21, 153, 206,0.16), 0 0 44px rgba(21, 153, 206,0.24)'
          }}
          onMouseLeave={e => {
            resetTilt()
            e.currentTarget.style.borderColor = 'var(--border)'
            e.currentTarget.style.boxShadow = 'var(--shadow-md)'
          }}
        >
          <img
            src={fabricPhoto}
            alt="Original fabric"
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
            decoding="async"
          />

          {/* Textile-sample material pass — glass top edge, soft base
              shadow, and a cursor-following sheen across the weave */}
          <span className="ps-fabric-material" aria-hidden="true" />
          <span className="ps-fabric-sheen" aria-hidden="true" />

          {/* Concentric ripple breathing out from the fabric centre */}
          {idle && <span className="ps-fabric-ripple" aria-hidden="true" />}

          {/* Golden ripple flash inside the card at the moment of the press */}
          {phase === 'processing' && (
            <motion.span
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(21, 153, 206,0.28) 0%, transparent 65%)',
              }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 1, 0], scale: 1.6 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          )}

          {/* "Click Here" badge — sits on the fabric itself so the image
              reads as clickable at a glance; brightens on the same
              ps-fabric-wrap:hover trigger as the sheen/glow above. */}
          {idle && (
            <span className="ps-click-badge" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" fill="currentColor" stroke="none" />
                <path d="M13 13l6 6" />
              </svg>
              Click Here
            </span>
          )}

          <div className="glass-reflection-sweep" />
        </motion.button>

        {/* Slow luminous light travelling the card border while idle */}
        {idle && <span className="ps-border-ring" aria-hidden="true" />}
      </div>
      {/* Invisible spacer — keeps this figure's height matching
          ModelVisual's captioned figure so the two stay aligned now that
          the caption text itself has moved onto the fabric image. */}
      <Caption>
        <span style={{ visibility: 'hidden' }} aria-hidden="true">Click the fabric to begin</span>
      </Caption>
    </motion.figure>
  )
}

// Lit border once the model is revealed — the ambient bloom itself comes
// from the breathing glow span in the wrapper (same language as the fabric
// card's idle state), so the attention hands off left → right.
const REVEAL_GLOW = {
  borderColor: 'rgba(127, 204, 236, 0.6)',
}

// Blueprint construction lines drawn while the AI composes the shot —
// rule-of-thirds guides plus a faint figure armature (head, shoulders,
// centre line) sketched in viewBox units matching the card's 3:4 frame.
const CONSTRUCT_PATHS = [
  'M100 0V400',
  'M200 0V400',
  'M0 133H300',
  'M0 266H300',
  'M150 74a26 26 0 1 1 0.1 0',
  'M96 196C112 154 188 154 204 196',
  'M150 126V332',
]

// Soft particles gathering toward the centre as the model forms.
const PARTICLE_ANGLES = [15, 60, 105, 150, 195, 240, 285, 330]

function ModelVisual({ phase }) {
  const revealed = phase === 'revealed'
  const processing = phase === 'processing'
  return (
    <motion.figure
      className="flex-1 min-w-0 flex flex-col items-center gap-3"
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
    >
      <div className="relative w-full">
        {/* Attention hand-off — the breathing glow arrives here once the
            transformation completes */}
        {revealed && (
          <span className="ps-fabric-glow ps-fade-in" aria-hidden="true" />
        )}

        <motion.div
          className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden"
          style={{
            ...CARD_SURFACE,
            ...(revealed ? REVEAL_GLOW : {}),
            transition: 'border-color 300ms ease, box-shadow 300ms ease',
          }}
          whileHover={revealed ? { scale: 1.015 } : {}}
          transition={{ duration: 0.35, ease: EASE }}
          onMouseEnter={e => {
            if (!revealed) return
            e.currentTarget.style.borderColor = 'rgba(127, 204, 236, 0.8)'
            e.currentTarget.style.boxShadow =
              'var(--shadow-lg), 0 0 0 1.5px rgba(127, 204, 236, 0.6), 0 0 60px rgba(21, 153, 206, 0.5)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = revealed
              ? REVEAL_GLOW.borderColor
              : 'var(--border)'
            e.currentTarget.style.boxShadow = 'var(--shadow-md)'
          }}
        >
          {/* The AI workspace — blueprint grid, ambient light, and a
              breathing core. Alive while waiting, brightening while the AI
              works, and dissolving underneath the materialising model
              (kept mounted through the reveal so nothing pops out;
              ps-workspace-off pauses its loops once hidden). */}
          <motion.div
            className={`absolute inset-0 pointer-events-none${revealed ? ' ps-workspace-off' : ''}`}
            initial={false}
            animate={{ opacity: revealed ? 0 : 1 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span
              className="ps-blueprint-grid"
              data-hot={processing || undefined}
              aria-hidden="true"
            />
            <span className="ps-panel-ambient" aria-hidden="true" />

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
              <div
                className={`ps-ai-core${processing ? ' ps-core-hot' : ''}`}
                aria-hidden="true"
              >
                <span className="ps-ai-ring" />
                <span className="ps-ai-orb" />
              </div>
              <motion.span
                className="text-[11px] font-medium tracking-[0.14em] uppercase"
                style={{ color: 'var(--text-muted)' }}
                initial={false}
                animate={{ opacity: phase === 'idle' ? 1 : 0 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                Ready to Generate
              </motion.span>
            </div>
          </motion.div>

          {/* Blueprint construction lines sketching the composition */}
          {processing && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 300 400"
              fill="none"
              aria-hidden="true"
            >
              {CONSTRUCT_PATHS.map((d, i) => (
                <motion.path
                  key={d}
                  d={d}
                  stroke="rgba(21, 153, 206, 0.4)"
                  strokeWidth="1"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: [0, 0.75, 0.45] }}
                  transition={{
                    duration: 0.9,
                    delay: 0.45 + i * 0.1,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </svg>
          )}

          {/* Soft light particles gathering where the model will stand */}
          {processing && (
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              aria-hidden="true"
            >
              {PARTICLE_ANGLES.map((deg, i) => {
                const r = 92 + (i % 3) * 24
                return (
                  <motion.span
                    key={deg}
                    className="ps-particle"
                    initial={{
                      x: Math.cos((deg * Math.PI) / 180) * r,
                      y: Math.sin((deg * Math.PI) / 180) * r,
                      opacity: 0,
                      scale: 0.5,
                    }}
                    animate={{ x: 0, y: 0, opacity: [0, 0.9, 0], scale: 1 }}
                    transition={{
                      duration: 1.05,
                      delay: 0.85 + i * 0.06,
                      ease: 'easeIn',
                    }}
                  />
                )
              })}
            </div>
          )}

          {/* Studio lighting activates — a soft key light sweeping the set,
              repeating until the reveal */}
          {processing && (
            <motion.div
              className="absolute inset-x-0 h-24 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, transparent, rgba(21, 153, 206,0.18), transparent)',
              }}
              initial={{ top: '-20%', opacity: 0 }}
              animate={{ top: '108%', opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 0.85,
                delay: 1.3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          )}

          {/* Border illuminates clockwise as the energy arrives, then keeps
              orbiting while the AI works */}
          {processing && (
            <span
              className="ps-border-ring ps-model-trace"
              aria-hidden="true"
            />
          )}

          {/* The generated model stays mounted (so the browser prefetches it
              while hidden) and materialises out of light — blur and scale
              settle together, as if the studio pulls focus */}
          <motion.img
            src={modelPhoto}
            alt="AI generated fashion model wearing the fabric"
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
            decoding="async"
            initial={false}
            animate={
              revealed
                ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
                : { opacity: 0, scale: 1.05, filter: 'blur(14px)' }
            }
            transition={{ duration: 1.1, ease: EASE }}
          />

          {revealed && <div className="glass-reflection-sweep" />}
        </motion.div>

        {/* Slow travelling light around the border of the active result */}
        {revealed && (
          <span className="ps-border-ring ps-fade-in" aria-hidden="true" />
        )}
      </div>
      <Caption dimmed={!revealed}>Generated AI Fashion Model</Caption>
    </motion.figure>
  )
}

// Right-column narrative — problem → solution → experience → outcome,
// read down a single luminous rail instead of one uninterrupted paragraph.
const STORY = [
  {
    label: 'The problem',
    text: 'Traditional photoshoots need models, studios, stylists, and weeks of coordination — for every single design.',
  },
  {
    label: 'The solution',
    text: 'Vastra AI places your fabric on lifelike models, builds elegant studio-quality backgrounds, and frames every shot like a professional photographer.',
  },
  {
    label: 'The experience',
    text: 'No prompts. No editing. No complicated workflows.',
  },
  {
    label: 'The outcome',
    text: 'Create Studio-Quality Product Images Without Expensive Photoshoots',
    emphasis: true,
  },
]

// Opens the existing interactive AI Model Photoshoot experience in a new tab
// (its own route, PhotoshootStudioPage) — this info page stays open in the
// original tab. A real anchor rather than window.open() so it behaves like
// any other link: middle-click, ctrl/cmd-click, "open in new tab", and
// keyboard activation all work without extra handling. Needs `rel="opener"`:
// Chromium/Firefox apply noopener by default to target="_blank" hyperlink
// *activation* (unlike window.open()) even with no rel attribute at all, and
// the Home button in that tab needs `window.opener` to find its way back
// here (see Navbar's handleHomeClick). Verified with Playwright — a real
// click on the same anchor with no `rel` loses window.opener; `rel="opener"`
// restores it.
const STUDIO_HREF = '/ai-model-photoshoot/studio'

// `titleAs` — heading level for the section title: 'h2' on the landing page
// (Hero owns the h1 there), 'h1' when this section opens its dedicated page.
export default function PhotoshootHeroSection({ titleAs = 'h2' }) {
  const [phase, setPhase] = useState('idle')
  const sectionRef = useRef(null)
  const processingTimer = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => () => clearTimeout(processingTimer.current), [])

  // Replay rule: the completed comparison persists while the visitor stays in
  // the section; leaving the viewport (or a reload) re-arms the interaction.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          clearTimeout(processingTimer.current)
          setPhase('idle')
        }
      },
      { threshold: 0 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleFabricClick = () => {
    setPhase(current => {
      if (current !== 'idle') return current
      clearTimeout(processingTimer.current)
      processingTimer.current = setTimeout(
        () => setPhase('revealed'),
        reducedMotion ? 300 : PROCESSING_MS,
      )
      return 'processing'
    })
  }

  return (
    <section
      id="ai-model-photoshoot"
      ref={sectionRef}
      className="relative overflow-hidden"
    >
      {/* Studio lighting composition — a soft key light, an ambient fill,
          and one architectural beam. Light entering the room, never a
          decorated background. */}
      <div className="ps-stage-light" aria-hidden="true">
        <span className="ps-stage-key" />
        <span className="ps-stage-fill" />
        <span className="ps-stage-beam" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-24 lg:pt-36 lg:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 xl:gap-20 items-center">
          {/* LEFT COLUMN — title, then the fabric → model transformation */}
          <div className="flex flex-col items-center lg:items-start">
            {/* The shared AI-employee product title system; ps-title adds
                the polished-glass gradient to the blue word */}
            <AIEmployeeTitle
              standalone
              as={titleAs}
              line1="AI Model"
              gold="Photoshoot"
              className="ps-title w-full mb-8 text-center lg:text-left"
            />

            <div className="w-full flex flex-col sm:flex-row items-center gap-5 sm:gap-4">
              <FabricVisual phase={phase} onActivate={handleFabricClick} />
              <TransformFlow phase={phase} />
              <ModelVisual phase={phase} />
            </div>

            <motion.a
              href={STUDIO_HREF}
              target="_blank"
              rel="opener"
              className="btn-primary btn-glow mt-8"
              data-emphasis={phase === 'revealed' ? 'true' : undefined}
              onMouseMove={trackCursor}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
            >
              <GlowWave />
              Try it Now
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.a>
          </div>

          {/* RIGHT COLUMN — lead, guided story rail, insight card */}
          <div className="flex flex-col items-start">
            <motion.p
              className="text-[17px] sm:text-[19px] lg:text-[20px] font-[350] tracking-[-0.01em] mb-8"
              style={{ color: 'var(--text-secondary)' }}
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
            >
              Convert ordinary product photos into premium catalogue-ready
              visuals using AI. Generate professional model photoshoots, remove
              or replace backgrounds, enhance image quality, create lifestyle
              images, and produce marketing-ready content that helps your
              products stand out across websites, catalogues, and social media.
            </motion.p>

            <div className="ps-story max-w-[540px]">
              {STORY.map((step, i) => (
                <motion.div
                  key={step.label}
                  className="ps-story-step"
                  initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={VIEWPORT_ONCE}
                  transition={{
                    duration: 0.7,
                    delay: 0.38 + i * 0.12,
                    ease: EASE,
                  }}
                >
                  <span className="ps-story-label">{step.label}</span>
                  <p
                    className={`text-[15px] sm:text-[16px] leading-[1.7]${step.emphasis ? ' font-medium' : ''}`}
                    style={{
                      color: step.emphasis
                        ? 'var(--text-primary)'
                        : 'var(--text-secondary)',
                    }}
                  >
                    {step.text}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              className="w-full"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
            >
              <WhyBusinessesLoveIt />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
