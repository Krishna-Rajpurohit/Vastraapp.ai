import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../utilities/usePrefersReducedMotion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import GlowWave, { trackCursor } from '../components/GlowWave'
import BookDemoButton from '../components/booking/BookDemoButton'

const EASE = [0.16, 1, 0.3, 1]

// Feature showcase for the AI Data Entry Operator — landing page section
// only. The interactive experience itself is the dedicated full-screen
// workspace at DataEntryExperiencePage; it opens in a new tab so the
// landing page stays open in the original one.
const EXPERIENCE_HREF = '/ai-data-entry-demo'

const VIEWPORT = { once: true, margin: '-100px' }

/* ── Scroll-entrance variants ─────────────────────────────────────────────
   Left column tells the story in order: screen recording → CTA → book-demo
   card. One whileInView trigger; per-piece delays do the staging (the MIS
   showcase pattern). The right column staggers heading lines → description →
   key capabilities. */
const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: EASE },
  },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.11 } },
}

const stageVariants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.8, delay: 0.1, ease: EASE },
  },
}

const frameVariants = {
  hidden: { opacity: 0, scale: 0.955, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.85, delay: 0.3, ease: EASE },
  },
}

const ringVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1.0, delay: 0.95, ease: 'easeOut' } },
}

const ctaVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.5, ease: EASE } },
}

const bookCardVariants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, delay: 0.65, ease: EASE },
  },
}

// Key Capabilities dropdown — the same expandable glass panel as the
// Photoshoot "Why Businesses Love It" component: quiet header, hairline
// divider, soft unfolding with a staggered per-item reveal.
const capsListVariants = {
  collapsed: { height: 0, opacity: 0, transition: { duration: 0.4, ease: EASE } },
  open: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.55, ease: EASE, staggerChildren: 0.06, delayChildren: 0.1 },
  },
}

const capsItemVariants = {
  collapsed: { opacity: 0, y: -6 },
  open: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
}

/* ── Simulated screen recording ───────────────────────────────────────────
   A lightweight looping demo standing in for the real capture: instruction
   typed → AI understanding → fields fill → documents generate → success.
   To go live with an actual recording, replace <ScreenDemo /> with:
     <div className="de-window-frame w-full">
       <video className="de-window w-full aspect-[16/10] object-cover"
              src="/videos/data-entry-demo.mp4" autoPlay muted loop playsInline />
       <motion.div className="de-border-ring" variants={ringVariants} aria-hidden="true" />
     </div> */
const PROMPT_TEXT =
  'Create an order for Rahul Textiles — 500 Kurtis, Blue, Sizes M & XL, delivery 15 December.'

const FORM_FIELDS = [
  { label: 'Customer', value: 'Rahul Textiles' },
  { label: 'Product', value: 'Kurti — Blue' },
  { label: 'Quantity', value: '500 pcs' },
  { label: 'Sizes', value: 'M, XL' },
  { label: 'Delivery Date', value: '15 December' },
  { label: 'Order Type', value: 'Sales Order' },
]

const DOCUMENTS = ['Sales Order #SO-1042', 'Invoice #INV-2210', 'Customer Record']

const IDLE = 0
const TYPING = 1
const THINKING = 2
const FILLING = 3
const DOCS = 4
const SUCCESS = 5
const RESET = 6

const TYPE_MS = 30

const PHASE_MS = {
  [IDLE]: 700,
  [TYPING]: PROMPT_TEXT.length * TYPE_MS + 450,
  [THINKING]: 1350,
  [FILLING]: FORM_FIELDS.length * 240 + 650,
  [DOCS]: DOCUMENTS.length * 320 + 700,
  [SUCCESS]: 2400,
  [RESET]: 550,
}

const STATUS = {
  [IDLE]: 'Awaiting your instruction…',
  [TYPING]: 'Receiving instruction…',
  [THINKING]: 'AI understanding your request…',
  [FILLING]: 'Filling every field automatically…',
  [DOCS]: 'Generating business documents…',
  [SUCCESS]: 'Every field filled accurately',
}

function CheckIcon({ size = 11, color = 'var(--gold)' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

function ScreenDemo() {
  const reduced = usePrefersReducedMotion()
  const frameRef = useRef(null)
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState(IDLE)
  const [typedCount, setTypedCount] = useState(0)

  // The loop only runs while the window is actually on screen.
  useEffect(() => {
    const el = frameRef.current
    if (!el || reduced) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setRunning(entry.isIntersecting),
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  // Phase clock — each phase holds for its own duration, then advances;
  // RESET wraps back to IDLE so the recording loops forever.
  useEffect(() => {
    if (!running || reduced) return undefined
    const t = setTimeout(() => setPhase(p => (p + 1) % (RESET + 1)), PHASE_MS[phase])
    return () => clearTimeout(t)
  }, [phase, running, reduced])

  // Typewriter for the command field; a fresh cycle clears the typed text.
  useEffect(() => {
    if (phase === IDLE) setTypedCount(0)
    if (phase !== TYPING || !running) return undefined
    const t = setInterval(
      () => setTypedCount(c => Math.min(c + 1, PROMPT_TEXT.length)),
      TYPE_MS
    )
    return () => clearInterval(t)
  }, [phase, running])

  // Reduced motion: hold the completed state statically instead of looping.
  // Filled fields, chips, and the banner stay mounted through RESET so they
  // fade out with the screen; they unmount at IDLE while opacity is still 0.
  const p = reduced ? SUCCESS : phase
  const typed = reduced ? PROMPT_TEXT.length : typedCount
  const filled = p >= FILLING

  return (
    <div
      ref={frameRef}
      className="de-window-frame w-full"
      role="img"
      aria-label="Screen recording preview: a plain-language instruction is typed and Vastra AI automatically fills every field, then generates the Sales Order, Invoice and Customer Record."
    >
      <div className="de-window" aria-hidden="true">
        {/* Window chrome — realistic application title bar */}
        <div
          className="flex items-center gap-2 px-4 h-10"
          style={{
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(16px) saturate(150%)',
            WebkitBackdropFilter: 'blur(16px) saturate(150%)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(224, 101, 95, 0.75)' }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(233, 185, 77, 0.75)' }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(95, 194, 109, 0.75)' }} />
          </span>
          <span
            className="ml-2 text-[11.5px] font-medium tracking-wide truncate"
            style={{ color: 'var(--text-muted)' }}
          >
            Vastra ERP — AI Data Entry Operator
          </span>
          <span
            className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0"
            style={{
              background: 'rgba(18, 183, 120, 0.08)',
              border: '1px solid rgba(18, 183, 120, 0.2)',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full active-dot"
              style={{ background: '#12B778' }}
            />
            <span className="text-[10px] font-medium" style={{ color: '#12B778' }}>
              AI Online
            </span>
          </span>
        </div>

        {/* Screen — fades out at the end of a cycle before the loop restarts */}
        <motion.div
          className="p-4 sm:p-5 flex flex-col gap-3.5"
          style={{ background: 'var(--bg-secondary)' }}
          animate={{ opacity: p === RESET ? 0 : 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          {/* Natural language command field */}
          <div>
            <p
              className="text-[10.5px] font-semibold tracking-[0.16em] uppercase mb-1.5"
              style={{ color: 'var(--gold)' }}
            >
              Natural Language Command
            </p>
            <div
              className="rounded-xl px-3.5 py-3 min-h-[62px] text-[12.5px] leading-relaxed"
              style={{
                background: 'var(--bg-primary)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              {typed > 0 ? (
                <>
                  {PROMPT_TEXT.slice(0, typed)}
                  {p <= TYPING && <span className="de-caret" />}
                </>
              ) : (
                <>
                  {p <= TYPING && (
                    <span className="de-caret" style={{ marginLeft: 0, marginRight: 4 }} />
                  )}
                  <span style={{ color: 'var(--text-muted)' }}>
                    Type or speak your instruction…
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Status line — fixed height so phases never shift the layout */}
          <div className="flex items-center gap-2 h-5">
            {p === THINKING && (
              <span className="inline-flex gap-[3px]" aria-hidden="true">
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="w-[4px] h-[4px] rounded-full"
                    style={{
                      background: 'var(--gold)',
                      animation: `dotPulse 1.2s ease-in-out ${i * 0.18}s infinite`,
                    }}
                  />
                ))}
              </span>
            )}
            {p > THINKING && <CheckIcon />}
            <span
              className="text-[11.5px]"
              style={{ color: p === THINKING ? 'var(--gold)' : 'var(--text-muted)' }}
            >
              {STATUS[Math.min(p, SUCCESS)]}
            </span>
          </div>

          {/* ERP form — fields fill one after another */}
          <div className="grid grid-cols-2 gap-2.5">
            {FORM_FIELDS.map((field, i) => (
              <div
                key={field.label}
                className="rounded-xl px-3 py-2.5"
                style={{
                  background: 'var(--bg-primary)',
                  border: `1px solid ${filled ? 'rgba(var(--gold-rgb), 0.35)' : 'var(--border-subtle)'}`,
                  transition: 'border-color 500ms ease',
                }}
              >
                <p
                  className="text-[9.5px] font-semibold tracking-[0.14em] uppercase mb-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {field.label}
                </p>
                {filled ? (
                  <motion.p
                    className="text-[12px] font-medium truncate"
                    style={{ color: 'var(--text-primary)' }}
                    initial={reduced ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.24, ease: EASE }}
                  >
                    {field.value}
                  </motion.p>
                ) : (
                  <span
                    className="block h-[11px] w-3/5 rounded"
                    style={{ background: 'var(--border-subtle)' }}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Generated documents */}
          <div className="min-h-[34px] flex flex-wrap items-start gap-2">
            {p >= DOCS &&
              DOCUMENTS.map((doc, i) => (
                <motion.span
                  key={doc}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10.5px] font-medium"
                  style={{
                    background: 'rgba(var(--gold-rgb), 0.10)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                  }}
                  initial={reduced ? false : { opacity: 0, y: 8, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.45, delay: i * 0.3, ease: EASE }}
                >
                  <CheckIcon size={10} />
                  {doc}
                </motion.span>
              ))}
          </div>

          {/* Success confirmation */}
          <div className="min-h-[48px]">
            {p >= SUCCESS && (
              <motion.div
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5"
                style={{
                  background: 'rgba(18, 183, 120, 0.08)',
                  border: '1px solid rgba(18, 183, 120, 0.22)',
                }}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <span
                  className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full"
                  style={{ background: 'rgba(18, 183, 120, 0.14)' }}
                >
                  <CheckIcon size={12} color="#12B778" />
                </span>
                <span>
                  <span className="block text-[12px] font-semibold" style={{ color: '#12B778' }}>
                    All records created successfully
                  </span>
                  <span className="block text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                    Sales Order · Invoice · Customer Record — ready in seconds
                  </span>
                </span>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Animated border — gold hairline with a slow travelling light */}
      <motion.div className="de-border-ring" variants={ringVariants} aria-hidden="true" />
    </div>
  )
}

// Every business record the operator can create end to end.
const CAPABILITIES = [
  'Sales Orders',
  'Purchase Orders',
  'Job Slips',
  'Invoices',
  'Stock Updates',
  'Dispatch Records',
  'Production Entries',
  'Customer Records',
]

// The supported-records list folded into one expandable glass panel — same
// quiet-header / hairline-divider / soft-unfold language as the Photoshoot
// "Why Businesses Love It" card.
function KeyCapabilities() {
  const [open, setOpen] = useState(false)

  return (
    <div className="ps-insight-card w-full max-w-[560px]">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="ps-insight-head"
        aria-expanded={open}
        aria-controls="data-entry-capabilities"
      >
        <span className="ps-insight-chip" aria-hidden="true">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
          </svg>
        </span>
        <span className="flex-1 min-w-0 text-left">
          <span
            className="block text-[15px] font-semibold tracking-[-0.01em]"
            style={{ color: 'var(--text-primary)' }}
          >
            Key Capabilities
          </span>
          <span
            className="block text-[12.5px] mt-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            The business records AI creates for you, end to end
          </span>
        </span>
        <motion.span
          className="ps-insight-chevron"
          aria-hidden="true"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="data-entry-capabilities"
            key="data-entry-capabilities"
            variants={capsListVariants}
            initial="collapsed"
            animate="open"
            exit="collapsed"
            style={{ overflow: 'hidden' }}
          >
            <div className="ps-insight-divider" aria-hidden="true" />
            <ul className="px-5 pb-5 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 list-none m-0">
              {CAPABILITIES.map(item => (
                <motion.li
                  key={item}
                  variants={capsItemVariants}
                  className="flex items-center gap-2.5 text-[14px] leading-snug"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span
                    className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full"
                    aria-hidden="true"
                    style={{ background: 'rgba(var(--gold-rgb), 0.12)' }}
                  >
                    <CheckIcon size={10} />
                  </span>
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function DataEntrySection() {
  return (
    <section
      id="ai-data-entry-operator"
      className="relative overflow-hidden"
    >
      {/* Ambient backdrop — same language as the rest of the page */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      {/* One dedicated viewport: "What is this AI and why should I care?"
          LEFT the live animation, the Try CTA and the book-demo card, RIGHT
          the headline, value proposition and Key Capabilities dropdown. */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10">
        <div className="min-h-screen flex items-center pt-28 pb-24 lg:pt-32 lg:pb-28">
          <div className="w-full grid grid-cols-1 lg:grid-cols-[54fr_46fr] gap-14 xl:gap-16 items-center">
            {/* LEFT — screen recording, launch CTA, closing book-demo card */}
            <motion.div
              className="order-2 lg:order-1"
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
            >
              <motion.div
                variants={stageVariants}
                className="relative rounded-3xl overflow-hidden px-5 sm:px-6 xl:px-7 py-7 sm:py-8"
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {/* Subtle ambient lighting around the window */}
                <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                  <div
                    className="absolute inset-0 bg-glow-breathe"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 35%, var(--studio-light) 0%, transparent 62%)',
                    }}
                  />
                  <div className="glass-reflection-sweep" />
                  <div className="hero-vignette" />
                </div>

                <div className="relative w-full max-w-[720px] mx-auto flex flex-col gap-5">
                  <motion.div variants={frameVariants}>
                    <ScreenDemo />
                  </motion.div>

                  {/* Opens the dedicated interactive experience in a new tab.
                      Real anchor so middle-click, ctrl/cmd-click, and keyboard
                      activation all work. rel="opener" is required: Chromium/
                      Firefox default target="_blank" hyperlink clicks to
                      noopener even with no rel attribute (window.open() isn't
                      affected), and Home in that tab needs window.opener to
                      get back here. */}
                  <motion.div variants={ctaVariants}>
                    <a
                      href={EXPERIENCE_HREF}
                      target="_blank"
                      rel="opener"
                      className="btn-primary btn-glow w-full justify-center"
                      onMouseMove={trackCursor}
                    >
                      <GlowWave />
                      <span aria-hidden="true">✨</span>
                      Try it Now
                      <svg
                        className="btn-arrow"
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
                    </a>
                    <p
                      className="text-center text-[11.5px] mt-2.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Opens the full interactive experience in a new tab
                    </p>
                  </motion.div>

                  {/* Compact closing CTA — the second step, directly beneath
                      the Try it Now button. */}
                  <motion.div
                    variants={bookCardVariants}
                    className="de-card w-full rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3"
                    style={{ borderLeft: '2px solid var(--gold)' }}
                  >
                    <p
                      className="text-[15px] sm:text-[16px] font-[600] tracking-[-0.01em]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Ready to automate your ERP?
                    </p>
                    <BookDemoButton className="btn-primary flex-shrink-0" />
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>

            {/* RIGHT — headline, description, key capabilities */}
            <motion.div
              className="order-1 lg:order-2 flex flex-col items-start"
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
            >
              {/* The shared AI-employee product title system (replaces the
                  former badge pill + marketing headline) */}
              <AIEmployeeTitle as="h2" line1="AI Data Entry" gold="Operator" className="mb-5" />

              {/* Emotional hook — the first line users read */}
              <motion.p
                variants={fadeUp}
                className="text-[19px] sm:text-[22px] font-[600] tracking-[-0.015em] leading-snug mb-5 max-w-[560px]"
                style={{ color: 'var(--text-primary)' }}
              >
                Automate Your Daily{' '}
                <span style={{ color: 'var(--gold)' }}>Business Operations</span>
              </motion.p>

              {/* Description */}
              <motion.div
                variants={fadeUp}
                className="text-[15px] sm:text-[16px] leading-[1.7] max-w-[560px] flex flex-col gap-3.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                <p>
                  Eliminate repetitive manual work by letting AI handle your
                  routine business entries. Whether it's creating sales orders,
                  purchase orders, job slips, invoices, stock updates, dispatch
                  records, or production entries, AI performs tasks{' '}
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    accurately through simple voice or text commands
                  </span>
                  —saving valuable time and reducing human errors.
                </p>
              </motion.div>

              {/* KEY CAPABILITIES — progressive disclosure in place of the
                  former "Works With" strip. */}
              <motion.div variants={fadeUp} className="w-full mt-7">
                <KeyCapabilities />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
