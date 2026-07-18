import { motion } from 'framer-motion'
import AISparkle from './AISparkle'

const EASE = [0.16, 1, 0.3, 1]
const WORD_DELAYS = [0.35, 0.7, 1.05, 1.4]

function RevealWord({ children, delay }) {
  return (
    <motion.span
      className="inline-block"
      initial={{ clipPath: 'inset(0 100% 0 0)', filter: 'blur(4px)' }}
      animate={{ clipPath: 'inset(0 0% 0 0)', filter: 'blur(0px)' }}
      transition={{ duration: 0.55, delay, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.span>
  )
}

export default function HeroContent({ onWatchFeatures }) {
  return (
    <div className="flex flex-col items-start">
      {/* Eyebrow */}
      <motion.div
        className="flex items-center gap-2.5 mb-7"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
      >
        <div
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium tracking-wide"
          style={{
            background: 'rgba(42, 91, 150,0.1)',
            border: '1px solid rgba(42, 91, 150,0.25)',
            color: 'var(--gold)',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full active-dot"
            style={{ background: 'var(--gold)' }}
          />
          AI Workforce Platform
        </div>
      </motion.div>

      {/* Headline — cinematic clip-path reveal, word by word */}
      <h1
        className="mb-4 leading-[1.06] tracking-[-0.03em]"
        style={{ color: 'var(--text-primary)' }}
      >
        <span className="block text-[52px] sm:text-[60px] lg:text-[66px] xl:text-[76px] font-[280]">
          <RevealWord delay={WORD_DELAYS[0]}>Meet</RevealWord>{' '}
          <RevealWord delay={WORD_DELAYS[1]}>Your</RevealWord>{' '}
          <RevealWord delay={WORD_DELAYS[2]}>
            <AISparkle startDelay={4}>
              <span className="font-[680]" style={{ color: 'var(--gold)' }}>
                AI
              </span>
            </AISparkle>
          </RevealWord>{' '}
          <RevealWord delay={WORD_DELAYS[3]}>Workforce.</RevealWord>
        </span>
      </h1>

      {/* Supporting headline */}
      <motion.p
        className="text-[17px] sm:text-[19px] lg:text-[21px] font-[350] tracking-[-0.01em] mb-6"
        style={{ color: 'var(--text-secondary)' }}
        initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.7, delay: 1.9, ease: EASE }}
      >
        Six AI Specialists. One Textile Business. Unlimited Scale.
      </motion.p>

      {/* Description */}
      <motion.p
        className="text-[15px] sm:text-[16px] leading-[1.75] mb-10 max-w-[520px]"
        style={{ color: 'var(--text-secondary)' }}
        initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.7, delay: 2.2, ease: EASE }}
      >
        From product photoshoots and catalog management to inventory
        intelligence, customer communication, and business insights —
        Vastra deploys a team of AI specialists that work together to help
        textile businesses grow faster, reduce manual work, and operate
        around the clock.
      </motion.p>

      {/* CTAs */}
      <motion.div
        className="flex flex-wrap items-center gap-3"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 2.5, ease: EASE }}
      >
        <a href="#demo" className="btn-primary">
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
        <button type="button" onClick={onWatchFeatures} className="btn-secondary">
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
            <circle cx="12" cy="12" r="10" />
            <polygon points="10,8 16,12 10,16" />
          </svg>
          Watch AI Features
        </button>
      </motion.div>
    </div>
  )
}
