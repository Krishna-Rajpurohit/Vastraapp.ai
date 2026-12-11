import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const EASE = [0.16, 1, 0.3, 1]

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

const VIEWPORT = { once: true, margin: '-80px' }

/**
 * The unique below-hero content of a dedicated feature page: how-it-works
 * steps, an FAQ, and cross-links to the live demo and the sibling feature.
 * The FAQ copy comes from src/seo/seoConfig.js so the on-page text and the
 * emitted FAQPage schema can never drift apart.
 */
export default function FeatureDetails({ steps, faqs, demo, crossLink }) {
  return (
    <section
      className="relative max-w-[1100px] mx-auto px-6 pb-24 pt-4"
      aria-label="How it works and common questions"
    >
      {/* How it works */}
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
      >
        <motion.h2
          variants={fadeUp}
          className="text-[26px] sm:text-[30px] font-[350] tracking-[-0.02em] mb-8"
          style={{ color: 'var(--text-primary)' }}
        >
          How it works
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-16">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              variants={fadeUp}
              className="glass rounded-2xl p-6"
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <p
                className="text-[12px] font-semibold tracking-[0.18em] uppercase mb-3"
                style={{ color: 'var(--gold)' }}
              >
                Step {i + 1}
              </p>
              <h3
                className="text-[16px] font-semibold tracking-[-0.01em] mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                {step.title}
              </h3>
              <p className="text-[14px] leading-[1.7] m-0" style={{ color: 'var(--text-secondary)' }}>
                {step.body}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* FAQ */}
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
      >
        <motion.h2
          variants={fadeUp}
          className="text-[26px] sm:text-[30px] font-[350] tracking-[-0.02em] mb-8"
          style={{ color: 'var(--text-primary)' }}
        >
          Common questions
        </motion.h2>
        <div className="flex flex-col gap-4 mb-16">
          {faqs.map(({ q, a }) => (
            <motion.details
              key={q}
              variants={fadeUp}
              className="glass rounded-2xl px-6 py-5 group"
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <summary
                className="text-[15px] font-semibold cursor-pointer list-none select-none"
                style={{ color: 'var(--text-primary)' }}
              >
                {q}
              </summary>
              <p
                className="text-[14px] leading-[1.75] mt-3 mb-0"
                style={{ color: 'var(--text-secondary)' }}
              >
                {a}
              </p>
            </motion.details>
          ))}
        </div>
      </motion.div>

      {/* Cross-links */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
        className="flex flex-col sm:flex-row items-center justify-center gap-3"
      >
        {demo && (
          <a href={demo.href} target="_blank" rel="noopener" className="btn-primary justify-center">
            {demo.label}
          </a>
        )}
        <Link to={crossLink.to} className="btn-secondary justify-center">
          {crossLink.label}
        </Link>
      </motion.div>
    </section>
  )
}
