import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

// Client-side catch-all (Route path="*"). Direct hits on unknown URLs never
// reach React — the host serves public/404.html with a real 404 status; this
// page covers in-app navigation to a bad path. noindex via seoConfig's '*'.
export default function NotFoundPage() {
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
            404
          </p>
          <h1
            className="text-[30px] font-[350] tracking-[-0.02em] mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            This page doesn't exist
          </h1>
          <p className="text-[15px] leading-relaxed mb-8" style={{ color: 'var(--text-secondary)' }}>
            The link may be outdated. Everything the AI workforce can do lives
            on the home page.
          </p>
          <div className="flex justify-center">
            <Link to="/" className="btn-primary justify-center">
              Back to VastraApp.ai
            </Link>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
