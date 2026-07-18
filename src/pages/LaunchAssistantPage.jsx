import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { BOOK_DEMO_HREF } from '../content/contact'

// Placeholder for the real SaaS application (the "Launch Live AI Assistant"
// CTA lands here until the product URL exists). Swap the copy + Link for a
// redirect once the live app ships.
export default function LaunchAssistantPage() {
  return (
    <motion.section
      className="relative min-h-screen flex items-center"
      style={{ backgroundColor: 'var(--bg-primary)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>
      <div className="relative z-10 w-full max-w-xl mx-auto px-6 text-center">
        <div className="glass rounded-3xl p-10" style={{ boxShadow: 'var(--shadow-md)' }}>
          <p
            className="text-[12px] font-semibold tracking-[0.22em] uppercase mb-4"
            style={{ color: 'var(--gold)' }}
          >
            Vastra AI
          </p>
          <h1
            className="text-[30px] font-[350] tracking-[-0.02em] mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            The live assistant is almost here
          </h1>
          <p className="text-[15px] leading-relaxed mb-8" style={{ color: 'var(--text-secondary)' }}>
            We're onboarding early textile businesses now. Book a live demo and
            be among the first to run your business on Vastra AI.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href={BOOK_DEMO_HREF} className="btn-primary justify-center">
              Book a Live Demo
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
            <Link to="/mis-assistant-demo" className="btn-secondary justify-center">
              Back to the Experience
            </Link>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
