import { motion } from 'framer-motion'
import { fadeIn } from '../../animations/variants'
import { smoothScrollToSection } from '../../utilities/smoothScroll'

export default function ScrollIndicator() {
  // First feature section after the hero — AI Model Photoshoot always leads.
  const handleClick = () => {
    smoothScrollToSection('ai-model-photoshoot')
  }

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      transition={{ delay: 1.4 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer select-none"
      onClick={handleClick}
      role="button"
      aria-label="Scroll to explore AI workforce"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && handleClick()}
      whileHover={{ opacity: 0.75 }}
    >
      <span
        className="text-[11px] font-medium tracking-widest uppercase"
        style={{ color: 'var(--text-muted)' }}
      >
        Explore Our AI Workforce
      </span>
      <div className="scroll-arrow" style={{ color: 'var(--text-muted)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M5 12l7 7 7-7"/>
        </svg>
      </div>
    </motion.div>
  )
}
