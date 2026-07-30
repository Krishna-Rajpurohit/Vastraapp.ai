import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { DOCUMENT_CASCADE } from './experienceScript'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

const EASE = [0.16, 1, 0.3, 1]

// Pacing: one document at a time, deliberately unhurried so visitors watch
// the AI work — card appears, generates for a beat, then verifies green.
const SHOW_BASE_MS = 150
const STEP_MS = 380
const VERIFY_AFTER_MS = 240

// Shared with the final SuccessStack so documents keep their identity.
export const ICONS = {
  order: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6M9 13h6M9 17h6" />
    </svg>
  ),
  job: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4L8.5 15.5M14.5 14.5L20 20M8.5 8.5L12 12" />
    </svg>
  ),
  invoice: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 2v20l2.5-1.5L9 22l2.5-1.5L14 22l2.5-1.5L19 22V2l-2.5 1.5L14 2l-2.5 1.5L9 2 6.5 3.5z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  ),
  customer: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  delivery: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  ),
}

function VerifiedBadge() {
  return (
    <motion.span
      className="flex items-center gap-1.5 flex-shrink-0"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <span
        className="flex items-center justify-center w-[18px] h-[18px] rounded-full"
        style={{
          background: 'rgba(74, 222, 128, 0.12)',
          border: '1px solid rgba(74, 222, 128, 0.35)',
        }}
        aria-hidden="true"
      >
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d="M20 6L9 17l-5-5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, delay: 0.1, ease: 'easeOut' }}
          />
        </svg>
      </span>
      <span className="text-[10px] font-semibold" style={{ color: '#4ADE80' }}>
        Verified
      </span>
    </motion.span>
  )
}

function GeneratingBadge() {
  return (
    <span className="flex items-center gap-1.5 flex-shrink-0">
      <span className="inline-flex gap-[3px]" aria-hidden="true">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-[3.5px] h-[3.5px] rounded-full"
            style={{
              background: 'var(--gold)',
              animation: `dotPulse 1.2s ease-in-out ${i * 0.18}s infinite`,
            }}
          />
        ))}
      </span>
      <span className="text-[10px] font-medium" style={{ color: 'var(--gold)' }}>
        Generating…
      </span>
    </span>
  )
}

// The automation sequence — one instruction becomes five linked records.
// Cards materialize one after another down an animated workflow line.
export default function DocumentCascade({ onDone }) {
  const reduced = usePrefersReducedMotion()
  const [shown, setShown] = useState(() => (reduced ? DOCUMENT_CASCADE.length : 0))
  const [verified, setVerified] = useState(() => (reduced ? DOCUMENT_CASCADE.length : 0))

  useEffect(() => {
    if (reduced) {
      onDone?.()
      return undefined
    }
    const timers = []
    DOCUMENT_CASCADE.forEach((_, i) => {
      timers.push(setTimeout(() => setShown(i + 1), SHOW_BASE_MS + i * STEP_MS))
      timers.push(
        setTimeout(() => setVerified(i + 1), SHOW_BASE_MS + i * STEP_MS + VERIFY_AFTER_MS)
      )
    })
    timers.push(
      setTimeout(
        () => onDone?.(),
        SHOW_BASE_MS + (DOCUMENT_CASCADE.length - 1) * STEP_MS + VERIFY_AFTER_MS + 400
      )
    )
    return () => timers.forEach(clearTimeout)
  }, [reduced, onDone])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p
            className="text-[10.5px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            Automation Sequence
          </p>
          <p className="text-[11.5px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
            One instruction · five linked records
          </p>
        </div>
        <span
          className="text-[10px] font-semibold tabular-nums px-2.5 py-1 rounded-full"
          style={{
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          {verified} / {DOCUMENT_CASCADE.length}
        </span>
      </div>

      <div className="flex flex-col">
        {DOCUMENT_CASCADE.map((doc, i) => {
          const visible = i < shown
          const isVerified = i < verified
          const Icon = ICONS[doc.icon]
          if (!visible) return null
          return (
            <div key={doc.key} className="flex flex-col">
              {/* Workflow line — draws down to the arriving document */}
              {i > 0 && (
                <motion.span
                  className="w-px h-5 ml-[19px] origin-top"
                  style={{
                    background: 'linear-gradient(180deg, var(--gold), var(--gold-bright))',
                    boxShadow: '0 0 8px rgba(var(--gold-rgb), 0.35)',
                  }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  aria-hidden="true"
                />
              )}

              <motion.div
                className="flex items-center gap-3 rounded-2xl px-4 py-3.5"
                style={{
                  background: 'var(--bg-secondary)',
                  border: `1px solid ${
                    isVerified ? 'rgba(74, 222, 128, 0.22)' : 'var(--border-subtle)'
                  }`,
                  transition: 'border-color 500ms ease',
                }}
                initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.5, delay: i > 0 ? 0.22 : 0, ease: EASE }}
              >
                <span
                  className="flex-shrink-0 flex items-center justify-center w-[30px] h-[30px] rounded-lg"
                  aria-hidden="true"
                  style={{
                    background: 'rgba(var(--gold-rgb), 0.09)',
                    border: '1px solid var(--border)',
                    color: 'var(--gold)',
                  }}
                >
                  <Icon />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-baseline gap-2">
                    <span
                      className="text-[13px] font-semibold tracking-[-0.01em]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {doc.title}
                    </span>
                    <span className="text-[10.5px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {doc.id}
                    </span>
                  </span>
                  <span
                    className="block text-[11px] mt-0.5 truncate"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {doc.summary}
                  </span>
                </span>
                {isVerified ? <VerifiedBadge /> : <GeneratingBadge />}
              </motion.div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
