import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import WhyBusinessesLoveIt from '../components/photoshoot/WhyBusinessesLoveIt'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import fabricPhoto from '../../assets/images/AI Model Photoshoot Main Website WebP/fabric_photo.webp'
import modelPhoto from '../../assets/images/AI Model Photoshoot Main Website WebP/model_photo.webp'

const EASE = [0.16, 1, 0.3, 1]

// Click-to-transform phases: 'idle' (only fabric) → 'processing' (pulse,
// arrow, AI shimmer) → 'revealed' (model visible until the section is left).
const PROCESSING_MS = 850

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

function Caption({ children, dimmed = false }) {
  return (
    <motion.figcaption
      className="text-[12px] font-medium tracking-wide uppercase text-center"
      style={{ color: 'var(--text-muted)' }}
      initial={false}
      animate={{ opacity: dimmed ? 0.45 : 1 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {children}
    </motion.figcaption>
  )
}

function TransformArrow({ phase }) {
  const visible = phase !== 'idle'
  return (
    <motion.div
      className="flex-shrink-0 flex items-center justify-center rotate-90 sm:rotate-0"
      style={{ color: 'var(--gold)' }}
      aria-hidden="true"
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <motion.svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={
          phase === 'processing'
            ? { x: [0, 4, 0], opacity: [1, 0.55, 1] }
            : { x: 0, opacity: 1 }
        }
        transition={
          phase === 'processing'
            ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3 }
        }
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </motion.svg>
    </motion.div>
  )
}

function FabricVisual({ phase, onActivate }) {
  const idle = phase === 'idle'
  return (
    <motion.figure
      className="flex-1 min-w-0 flex flex-col items-center gap-3"
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
    >
      <div className="relative w-full">
        {/* Golden pulse radiating outward from the fabric on click */}
        {phase === 'processing' && (
          <motion.span
            className="absolute inset-0 rounded-2xl pointer-events-none z-10"
            style={{
              border: '1.5px solid var(--gold)',
              boxShadow: '0 0 34px rgba(42, 91, 150,0.35)',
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
            transition: 'box-shadow 300ms ease',
          }}
          whileHover={idle ? { y: -4 } : {}}
          whileTap={idle ? { scale: 0.97 } : {}}
          onMouseEnter={e => {
            if (idle) e.currentTarget.style.boxShadow = 'var(--shadow-lg)'
          }}
          onMouseLeave={e => {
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

          {/* Golden ripple flash inside the card at the moment of the press */}
          {phase === 'processing' && (
            <motion.span
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(42, 91, 150,0.28) 0%, transparent 65%)',
              }}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 1, 0], scale: 1.6 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          )}

          <div className="glass-reflection-sweep" />
        </motion.button>
      </div>
      <Caption>Click on Any Fabric</Caption>
    </motion.figure>
  )
}

function ModelVisual({ phase }) {
  const revealed = phase === 'revealed'
  return (
    <motion.figure
      className="flex-1 min-w-0 flex flex-col items-center gap-3"
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
    >
      <motion.div
        className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden"
        style={{
          ...CARD_SURFACE,
          transition: 'border-color 300ms ease, box-shadow 300ms ease',
        }}
        whileHover={revealed ? { scale: 1.015 } : {}}
        transition={{ duration: 0.35, ease: EASE }}
        onMouseEnter={e => {
          if (!revealed) return
          e.currentTarget.style.borderColor = 'rgba(42, 91, 150,0.45)'
          e.currentTarget.style.boxShadow =
            'var(--shadow-lg), 0 0 0 1px rgba(42, 91, 150,0.16), 0 0 36px rgba(42, 91, 150,0.2)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--border)'
          e.currentTarget.style.boxShadow = 'var(--shadow-md)'
        }}
      >
        {/* AI processing shimmer — a soft golden scan line sweeping the
            canvas where the model is about to appear */}
        {phase === 'processing' && (
          <motion.div
            className="absolute inset-x-0 h-20 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, transparent, rgba(42, 91, 150,0.2), transparent)',
            }}
            initial={{ top: '-18%', opacity: 0 }}
            animate={{ top: '108%', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.85, ease: 'easeInOut' }}
          />
        )}

        {/* The generated model stays mounted (so the browser prefetches it
            while hidden) and fades in with a gentle rise + settle */}
        <motion.img
          src={modelPhoto}
          alt="AI generated fashion model wearing the fabric"
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
          decoding="async"
          initial={false}
          animate={
            revealed
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 16, scale: 0.98 }
          }
          transition={{ duration: 0.7, ease: EASE }}
        />

        {revealed && <div className="glass-reflection-sweep" />}
      </motion.div>
      <Caption dimmed={!revealed}>Generated AI Fashion Model</Caption>
    </motion.figure>
  )
}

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

export default function PhotoshootHeroSection() {
  const [phase, setPhase] = useState('idle')
  const sectionRef = useRef(null)
  const processingTimer = useRef(null)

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
      { threshold: 0 }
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
        PROCESSING_MS
      )
      return 'processing'
    })
  }

  return (
    <section
      id="ai-model-photoshoot"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-24 lg:pt-36 lg:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 xl:gap-20 items-center">
          {/* LEFT COLUMN — title, then the fabric → model transformation */}
          <div className="flex flex-col items-center lg:items-start">
            {/* The shared AI-employee product title system */}
            <AIEmployeeTitle
              standalone
              line1="AI Model"
              gold="Photoshoot"
              className="w-full mb-8 text-center lg:text-left"
            />

            <div className="w-full flex flex-col sm:flex-row items-center gap-5 sm:gap-4">
              <FabricVisual phase={phase} onActivate={handleFabricClick} />
              <TransformArrow phase={phase} />
              <ModelVisual phase={phase} />
            </div>

            <motion.a
              href={STUDIO_HREF}
              target="_blank"
              rel="opener"
              className="btn-primary mt-8"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
            >
              Style a Model
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.a>
          </div>

          {/* RIGHT COLUMN — subheading, description, collapsible checklist */}
          <div className="flex flex-col items-start">
            <motion.p
              className="text-[17px] sm:text-[19px] lg:text-[20px] font-[350] tracking-[-0.01em] mb-6"
              style={{ color: 'var(--text-secondary)' }}
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
            >
              Transform a simple garment into a premium fashion photoshoot in
              minutes, without hiring models, booking studios, or learning
              complex AI tools.
            </motion.p>

            <motion.div
              className="text-[15px] sm:text-[16px] leading-[1.75] max-w-[540px] flex flex-col gap-4"
              style={{ color: 'var(--text-secondary)' }}
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.7, delay: 0.42, ease: EASE }}
            >
              <p>
                Imagine uploading a single garment image and watching it
                become a complete fashion campaign.
              </p>
              <p>
                Vastra AI automatically places your designs on lifelike AI
                models, generates elegant studio-quality backgrounds, and
                creates professional catalog images ready for your website,
                marketplace, or social media.
              </p>
              <p>
                No prompts.
                <br />
                No editing.
                <br />
                No complicated workflows.
              </p>
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Just beautiful results.
              </p>
            </motion.div>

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
