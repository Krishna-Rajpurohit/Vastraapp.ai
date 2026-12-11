import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import MISLiveDashboard from '../components/mis/MISLiveDashboard'
import GlowWave, { trackCursor } from '../components/GlowWave'
import BookDemoButton from '../components/booking/BookDemoButton'

const EASE = [0.16, 1, 0.3, 1]

// Feature showcase for the AI MIS Assistant — used as the hero of the
// dedicated /ai-mis-assistant page and reused on the landing page (same
// pattern as PhotoshootHeroSection). The right panel now runs a live,
// self-looping BI dashboard (MISLiveDashboard); the full-screen interactive
// experience lives at /mis-assistant-demo.
const DEMO_HREF = '/mis-assistant-demo'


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
  visible: { transition: { staggerChildren: 0.12 } },
}

/* ── Key Capabilities dropdown ────────────────────────────────────────────
   Everything below lives inside the expandable glass panel, so the entrance
   states are keyed `collapsed`/`open` (the panel's own labels) rather than
   the section's `hidden`/`visible`. Cards rise as one piece, then their
   checklist items fade upward one after another (beforeChildren keeps the
   card's own entrance ahead of the list stagger). */
const capsPanelVariants = {
  collapsed: { height: 0, opacity: 0, transition: { duration: 0.4, ease: EASE } },
  open: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.55, ease: EASE, staggerChildren: 0.09, delayChildren: 0.1 },
  },
}

const cardVariants = {
  collapsed: { opacity: 0, y: 14, filter: 'blur(5px)' },
  open: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.6,
      ease: EASE,
      when: 'beforeChildren',
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
}

const listItemVariants = {
  collapsed: { opacity: 0, y: 8 },
  open: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
}

const canvasVariants = {
  collapsed: { opacity: 0, y: 14, filter: 'blur(5px)' },
  open: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.6, ease: EASE },
  },
}

// Right column scroll sequence: stage → video placeholder → animated
// border → CTA → info card → secondary CTA. One whileInView trigger;
// per-piece delays do the staging.
const stageVariants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.8, delay: 0.1, ease: EASE },
  },
}

const placeholderVariants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, delay: 0.35, ease: EASE },
  },
}

const ctaVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 1.0, ease: EASE } },
}

const VIEWPORT = { once: true, margin: '-100px' }

const FEATURE_BLOCKS = [
  {
    emoji: '📈',
    title: 'AI Report Generation',
    intro: 'Generate professional business reports instantly, including:',
    items: [
      'Daily Sales Reports',
      'Inventory Reports',
      'Customer Reports',
      'Attendance Reports',
      'Revenue Reports',
      'Monthly Performance Reports',
    ],
    outro:
      'Stay informed with accurate, well-organized reports that help you monitor every aspect of your business.',
  },
  {
    emoji: '📋',
    title: 'Intelligent Business Analytics',
    intro: 'Turn raw data into meaningful insights.\nVastra AI automatically:',
    items: [
      'Identifies sales trends',
      'Compares monthly performance',
      'Detects slow-moving products',
      'Analyzes employee productivity',
      'Creates executive summaries',
      'Highlights business opportunities and potential risks',
    ],
    outro: null,
  },
]

// Both cards render at identical dimensions regardless of text length:
// the grid stretches each motion wrapper, h-full + flex-col fills it, and
// the outro pins to the bottom edge with mt-auto so the closing rhythm of
// the two modules matches exactly. Sized down from the original full-width
// chapter so both modules and the conversation canvas fit inside the Key
// Capabilities dropdown.
function FeatureBlock({ emoji, title, intro, items, outro, widthClass, onHoverStart, onHoverEnd }) {
  return (
    <motion.div
      variants={cardVariants}
      layout
      transition={{ layout: { duration: 0.5, ease: EASE } }}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      className={`h-full ${widthClass}`}
    >
      <div
        className="mis-feature-card relative overflow-hidden rounded-2xl p-4 h-full flex flex-col"
        onMouseMove={trackCursor}
      >
        <div className="flex items-center gap-2.5 mb-3">
          <span
            className="misx-icon-chip flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg text-[15px]"
            aria-hidden="true"
          >
            {emoji}
          </span>
          <h3
            className="text-[13.5px] font-semibold tracking-[-0.01em] leading-snug"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h3>
        </div>

        <p
          className="text-[12px] leading-relaxed mb-3 whitespace-pre-line"
          style={{ color: 'var(--text-secondary)' }}
        >
          {intro}
        </p>

        <ul className="grid grid-cols-1 gap-y-1.5 mb-1">
          {items.map(item => (
            <motion.li
              key={item}
              variants={listItemVariants}
              className="flex items-start gap-2 text-[12px] leading-snug"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="misx-bullet flex-shrink-0 mt-[5px]" aria-hidden="true" />
              <span>{item}</span>
            </motion.li>
          ))}
        </ul>

        {outro && (
          <p
            className="text-[11.5px] leading-relaxed mt-auto pt-3"
            style={{
              color: 'var(--text-muted)',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            {outro}
          </p>
        )}

        <span className="misx-trace-ring" aria-hidden="true" />
      </div>
    </motion.div>
  )
}

// The emotional close of the Key Capabilities panel — a quiet AI
// conversation canvas rather than another information block. Entrance
// choreography: the live signal is already breathing, the card fades up, the
// word "Anything" receives one shimmer sweep (armed via onAnimationComplete,
// same pattern as AIEmployeeTitle), and a thin thinking line draws itself
// once, then everything settles into an idle state.
function AskAnythingCard() {
  const [shimmerPlay, setShimmerPlay] = useState(false)
  return (
    <motion.div
      variants={canvasVariants}
      className={shimmerPlay ? 'misx-anything-play' : ''}
      onAnimationComplete={definition => {
        if (definition === 'open') setShimmerPlay(true)
      }}
    >
      <div
        className="mis-feature-card relative overflow-hidden rounded-2xl p-4"
        style={{ borderLeft: '2px solid var(--gold)' }}
        onMouseMove={trackCursor}
      >
        {/* Conversation-canvas lighting — the same interior glass light as
            the live dashboard window, plus its slow ambient reflection */}
        <div className="misx-inner-light" aria-hidden="true" />
        <div className="glass-reflection-sweep" aria-hidden="true" />

        <div className="relative flex items-center gap-2.5 mb-2.5">
          <span className="misx-signal" aria-hidden="true" />
          <span
            className="text-[9.5px] font-semibold tracking-[0.16em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            AI Assistant · Listening
          </span>
        </div>

        <h3
          className="relative text-[16px] font-[600] tracking-[-0.02em] mb-2.5"
          style={{ color: 'var(--text-primary)' }}
        >
          Ask Your Business{' '}
          <span
            className="misx-anything"
            data-text="Anything"
            style={{ color: 'var(--gold)' }}
          >
            Anything
          </span>
        </h3>

        {/* The AI's thinking line — draws itself once on entrance */}
        <motion.div
          className="relative h-px origin-left mb-3"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(90deg, rgba(21, 153, 206, 0.4), rgba(21, 153, 206, 0.12) 55%, transparent)',
          }}
          variants={{
            collapsed: { scaleX: 0, opacity: 0 },
            open: {
              scaleX: 1,
              opacity: 1,
              transition: { duration: 1.1, delay: 0.4, ease: EASE },
            },
          }}
        />

        <p
          className="relative text-[12.5px] leading-[1.7] font-medium mb-2"
          style={{ color: 'var(--text-primary)' }}
        >
          No filters. No spreadsheets. No complicated dashboards.
        </p>
        <p
          className="relative text-[12px] leading-[1.7]"
          style={{ color: 'var(--text-secondary)' }}
        >
          Simply ask your business question in Hindi or English and receive
          instant AI-generated insights together with easy-to-understand
          reports and visual analytics.
        </p>

        <span className="misx-trace-ring" aria-hidden="true" />
      </div>
    </motion.div>
  )
}

// The whole Key Capabilities chapter folded into one expandable glass panel
// — same quiet-header / hairline-divider / soft-unfold language as the
// Photoshoot "Why Businesses Love It" card. Inside: both capability modules
// side by side, the intelligence core that links them, and the conversation
// canvas beneath.
function KeyCapabilities({ hoveredCard, setHoveredCard }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="ps-insight-card w-full">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="ps-insight-head"
        aria-expanded={open}
        aria-controls="mis-key-capabilities"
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
            Reports, analytics, and answers to any business question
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
            id="mis-key-capabilities"
            key="mis-key-capabilities"
            variants={capsPanelVariants}
            initial="collapsed"
            animate="open"
            exit="collapsed"
            style={{ overflow: 'hidden' }}
          >
            <div className="ps-insight-divider" aria-hidden="true" />
            <div className="px-4 pt-4 pb-5">
              <div className="flex flex-col lg:flex-row gap-3.5">
                {FEATURE_BLOCKS.map((block, i) => (
                  <FeatureBlock
                    key={block.title}
                    {...block}
                    widthClass={
                      hoveredCard === null
                        ? 'lg:w-1/2'
                        : hoveredCard === i
                          ? 'lg:w-[58%]'
                          : 'lg:w-[42%]'
                    }
                    onHoverStart={() => setHoveredCard(i)}
                    onHoverEnd={() => setHoveredCard(null)}
                  />
                ))}
              </div>

              {/* AI intelligence core — a zero-height in-flow anchor at the
                  exact seam where the two capability modules meet the
                  conversation canvas. The tiny core breathes there; every
                  cycle its light travels invisible paths toward the three
                  cards, a soft segment flows once around each card frame
                  (misx-trace-ring inside the cards, same 7s timeline), and
                  the light returns home. Desktop only — the geometry has no
                  meaning once the cards stack. */}
              <div className="misx-core-anchor" aria-hidden="true">
                <span className="misx-core" />
                <span className="misx-beam misx-beam-l" />
                <span className="misx-beam misx-beam-r" />
                <span className="misx-beam misx-beam-d" />
              </div>

              <div className="mt-3.5">
                <AskAnythingCard />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// `titleAs` — heading level for the section title: 'h2' on the landing page
// (Hero owns the h1 there), 'h1' when this section opens its dedicated page.
export default function MISAssistantSection({ titleAs = 'h2' }) {
  const [hoveredCard, setHoveredCard] = useState(null)
  return (
    <section
      id="ai-mis-assistant"
      className="relative overflow-hidden"
    >
      {/* Ambient backdrop — same language as the rest of the page */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      {/* ── The section, in one composition ─────────────────────────────
          "What is the AI MIS Assistant and why should I care?" on the left —
          heading, description, and the Key Capabilities dropdown that now
          holds the whole capability story; the live dashboard and both CTAs
          on the right. No second scroll chapter. */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-28 pb-24 lg:pt-32 lg:pb-28">
        <div className="w-full grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-14 lg:gap-14 xl:gap-16 items-start">
          {/* LEFT COLUMN (~55%) — heading, description, Key Capabilities */}
          <motion.div
            className="flex flex-col items-start"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
          >
            {/* The shared AI-employee product title system; mis-title adds
                the polished-glass gradient to the blue word */}
            <AIEmployeeTitle as={titleAs} line1="AI MIS" gold="Assistant" className="mis-title mb-8" />

            <motion.div
              variants={fadeUp}
              className="text-[15px] sm:text-[16px] leading-[1.75] max-w-[560px] flex flex-col gap-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                Get Instant Business Insights with AI
              </p>
              <p>
                Ask your business questions in simple language and let AI
                instantly analyse your business data. From sales performance,
                stock levels, production status, outstanding payments, and
                customer analytics to profit reports, AI delivers{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  accurate insights and actionable recommendations
                </span>
                —helping you make faster, smarter, and more confident business
                decisions.
              </p>
            </motion.div>

            {/* KEY CAPABILITIES — the whole chapter folded into one glass
                dropdown (same pattern as the Photoshoot "Why Businesses Love
                It" card): both capability modules, the conversation canvas,
                and the intelligence core that links them all live inside. */}
            <motion.div variants={fadeUp} className="w-full max-w-[640px] mt-8">
              <KeyCapabilities
                hoveredCard={hoveredCard}
                setHoveredCard={setHoveredCard}
              />
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN (~45%) — cinematic stage: the live dashboard and
              the Launch CTA. The chapter ends here; the "Ask Your Business
              Anything" card and Book-a-Demo CTA now open Chapter 2. */}
          <motion.div
            className="flex flex-col min-w-0"
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
          >
            <motion.div
              variants={stageVariants}
              className="relative rounded-3xl overflow-hidden flex items-center justify-center px-5 sm:px-6 lg:px-6 xl:px-7 py-7 sm:py-8"
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {/* Cinematic light layers — luxury radial glow, overhead
                  spotlight, slow light drift, floating radial lights,
                  glass reflection, vignette */}
              <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div
                  className="absolute inset-0 bg-glow-breathe"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 35%, var(--studio-light) 0%, transparent 62%)',
                  }}
                />
                <div className="mis-spotlight" />
                <div className="mis-light-drift" />
                <div className="mis-float-light-1" />
                <div className="mis-float-light-2" />
                <div className="glass-reflection-sweep" />
                <div className="hero-vignette" />
              </div>

              <div className="relative w-full max-w-[720px] min-w-0 flex flex-col gap-5">
                <motion.div variants={placeholderVariants}>
                  <MISLiveDashboard />
                </motion.div>

                {/* Opens the interactive demo in a new tab — temporary route,
                    page to be developed later. Real anchor so middle-click,
                    ctrl/cmd-click, and keyboard activation all work.
                    rel="opener" is required: Chromium/Firefox default
                    target="_blank" hyperlink clicks to noopener even with no
                    rel attribute (window.open() isn't affected), and Home in
                    that tab needs window.opener to get back here. */}
                <motion.div variants={ctaVariants}>
                  <a
                    href={DEMO_HREF}
                    target="_blank"
                    rel="opener"
                    className="btn-primary btn-glow w-full justify-center"
                    onMouseMove={trackCursor}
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
                  </a>

                  {/* Book a live demo — the second step, directly beneath the
                      Try it Now button. */}
                  <BookDemoButton className="btn-primary w-full justify-center mt-3" />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

    </section>
  )
}
