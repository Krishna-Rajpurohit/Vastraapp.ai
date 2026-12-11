import { motion } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1]

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.16, delayChildren: 0.1 } },
}

const block = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease: EASE },
  },
}

// Scene 4 — the AI explains WHY, then what to do about it. Panel glass tier
// (24px blur / 24px radius), same family as AIWorkforceDashboard.
export default function AIInsightPanel({ insight }) {
  return (
    <motion.div
      className="relative overflow-hidden rounded-3xl p-6 sm:p-8"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-md)',
      }}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
    >
      {/* quiet gold bloom behind the panel header */}
      <div
        className="absolute -top-24 left-10 w-[340px] h-[220px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, var(--studio-light) 0%, transparent 66%)',
        }}
        aria-hidden="true"
      />

      <motion.div variants={block} className="relative flex items-center gap-2.5 mb-5">
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3l1.7 4.6L18 9.3l-4.3 1.7L12 15.6l-1.7-4.6L6 9.3l4.3-1.7z" />
          <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
        </svg>
        <h2
          className="text-[12px] font-semibold tracking-[0.2em] uppercase"
          style={{ color: 'var(--gold)' }}
        >
          Why this happened
        </h2>
        <div
          className="flex-1 h-px"
          style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
          aria-hidden="true"
        />
      </motion.div>

      <motion.p
        variants={block}
        className="relative text-[15.5px] sm:text-[16.5px] leading-[1.8] max-w-[820px] mb-7"
        style={{ color: 'var(--text-primary)' }}
      >
        {insight.why}
      </motion.p>

      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          variants={block}
          className="misx-reco rounded-2xl p-5"
          style={{
            background: 'rgba(21, 153, 206, 0.06)',
            border: '1px solid var(--border)',
            borderLeft: '2px solid var(--gold)',
          }}
        >
          <h3
            className="text-[11px] font-semibold tracking-[0.16em] uppercase mb-2.5"
            style={{ color: 'var(--gold)' }}
          >
            Recommended Action
          </h3>
          <p className="text-[14.5px] leading-[1.7]" style={{ color: 'var(--text-primary)' }}>
            {insight.action}
          </p>
        </motion.div>

        <motion.div
          variants={block}
          className="misx-reco rounded-2xl p-5"
          style={{
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <h3
            className="text-[11px] font-semibold tracking-[0.16em] uppercase mb-2.5"
            style={{ color: 'var(--text-muted)' }}
          >
            Expected Outcome
          </h3>
          <p className="text-[14.5px] leading-[1.7]" style={{ color: 'var(--text-secondary)' }}>
            {insight.expected}
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}
