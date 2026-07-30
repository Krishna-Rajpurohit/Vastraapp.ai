import { motion } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import BookDemoButton from '../components/booking/BookDemoButton'
import { BOOK_DEMO_HREF, BOOK_DEMO_PHONE_DISPLAY } from '../content/contact'

const EASE = [0.16, 1, 0.3, 1]
const VIEWPORT = { once: true, margin: '-100px' }

// The six specialists, in the page's own scroll order. One believable,
// specific line each — no superlatives (Task 6).
const TEAM = [
  { name: 'AI Model Photoshoot', gain: 'Catalog-ready model shots from a fabric photo' },
  { name: 'AI MIS Assistant', gain: 'Plain-language answers from your business data' },
  { name: 'AI Data Entry Operator', gain: 'Spoken orders become complete ERP records' },
  { name: 'AI Calling Agent', gain: 'Routine business calls, handled and logged' },
  { name: 'AI Image Search', gain: 'Find lookalikes inside your own catalog' },
  { name: 'Smart Business Planning', gain: 'Repeat workflows, generated on demand' },
]

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE } },
}

export default function FinalConversionSection() {
  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      {/* Ambient climax light — reuses the existing float-light vocabulary. */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="mis-float-light-1" />
        <div className="mis-float-light-2" />
        <div className="hero-vignette" />
      </div>

      <motion.div
        className="relative max-w-5xl mx-auto px-6 flex flex-col items-center text-center"
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
        variants={container}
      >
        <motion.div variants={fadeUp} className="flex items-center gap-2 mb-6">
          <span className="w-1.5 h-1.5 rounded-full active-dot" style={{ background: 'var(--gold)' }} />
          <span className="text-[12px] font-medium tracking-[0.16em] uppercase" style={{ color: 'var(--gold)' }}>
            Your Complete AI Workforce
          </span>
        </motion.div>

        <AIEmployeeTitle
          standalone
          line1="Six specialists."
          gold="One team."
          className="mb-6"
        />

        <motion.p
          variants={fadeUp}
          className="text-[16px] sm:text-[18px] leading-[1.7] max-w-[560px] mb-12"
          style={{ color: 'var(--text-secondary)' }}
        >
          Everything you've just seen works together as one AI team for your
          textile business — reducing manual work and giving you back your
          hours. See it run on your own catalog and workflows.
        </motion.p>

        {/* The six, gathered */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-14">
          {TEAM.map(member => (
            <motion.div
              key={member.name}
              variants={fadeUp}
              className="mis-feature-card relative overflow-hidden rounded-2xl p-5 text-left flex flex-col gap-1.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="misx-bullet" aria-hidden="true" />
                <span className="text-[14.5px] font-semibold tracking-[-0.01em]" style={{ color: 'var(--text-primary)' }}>
                  {member.name}
                </span>
              </div>
              <p className="text-[13px] leading-[1.6] pl-[15px]" style={{ color: 'var(--text-secondary)' }}>
                {member.gain}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div variants={fadeUp} className="flex flex-col items-center gap-4">
          <BookDemoButton className="btn-primary text-[16px]" glow />
          <p className="text-[13.5px]" style={{ color: 'var(--text-muted)' }}>
            A no-commitment walkthrough — or call{' '}
            <a href={BOOK_DEMO_HREF} className="underline" style={{ color: 'var(--gold)' }}>
              {BOOK_DEMO_PHONE_DISPLAY}
            </a>
          </p>
          <p className="text-[12px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
            VastraApp.ai is part of{' '}
            <a
              href="https://vastraapp.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              style={{ color: 'var(--text-secondary)' }}
            >
              VastraApp
            </a>{' '}
            — digitizing India's textile trade.
          </p>
        </motion.div>
      </motion.div>
    </section>
  )
}
