import { motion } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import MISLiveDashboard from '../components/mis/MISLiveDashboard'

const EASE = [0.16, 1, 0.3, 1]

// Feature showcase for the AI MIS Assistant — used as the hero of the
// dedicated /ai-mis-assistant page and reused on the landing page (same
// pattern as PhotoshootHeroSection). The right panel now runs a live,
// self-looping BI dashboard (MISLiveDashboard); the full-screen interactive
// experience lives at /mis-assistant-demo.
const DEMO_HREF = '/mis-assistant-demo'

// Matches the "book a demo" phone CTA already used in the Navbar.
const BOOK_DEMO_HREF = 'tel:+911234567890'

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

const infoCardVariants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, delay: 1.15, ease: EASE },
  },
}

const secondaryCtaVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, delay: 1.3, ease: EASE } },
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

function FeatureBlock({ emoji, title, intro, items, outro }) {
  return (
    <motion.div variants={fadeUp}>
      <div className="mis-feature-card relative overflow-hidden rounded-2xl p-6 sm:p-7">
        <div className="flex items-center gap-3.5 mb-4">
          <span
            className="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-xl text-[20px]"
            style={{
              background: 'rgba(42, 91, 150, 0.10)',
              border: '1px solid var(--border)',
            }}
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
          className="text-[14.5px] leading-relaxed mb-4 whitespace-pre-line"
          style={{ color: 'var(--text-secondary)' }}
        >
          {intro}
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 mb-1">
          {items.map(item => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-[14px] leading-snug"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span
                className="flex-shrink-0 mt-[7px] w-1 h-1 rounded-full"
                style={{ background: 'var(--gold)' }}
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {outro && (
          <p
            className="text-[14px] leading-relaxed mt-4 pt-4"
            style={{
              color: 'var(--text-muted)',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            {outro}
          </p>
        )}
      </div>
    </motion.div>
  )
}

export default function MISAssistantSection() {
  return (
    <section
      id="ai-mis-assistant"
      className="relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Ambient backdrop — same language as the rest of the page */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-14 lg:gap-14 xl:gap-16 items-start">
          {/* LEFT COLUMN (~55%) — hero heading, description, key capabilities */}
          <motion.div
            className="flex flex-col items-start"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
          >
            {/* The shared AI-employee product title system */}
            <AIEmployeeTitle line1="AI MIS" gold="Assistant" className="mb-6" />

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

            {/* Key Capabilities */}
            <motion.div variants={fadeUp} className="w-full flex items-center gap-4 mt-10 mb-6">
              <h2
                className="text-[13px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: 'var(--gold)' }}
              >
                Key Capabilities
              </h2>
              <div
                className="flex-1 h-px"
                aria-hidden="true"
                style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
              />
            </motion.div>

            <div className="w-full flex flex-col gap-6">
              {FEATURE_BLOCKS.map(block => (
                <FeatureBlock key={block.title} {...block} />
              ))}
            </div>
          </motion.div>

          {/* RIGHT COLUMN (~45%) — cinematic visual showcase: demo video
              placeholder, launch CTA, "Ask Your Business Anything" info card
              and Book a Live Demo. Intentionally static: the real interactive
              experience lives on its own page, so nothing here imitates a
              dashboard or AI interface. */}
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
                    className="btn-primary w-full justify-center"
                  >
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

                {/* Info card — reinforces why to launch the demo */}
                <motion.div variants={infoCardVariants}>
                  <div
                    className="mis-feature-card relative overflow-hidden rounded-2xl p-6 sm:p-7"
                    style={{ borderLeft: '2px solid var(--gold)' }}
                  >
                    <h3
                      className="text-[20px] sm:text-[22px] font-[600] tracking-[-0.02em] mb-4"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Ask Your Business{' '}
                      <span style={{ color: 'var(--gold)' }}>Anything</span>
                    </h3>
                    <p
                      className="text-[15px] leading-[1.75] font-medium mb-4"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      No filters.
                      <br />
                      No spreadsheets.
                      <br />
                      No complicated dashboards.
                    </p>
                    <p
                      className="text-[14.5px] sm:text-[15px] leading-[1.75]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Simply ask your business question in Hindi or English and
                      receive instant AI-generated insights together with
                      easy-to-understand reports and visual analytics.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={secondaryCtaVariants}>
                  <a
                    href={BOOK_DEMO_HREF}
                    className="btn-secondary w-full justify-center"
                  >
                    Book a Live Demo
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
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                  </a>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
