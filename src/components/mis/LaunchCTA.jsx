import { motion } from 'framer-motion'
import BookDemoButton from '../booking/BookDemoButton'

const EASE = [0.16, 1, 0.3, 1]

// Final beat — the contextual conversion after the visitor has seen the
// assistant work (Task 4). Honest framing (sample data → your data), then the
// real next step: book a live demo. Replaces the earlier placeholder
// "Launch Live AI Assistant" link (the product is pre-launch).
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
        This was a demonstration on sample data. See these answers on your own
        business — book a live walkthrough.
      </p>
      <BookDemoButton className="btn-primary justify-center text-[16px]" />
      {onAskAnother && (
        <button type="button" onClick={onAskAnother} className="btn-secondary mt-4">
          Ask another question
        </button>
      )}
    </motion.div>
  )
}
