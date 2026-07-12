import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1]

const ITEMS = [
  'Professional AI fashion models',
  'Intelligent background generation',
  'High-quality catalog images',
  'Consistent brand styling',
  'Multiple poses and angles',
  'Faster product launches',
  'Significant reduction in photoshoot expenses',
]

const listVariants = {
  collapsed: { height: 0, opacity: 0, transition: { duration: 0.35, ease: EASE } },
  open: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.45, ease: EASE, staggerChildren: 0.07, delayChildren: 0.08 },
  },
}

const itemVariants = {
  collapsed: { opacity: 0, y: -6 },
  open: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
}

// Collapsible "Why Businesses Love It" checklist for the AI Model Photoshoot
// hero (Task 4). Starts collapsed; expands with a staggered per-item reveal.
export default function WhyBusinessesLoveIt() {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="btn-secondary"
        aria-expanded={open}
        aria-controls="why-businesses-love-it-list"
      >
        Why Businesses Love It
        <motion.svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <path d="M6 9l6 6 6-6" />
        </motion.svg>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            id="why-businesses-love-it-list"
            key="checklist"
            variants={listVariants}
            initial="collapsed"
            animate="open"
            exit="collapsed"
            style={{ overflow: 'hidden' }}
            className="mt-5 flex flex-col gap-3"
          >
            {ITEMS.map(item => (
              <motion.li
                key={item}
                variants={itemVariants}
                className="flex items-start gap-2.5 text-[14.5px] leading-snug"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span aria-hidden="true">✅</span>
                <span>{item}</span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
