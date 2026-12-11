import { useEffect, useState } from 'react'
import { motion, AnimatePresence, animate } from 'framer-motion'
import { DOCUMENT_CASCADE, TIME_SAVED_SECONDS } from './experienceScript'
import { ICONS } from './DocumentCascade'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import BookDemoButton from '../booking/BookDemoButton'

const EASE = [0.16, 1, 0.3, 1]

function formatSaved(total) {
  const m = Math.floor(total / 60)
  const s = Math.round(total % 60)
  return `${m}m ${s}s`
}

// Counts up to the estimated time saved — the quiet centrepiece of the
// celebration.
function TimeSaved() {
  const reduced = usePrefersReducedMotion()
  const [val, setVal] = useState(() => (reduced ? TIME_SAVED_SECONDS : 0))

  useEffect(() => {
    if (reduced) return undefined
    const ctrl = animate(0, TIME_SAVED_SECONDS, {
      duration: 1.0,
      delay: 0.35,
      ease: 'easeOut',
      onUpdate: v => setVal(v),
    })
    return () => ctrl.stop()
  }, [reduced])

  return <>{formatSaved(val)}</>
}

// One created document in the final stack — click (or keyboard) to inspect
// what the AI wrote. Accordion: one open at a time.
function DocRow({ doc, index, expanded, onToggle }) {
  const [hovered, setHovered] = useState(false)
  const Icon = ICONS[doc.icon]

  return (
    <motion.div
      className="relative rounded-2xl overflow-hidden"
      style={{
        background: 'var(--bg-secondary)',
        border: `1px solid ${
          expanded
            ? 'rgba(var(--gold-rgb), 0.35)'
            : hovered
              ? 'rgba(var(--gold-rgb), 0.28)'
              : 'var(--border-subtle)'
        }`,
        boxShadow: expanded ? '0 0 24px rgba(var(--gold-rgb), 0.08)' : 'none',
        transition: 'border-color 300ms ease, box-shadow 300ms ease',
      }}
      initial={{ opacity: 0, y: -12, filter: 'blur(5px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.45, delay: 0.12 + index * 0.07, ease: EASE }}
    >
      {/* Workflow illumination — a single glow wave rolls down the stack */}
      <motion.span
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          border: '1px solid var(--gold-bright)',
          boxShadow: '0 0 20px rgba(var(--gold-rgb), 0.25)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.8, 0] }}
        transition={{ delay: 0.3 + index * 0.09, duration: 0.5, ease: 'easeOut' }}
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left cursor-pointer"
        style={{ background: 'transparent', border: 'none', font: 'inherit', color: 'inherit' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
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
        <span
          className="flex-shrink-0 flex items-center justify-center w-[18px] h-[18px] rounded-full"
          aria-hidden="true"
          style={{
            background: 'rgba(18, 183, 120, 0.12)',
            border: '1px solid rgba(18, 183, 120, 0.35)',
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#12B778" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </span>
        <motion.svg
          className="flex-shrink-0"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </motion.svg>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div className="px-4 pb-4">
              <div
                className="h-px mb-3"
                aria-hidden="true"
                style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
              />
              <div className="grid grid-cols-2 gap-2">
                {doc.details.map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg px-3 py-2"
                    style={{
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <p
                      className="text-[9px] font-semibold tracking-[0.14em] uppercase mb-0.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {label}
                    </p>
                    <p className="text-[11.5px] font-medium" style={{ color: 'var(--text-primary)' }}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// The final success sequence: a calm celebration banner, the time saved
// counting up, and the five created documents stacking neatly beneath —
// each one openable for inspection. No confetti; just light.
export default function SuccessStack({ onInspect }) {
  const [openKey, setOpenKey] = useState(null)

  const toggle = key => {
    setOpenKey(k => {
      const next = k === key ? null : key
      onInspect?.(next !== null)
      return next
    })
  }

  return (
    <div>
      {/* Success banner */}
      <motion.div
        className="relative rounded-2xl p-5 mb-4 overflow-hidden"
        style={{
          background: 'rgba(18, 183, 120, 0.07)',
          border: '1px solid rgba(18, 183, 120, 0.25)',
        }}
        initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {/* Subtle celebration — a bloom of light, nothing more */}
        <motion.span
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(18, 183, 120, 0.12) 0%, transparent 60%)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.55] }}
          transition={{ duration: 1.4, delay: 0.3, ease: 'easeOut' }}
          aria-hidden="true"
        />

        <div className="relative flex items-start gap-3">
          <span
            className="relative flex-shrink-0 flex items-center justify-center w-[30px] h-[30px] rounded-full"
            style={{
              background: 'rgba(18, 183, 120, 0.14)',
              border: '1px solid rgba(18, 183, 120, 0.4)',
            }}
            aria-hidden="true"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#12B778" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <motion.path
                d="M20 6L9 17l-5-5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.3, ease: 'easeOut' }}
              />
            </svg>
            <motion.span
              className="absolute -inset-1 rounded-full pointer-events-none"
              style={{ border: '1.5px solid rgba(18, 183, 120, 0.6)' }}
              initial={{ opacity: 0.6, scale: 1 }}
              animate={{ opacity: 0, scale: 1.9 }}
              transition={{ duration: 0.9, delay: 0.55, ease: 'easeOut' }}
              aria-hidden="true"
            />
          </span>
          <span>
            <span
              className="block text-[14px] font-semibold tracking-[-0.01em]"
              style={{ color: 'var(--text-primary)' }}
            >
              All Business Records Successfully Created
            </span>
            <span className="block text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
              Sales Order · Job Slip · Invoice · Customer Record · Delivery Record
            </span>
          </span>
        </div>

        <div
          className="relative h-px my-4"
          aria-hidden="true"
          style={{ background: 'rgba(18, 183, 120, 0.15)' }}
        />

        <div className="relative flex items-end justify-between gap-3">
          <span
            className="text-[10.5px] font-semibold tracking-[0.16em] uppercase pb-1"
            style={{ color: 'var(--text-muted)' }}
          >
            Estimated Time Saved
          </span>
          <span
            className="text-[24px] font-[650] tracking-[-0.02em] tabular-nums leading-none"
            style={{ color: 'var(--gold)', textShadow: '0 0 24px rgba(var(--gold-rgb), 0.35)' }}
          >
            <TimeSaved />
          </span>
        </div>
      </motion.div>

      {/* The stack */}
      <motion.div
        className="flex items-center justify-between mb-2.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <p
          className="text-[10.5px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: 'var(--gold)' }}
        >
          Created Documents
        </p>
        <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
          Tap to inspect
        </p>
      </motion.div>

      <div className="flex flex-col gap-2">
        {DOCUMENT_CASCADE.map((doc, i) => (
          <DocRow
            key={doc.key}
            doc={doc}
            index={i}
            expanded={openKey === doc.key}
            onToggle={() => toggle(doc.key)}
          />
        ))}
      </div>

      {/* Contextual conversion (Task 4) — the highest-intent instant: records
          were just created on sample data. Invite them to see it on theirs. */}
      <motion.div
        className="mt-6 pt-5 flex flex-col items-center text-center gap-3"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6, ease: EASE }}
      >
        <p className="text-[13.5px] leading-[1.6] max-w-[360px]" style={{ color: 'var(--text-secondary)' }}>
          That was a demonstration on sample data. See the AI create records
          inside your own ERP.
        </p>
        <BookDemoButton className="btn-primary justify-center" />
      </motion.div>
    </div>
  )
}
