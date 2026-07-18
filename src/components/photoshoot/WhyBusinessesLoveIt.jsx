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
  collapsed: { height: 0, opacity: 0, transition: { duration: 0.4, ease: EASE } },
  open: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.55, ease: EASE, staggerChildren: 0.06, delayChildren: 0.1 },
  },
}

const itemVariants = {
  collapsed: { opacity: 0, y: -6 },
  open: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
}

function CheckIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--gold)"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="flex-shrink-0 mt-[2px]"
    >
      <circle cx="12" cy="12" r="9" opacity="0.35" />
      <path d="M8.5 12.4l2.4 2.4 4.6-5" />
    </svg>
  )
}

// "Why Businesses Love It" — an expandable glass insight card for the AI
// Model Photoshoot hero. The whole surface is the control: a quiet header
// with a spark chip, and a soft unfolding reveal rather than an accordion.
export default function WhyBusinessesLoveIt() {
  const [open, setOpen] = useState(false)

  return (
    <div className="ps-insight-card mt-8 w-full max-w-[540px]">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="ps-insight-head"
        aria-expanded={open}
        aria-controls="why-businesses-love-it-list"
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
            Why Businesses Love It
          </span>
          <span
            className="block text-[12.5px] mt-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            Seven reasons brands switch to AI photoshoots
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
            id="why-businesses-love-it-list"
            key="checklist"
            variants={listVariants}
            initial="collapsed"
            animate="open"
            exit="collapsed"
            style={{ overflow: 'hidden' }}
          >
            <div className="ps-insight-divider" aria-hidden="true" />
            <ul className="px-5 pb-5 pt-4 flex flex-col gap-3">
              {ITEMS.map(item => (
                <motion.li
                  key={item}
                  variants={itemVariants}
                  className="flex items-start gap-3 text-[14.5px] leading-snug"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <CheckIcon />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
