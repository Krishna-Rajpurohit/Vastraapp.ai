import { useState } from 'react'
import { motion } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import MISLiveDashboard from '../components/mis/MISLiveDashboard'
import GlowWave, { trackCursor } from '../components/GlowWave'
import { BOOK_DEMO_HREF } from '../content/contact'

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

// Chapter 2 paces slower than the hero — ambient light, label, cards, and
// the closing canvas arrive one deliberate beat apart.
const staggerSlow = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18 } },
}

// Capability cards rise as one piece, then their checklist items fade
// upward one after another (beforeChildren keeps the card's own entrance
// ahead of the list stagger).
const cardVariants = {
  hidden: { opacity: 0, y: 26, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.8,
      ease: EASE,
      when: 'beforeChildren',
      staggerChildren: 0.07,
      delayChildren: 0.15,
    },
  },
}

const listItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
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

// Chapter 2 opener: the hairline under "Key Capabilities" draws itself out
// from the left as the section is introduced.
const lineVariants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: { scaleX: 1, opacity: 1, transition: { duration: 0.9, ease: EASE } },
}

const VIEWPORT = { once: true, margin: '-100px' }
// Chapter 2 reveals later than a hero would — it must stay a genuine
// discovery, so it only triggers once well inside the viewport.
const VIEWPORT_LATE = { once: true, margin: '-140px' }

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
// the two modules matches exactly.
function FeatureBlock({ emoji, title, intro, items, outro }) {
  return (
    <motion.div variants={cardVariants} className="h-full">
      <div
        className="mis-feature-card relative overflow-hidden rounded-2xl p-6 sm:p-7 h-full flex flex-col"
        onMouseMove={trackCursor}
      >
        <div className="flex items-center gap-3.5 mb-4">
          <span
            className="misx-icon-chip flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-xl text-[20px]"
            aria-hidden="true"
          >
            {emoji}
          </span>
          <h3
            className="text-[17px] sm:text-[18px] font-semibold tracking-[-0.01em]"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h3>
        </div>

        <p
          className="text-[14.5px] leading-relaxed mb-5 whitespace-pre-line"
          style={{ color: 'var(--text-secondary)' }}
        >
          {intro}
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 mb-1">
          {items.map(item => (
            <motion.li
              key={item}
              variants={listItemVariants}
              className="flex items-start gap-2.5 text-[14px] leading-snug"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="misx-bullet flex-shrink-0 mt-[6px]" aria-hidden="true" />
              <span>{item}</span>
            </motion.li>
          ))}
        </ul>

        {outro && (
          <p
            className="text-[14px] leading-relaxed mt-auto pt-4"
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

// The emotional close of Chapter 2 — a quiet AI conversation canvas rather
// than another information block. Entrance choreography: the live signal is
// already breathing, the card fades up, the word "Anything" receives one
// shimmer sweep (armed via onAnimationComplete, same pattern as
// AIEmployeeTitle), and a thin thinking line draws itself once, then
// everything settles into an idle state.
function AskAnythingCard() {
  const [shimmerPlay, setShimmerPlay] = useState(false)
  return (
    <motion.div
      variants={fadeUp}
      className={shimmerPlay ? 'misx-anything-play' : ''}
      onAnimationComplete={definition => {
        if (definition === 'visible') setShimmerPlay(true)
      }}
    >
      <div
        className="mis-feature-card relative overflow-hidden rounded-2xl p-6 sm:p-7"
        style={{ borderLeft: '2px solid var(--gold)' }}
        onMouseMove={trackCursor}
      >
        {/* Conversation-canvas lighting — the same interior glass light as
            the live dashboard window, plus its slow ambient reflection */}
        <div className="misx-inner-light" aria-hidden="true" />
        <div className="glass-reflection-sweep" aria-hidden="true" />

        <div className="relative flex items-center gap-2.5 mb-4">
          <span className="misx-signal" aria-hidden="true" />
          <span
            className="text-[10.5px] font-semibold tracking-[0.16em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            AI Assistant · Listening
          </span>
        </div>

        <h3
          className="relative text-[20px] sm:text-[22px] font-[600] tracking-[-0.02em] mb-3"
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
          className="relative h-px origin-left mb-4"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(90deg, rgba(42, 91, 150, 0.4), rgba(42, 91, 150, 0.12) 55%, transparent)',
          }}
          variants={{
            hidden: { scaleX: 0, opacity: 0 },
            visible: {
              scaleX: 1,
              opacity: 1,
              transition: { duration: 1.1, delay: 0.4, ease: EASE },
            },
          }}
        />

        <p
          className="relative text-[15px] leading-[1.75] font-medium mb-4"
          style={{ color: 'var(--text-primary)' }}
        >
          No filters.
          <br />
          No spreadsheets.
          <br />
          No complicated dashboards.
        </p>
        <p
          className="relative text-[14.5px] sm:text-[15px] leading-[1.75]"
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

// `titleAs` — heading level for the section title: 'h2' on the landing page
// (Hero owns the h1 there), 'h1' when this section opens its dedicated page.
export default function MISAssistantSection({ titleAs = 'h2' }) {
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

      {/* ── CHAPTER 1 — Intro ───────────────────────────────────────────
          One dedicated viewport: "What is the AI MIS Assistant and why
          should I care?" The grid is vertically centred and holds only the
          hero copy and the live-dashboard stage ending at the Launch CTA, so
          nothing from the next chapter is visible on arrival. */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 min-h-screen flex items-center pt-28 pb-16 lg:pt-[76px] lg:pb-0">
        <div className="w-full grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-14 lg:gap-14 xl:gap-16 items-center">
          {/* LEFT COLUMN (~55%) — hero heading + description only */}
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
              <p>
                Stop spending hours creating reports and searching through
                spreadsheets.
              </p>
              <p>
                Vastra AI MIS Assistant transforms your business data into{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  clear insights, professional reports, and instant answers
                </span>
                , helping you make smarter decisions in seconds.
              </p>
              <p>
                Whether you want to review sales, monitor inventory, track
                employee performance, or understand customer trends, simply ask
                your question in{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  Hindi or English
                </span>{' '}
                and let AI do the rest.
              </p>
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
                    Launch Interactive Demo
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
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ── CHAPTER 2 — Key Capabilities ────────────────────────────────
          A separate chapter, discovered only on scroll: "What capabilities
          does it provide?" Heading line expands, cards stagger up, and the
          "Ask Your Business Anything" card closes the story with the
          secondary CTA. */}
      <motion.div
        className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-8 pb-24 lg:pt-12 lg:pb-32"
        variants={staggerSlow}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_LATE}
      >
        {/* Architectural daylight behind the capability modules — the first
            beat of the chapter's entrance, then the label, cards, canvas */}
        <motion.div
          className="misx-cap-ambient"
          aria-hidden="true"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { duration: 1.8, ease: 'easeOut' } },
          }}
        />

        <motion.div variants={fadeUp} className="flex items-center gap-4 mb-6 lg:mb-7">
          <h2
            className="text-[13px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap"
            style={{ color: 'var(--gold)' }}
          >
            Key Capabilities
          </h2>
          <motion.div
            variants={lineVariants}
            className="flex-1 h-px origin-left"
            aria-hidden="true"
            style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7">
          {FEATURE_BLOCKS.map(block => (
            <FeatureBlock key={block.title} {...block} />
          ))}
        </div>

        {/* AI intelligence core — a zero-height in-flow anchor at the exact
            seam where the two capability modules meet the conversation
            canvas. The tiny core breathes there; every cycle its light
            travels invisible paths toward the three cards, a soft segment
            flows once around each card frame (misx-trace-ring inside the
            cards, same 7s timeline), and the light returns home. Desktop
            only — the geometry has no meaning once the cards stack. */}
        <div className="misx-core-anchor" aria-hidden="true">
          <span className="misx-core" />
          <span className="misx-beam misx-beam-l" />
          <span className="misx-beam misx-beam-r" />
          <span className="misx-beam misx-beam-d" />
        </div>

        {/* Closing block — reinforces the promise and hands off to the demo */}
        <motion.div
          variants={fadeUp}
          className="max-w-[720px] mx-auto mt-8 lg:mt-10 flex flex-col gap-5"
        >
          <AskAnythingCard />

          <a href={BOOK_DEMO_HREF} className="btn-primary w-full justify-center">
            Book a Live Demo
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
        </motion.div>
      </motion.div>
    </section>
  )
}
