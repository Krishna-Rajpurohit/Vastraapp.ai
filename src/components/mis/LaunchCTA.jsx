import { motion } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1]

// Placeholder route — will point at the real SaaS application when it ships.
const LIVE_APP_HREF = '/launch-assistant'

// Final beat — the invitation to the real product.
export default function LaunchCTA({ onAskAnother }) {
  return (
    <motion.div
      className="flex flex-col items-center text-center pt-4 pb-2"
      initial={{ opacity: 0, y: 22, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <p className="text-[14.5px] mb-6 max-w-[440px]" style={{ color: 'var(--text-secondary)' }}>
        This was a demonstration on sample data. Connect your own business and
        the answers become yours.
      </p>
      <a
        href={LIVE_APP_HREF}
        className="btn-primary justify-center text-[16px]"
        style={{ padding: '17px 38px' }}
      >
        Launch Live AI Assistant
        <svg
          width="17" height="17" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </a>
      {onAskAnother && (
        <button type="button" onClick={onAskAnother} className="btn-secondary mt-4">
          Ask another question
        </button>
      )}
    </motion.div>
  )
}
