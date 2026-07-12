import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useAnimationFrame } from 'framer-motion'
import { usePrefersReducedMotion } from '../utilities/usePrefersReducedMotion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'

const EASE = [0.16, 1, 0.3, 1]

// Feature showcase for the AI Data Entry Operator — landing page section
// only. The interactive experience itself is the dedicated full-screen
// workspace at DataEntryExperiencePage; it opens in a new tab so the
// landing page stays open in the original one.
const EXPERIENCE_HREF = '/ai-data-entry-demo'

// Matches the "book a demo" phone CTA already used across the site.
const BOOK_DEMO_HREF = 'tel:+911234567890'

const VIEWPORT = { once: true, margin: '-100px' }

/* ── Scroll-entrance variants ─────────────────────────────────────────────
   Left column tells the story in order: screen recording → CTA → sample
   prompt → book-demo card. One whileInView trigger; per-piece delays do the
   staging (the MIS showcase pattern). The right column staggers badge →
   heading lines → description → workflow → benefits. */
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

const gridStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const cardPop = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.55, ease: EASE },
  },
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 1.05, ease: EASE } },
}

const promptCardVariants = {
  hidden: { opacity: 0, y: 20, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, delay: 1.2, ease: EASE },
  },
}

const bookCardVariants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, delay: 1.35, ease: EASE },
  },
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
              background: 'rgba(74, 222, 128, 0.08)',
              border: '1px solid rgba(74, 222, 128, 0.2)',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full active-dot"
              style={{ background: '#4ADE80' }}
            />
            <span className="text-[10px] font-medium" style={{ color: '#4ADE80' }}>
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
                  border: `1px solid ${filled ? 'rgba(42, 91, 150, 0.35)' : 'var(--border-subtle)'}`,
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
                    background: 'rgba(42, 91, 150, 0.10)',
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
                  background: 'rgba(74, 222, 128, 0.08)',
                  border: '1px solid rgba(74, 222, 128, 0.22)',
                }}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <span
                  className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full"
                  style={{ background: 'rgba(74, 222, 128, 0.14)' }}
                >
                  <CheckIcon size={12} color="#4ADE80" />
                </span>
                <span>
                  <span className="block text-[12px] font-semibold" style={{ color: '#4ADE80' }}>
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

/* ── "What Happens Next" workflow + golden flow path ──────────────────────
   The rail is purely presentational: a travelling golden particle (driven by
   the section's flow clock) illuminates each stage as it passes. The particle
   emerges from the Sample Prompt card, curves across the column gap into the
   first node, then continues down through every stage. Completed stages stay
   softly lit until the cycle gently resets. */
const FLOW_STAGES = [
  'Prompt',
  'AI Understanding',
  'Sales Order',
  'Job Slip',
  'Invoice',
  'Customer Record',
]

const FLOW_TRAVEL_MS = 5600
const FLOW_HOLD_MS = 1700
const FLOW_RESET_MS = 700
const FLOW_CYCLE_MS = FLOW_TRAVEL_MS + FLOW_HOLD_MS + FLOW_RESET_MS
// Lead time after the section settles: the path draws itself first, then the
// particle starts travelling.
const FLOW_START_DELAY_MS = 2200
const FLOW_DRAW_MS = 1100

const easeInOutSine = t => -(Math.cos(Math.PI * t) - 1) / 2

function WorkflowRail({ litCount, registerDot }) {
  const reduced = usePrefersReducedMotion()
  const lit = i => reduced || i < litCount

  return (
    <div className="flex flex-col w-full max-w-[380px]">
      {FLOW_STAGES.map((label, i) => (
        <div key={label} className="flex flex-col">
          <div className="flex items-center gap-3.5">
            <span
              ref={el => registerDot(i, el)}
              className="relative flex-shrink-0 w-[11px] h-[11px] rounded-full"
              aria-hidden="true"
              style={{
                background: lit(i) ? 'var(--gold)' : 'transparent',
                border: `1.5px solid ${lit(i) ? 'var(--gold)' : 'var(--border)'}`,
                boxShadow: lit(i) ? '0 0 12px rgba(42, 91, 150, 0.45)' : 'none',
                transition:
                  'background 450ms ease, border-color 450ms ease, box-shadow 450ms ease',
              }}
            >
              {/* One soft pulse the moment the particle activates this node */}
              {lit(i) && !reduced && (
                <motion.span
                  className="absolute -inset-1.5 rounded-full pointer-events-none"
                  style={{ border: '1.5px solid var(--gold-bright)' }}
                  initial={{ opacity: 0.8, scale: 0.55 }}
                  animate={{ opacity: 0, scale: 1.7 }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                />
              )}
            </span>
            <span
              className="flex-1 text-[13.5px] font-medium px-3.5 py-2 rounded-xl"
              style={{
                color: lit(i) ? 'var(--text-primary)' : 'var(--text-muted)',
                background: 'var(--bg-glass)',
                border: `1px solid ${lit(i) ? 'rgba(42, 91, 150, 0.38)' : 'var(--border-subtle)'}`,
                boxShadow: lit(i) ? '0 0 18px rgba(42, 91, 150, 0.12)' : 'none',
                transition:
                  'color 450ms ease, border-color 450ms ease, box-shadow 450ms ease',
              }}
            >
              {label}
            </span>
          </div>

          {i < FLOW_STAGES.length - 1 && (
            <span
              className="relative ml-[5px] w-px h-7 my-0.5"
              style={{ background: 'var(--border-subtle)' }}
              aria-hidden="true"
            >
              <span
                className="absolute inset-0 origin-top"
                style={{
                  background: 'linear-gradient(180deg, var(--gold), var(--gold-bright))',
                  transform: `scaleY(${lit(i + 1) ? 1 : 0})`,
                  transition: 'transform 500ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                }}
              />
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

const BENEFITS = [
  'Sales Orders',
  'Job Slips',
  'Invoices',
  'Customer Records',
  'Product Entries',
  'Delivery Details',
  'Business Documents',
]

function LabelRule({ children }) {
  return (
    <div className="w-full flex items-center gap-4">
      <h3
        className="text-[13px] font-semibold tracking-[0.18em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        {children}
      </h3>
      <div
        className="flex-1 h-px"
        aria-hidden="true"
        style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
      />
    </div>
  )
}

export default function DataEntrySection() {
  const reduced = usePrefersReducedMotion()

  const containerRef = useRef(null)
  const promptRef = useRef(null)
  const curveRef = useRef(null)
  const particleRef = useRef(null)
  const dotEls = useRef([])
  // { centers, curveLen, thresholds, total } — path geometry in container px.
  const geomRef = useRef(null)
  const startRef = useRef(null)
  const litRef = useRef(0)
  const activeRef = useRef(false)

  const [entered, setEntered] = useState(false)
  const [flowReady, setFlowReady] = useState(false)
  const [inView, setInView] = useState(false)
  const [litCount, setLitCount] = useState(0)
  const [pathD, setPathD] = useState('')

  const registerDot = useCallback((i, el) => {
    dotEls.current[i] = el
  }, [])

  // Measure the prompt card and workflow dots relative to the grid container
  // and build the connector path: a gentle bezier from the card's edge to the
  // first node when the columns sit side by side (desktop / tablet), or a
  // short vertical lead-in above the first node when stacked (mobile) — the
  // connector must never cross other content.
  const computeGeometry = useCallback(() => {
    const container = containerRef.current
    const prompt = promptRef.current
    const dots = dotEls.current
    if (!container || !prompt || FLOW_STAGES.some((_, i) => !dots[i])) return

    const cr = container.getBoundingClientRect()
    const centers = FLOW_STAGES.map((_, i) => {
      const r = dots[i].getBoundingClientRect()
      return { x: r.left + r.width / 2 - cr.left, y: r.top + r.height / 2 - cr.top }
    })
    const pr = prompt.getBoundingClientRect()
    const first = centers[0]

    const sideBySide = pr.right - cr.left < first.x - 40
    let d
    if (sideBySide) {
      const sx = pr.right - cr.left
      const sy = pr.top - cr.top + 30
      const bend = (first.x - sx) * 0.45
      d = `M ${sx} ${sy} C ${sx + bend} ${sy}, ${first.x - bend} ${first.y}, ${first.x} ${first.y}`
    } else {
      d = `M ${first.x} ${first.y - 30} L ${first.x} ${first.y}`
    }

    geomRef.current = { ...(geomRef.current || {}), centers }
    setPathD(d)
  }, [])

  // Arc-length bookkeeping: the particle's total journey is the curved
  // connector plus the straight run down the rail; each node activates at
  // curveLen + its vertical offset from the first node.
  useLayoutEffect(() => {
    const curve = curveRef.current
    const g = geomRef.current
    if (!curve || !g?.centers || !pathD) return
    const curveLen = curve.getTotalLength()
    const firstY = g.centers[0].y
    g.curveLen = curveLen
    g.thresholds = g.centers.map(c => curveLen + (c.y - firstY))
    g.total = curveLen + (g.centers[g.centers.length - 1].y - firstY)
  }, [pathD])

  useLayoutEffect(() => {
    computeGeometry()
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(computeGeometry)
    observer.observe(container)
    return () => observer.disconnect()
  }, [computeGeometry])

  // The flow pauses (and resets) whenever the section leaves the viewport.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Entrance choreography: cards settle first, then the path draws itself,
  // then the particle begins travelling.
  useEffect(() => {
    if (!entered || reduced) return undefined
    const t = setTimeout(() => {
      computeGeometry()
      setFlowReady(true)
    }, FLOW_START_DELAY_MS)
    return () => clearTimeout(t)
  }, [entered, reduced, computeGeometry])

  useEffect(() => {
    activeRef.current = flowReady && inView && !reduced
    if (!activeRef.current) {
      startRef.current = null
      litRef.current = 0
      setLitCount(0)
      particleRef.current?.setAttribute('opacity', '0')
    }
  }, [flowReady, inView, reduced])

  // Flow clock — drives the particle imperatively (no re-render per frame)
  // and updates litCount only when a node is crossed. Cycle: eased travel
  // along the whole path → hold fully lit → gentle dark pause → repeat.
  useAnimationFrame(time => {
    const g = geomRef.current
    if (!activeRef.current || !g?.total || !curveRef.current || !particleRef.current) return
    if (startRef.current === null) startRef.current = time + FLOW_DRAW_MS
    const t = time - startRef.current
    if (t < 0) return
    const cycleT = t % FLOW_CYCLE_MS

    let dist = 0
    let opacity = 0
    if (cycleT < FLOW_TRAVEL_MS) {
      dist = easeInOutSine(cycleT / FLOW_TRAVEL_MS) * g.total
      opacity = Math.min(1, cycleT / 350)
    } else if (cycleT < FLOW_TRAVEL_MS + FLOW_HOLD_MS) {
      dist = g.total
      const held = cycleT - FLOW_TRAVEL_MS
      const fadeStart = FLOW_HOLD_MS - 450
      opacity = held < fadeStart ? 1 : Math.max(0, 1 - (held - fadeStart) / 450)
    }

    const pt =
      dist <= g.curveLen
        ? curveRef.current.getPointAtLength(dist)
        : { x: g.centers[0].x, y: g.centers[0].y + (dist - g.curveLen) }
    particleRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
    particleRef.current.setAttribute('opacity', String(opacity))

    const lit =
      cycleT >= FLOW_TRAVEL_MS + FLOW_HOLD_MS
        ? 0
        : g.thresholds.reduce((n, s) => (s <= dist + 1 ? n + 1 : n), 0)
    if (lit !== litRef.current) {
      litRef.current = lit
      setLitCount(lit)
    }
  })

  return (
    <section
      id="ai-data-entry-operator"
      className="relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Ambient backdrop — same language as the rest of the page */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-20 lg:pt-24 lg:pb-28">
        <motion.div
          ref={containerRef}
          className="relative grid grid-cols-1 lg:grid-cols-[54fr_46fr] gap-14 xl:gap-16 items-start"
          onViewportEnter={() => setEntered(true)}
          viewport={VIEWPORT}
        >
          {/* LEFT COLUMN (~54%) — the full story in one panel: screen
              recording → launch CTA → sample prompt → book a demo. */}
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
                    className="btn-primary w-full justify-center"
                  >
                    <span aria-hidden="true">✨</span>
                    Try Live AI Operator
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

                {/* Sample prompt — premium AI chat message. The golden flow
                    path departs from this card toward the workflow. */}
                <motion.div
                  ref={promptRef}
                  variants={promptCardVariants}
                  className="de-card w-full rounded-2xl rounded-tl-md p-5 sm:p-6"
                  style={{ borderLeft: '2px solid var(--gold)' }}
                >
                  <div className="flex items-center gap-2.5 mb-4">
                    <span
                      className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full"
                      aria-hidden="true"
                      style={{
                        background: 'rgba(42, 91, 150, 0.12)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--gold)" aria-hidden="true">
                        <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
                      </svg>
                    </span>
                    <span
                      className="text-[12px] font-semibold tracking-wide"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      You · to Vastra AI
                    </span>
                  </div>
                  <p
                    className="text-[15px] font-medium leading-relaxed mb-3"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Create an order for Rahul Textiles.
                  </p>
                  <ul className="flex flex-col gap-2 list-none p-0 m-0">
                    {['500 Kurtis', 'Blue Color', 'Sizes M & XL', 'Delivery Date: 15 December'].map(
                      item => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[14px] leading-snug"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span
                            className="flex-shrink-0 mt-[7px] w-1 h-1 rounded-full"
                            aria-hidden="true"
                            style={{ background: 'var(--gold)' }}
                          />
                          <span>{item}</span>
                        </li>
                      )
                    )}
                  </ul>
                </motion.div>

                {/* Closing CTA */}
                <motion.div variants={bookCardVariants}>
                  <div
                    className="de-card rounded-2xl p-6 sm:p-7"
                    style={{ borderLeft: '2px solid var(--gold)' }}
                  >
                    <h3
                      className="text-[20px] sm:text-[22px] font-[600] tracking-[-0.02em] mb-3"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Ready to Eliminate{' '}
                      <span style={{ color: 'var(--gold)' }}>Manual Data Entry</span>?
                    </h3>
                    <p
                      className="text-[14.5px] sm:text-[15px] leading-[1.75] mb-5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Let Vastra AI handle repetitive paperwork while your team
                      focuses on growing your business.
                    </p>
                    <a href={BOOK_DEMO_HREF} className="btn-secondary w-full justify-center">
                      Book Live Demo
                      <svg
                        className="btn-arrow"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                    </a>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN (~46%) — badge, headline, description, then the
              workflow as the primary visual element, benefits below. */}
          <motion.div
            className="order-1 lg:order-2 flex flex-col items-start"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
          >
            {/* The shared AI-employee product title system (replaces the
                former badge pill + marketing headline) */}
            <AIEmployeeTitle as="h2" line1="AI Data Entry" gold="Operator" className="mb-6" />

            {/* Description */}
            <motion.div
              variants={fadeUp}
              className="text-[15px] sm:text-[16px] leading-[1.75] max-w-[560px] flex flex-col gap-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              <p>Forget manual data entry and repetitive form filling.</p>
              <p>
                Simply type or speak your instructions in plain language, and
                Vastra AI automatically creates{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  complete business records
                </span>{' '}
                inside your ERP system.
              </p>
              <p>
                Whether it's a Sales Order, Job Slip, Invoice, Customer Record
                or Delivery Entry, the AI understands your request and fills{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  every required field accurately in seconds
                </span>
                .
              </p>
            </motion.div>

            {/* What happens next — the storytelling centrepiece */}
            <motion.div variants={fadeUp} className="w-full mt-10 mb-6">
              <LabelRule>What Happens Next</LabelRule>
            </motion.div>

            <motion.div variants={fadeUp} className="w-full">
              <WorkflowRail litCount={litCount} registerDot={registerDot} />
            </motion.div>

            {/* Key Benefits */}
            <motion.div variants={fadeUp} className="w-full mt-10 mb-5">
              <LabelRule>Key Benefits</LabelRule>
            </motion.div>

            <motion.ul
              variants={gridStagger}
              className="w-full grid grid-cols-2 gap-2.5 list-none p-0 m-0"
            >
              {BENEFITS.map((benefit, i) => (
                <motion.li
                  key={benefit}
                  variants={cardPop}
                  className={`de-card flex items-center gap-2.5 rounded-xl px-4 py-3 ${
                    i === BENEFITS.length - 1 ? 'col-span-2' : ''
                  }`}
                >
                  <span
                    className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full"
                    aria-hidden="true"
                    style={{ background: 'rgba(42, 91, 150, 0.12)' }}
                  >
                    <CheckIcon size={10} />
                  </span>
                  <span
                    className="text-[13.5px] font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {benefit}
                  </span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Golden flow path overlay — the prompt visually travelling into
              the AI. Draws itself once the columns settle, then the particle
              loops: card → curve → node to node down the rail. */}
          {!reduced && pathD && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 20 }}
              aria-hidden="true"
            >
              <motion.path
                ref={curveRef}
                d={pathD}
                fill="none"
                stroke="var(--gold)"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: flowReady ? 1 : 0 }}
                transition={{ duration: FLOW_DRAW_MS / 1000, ease: EASE }}
              />
              <g ref={particleRef} opacity="0">
                <circle r="10" fill="var(--gold)" opacity="0.14" />
                <circle r="4.5" fill="var(--gold-bright)" opacity="0.4" />
                <circle r="2.2" fill="#C0DBF5" />
              </g>
            </svg>
          )}
        </motion.div>
      </div>
    </section>
  )
}
