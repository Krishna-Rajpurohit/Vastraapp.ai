import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, animate } from 'framer-motion'
import { SALES_ORDER_FIELDS } from './experienceScript'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

const EASE = [0.16, 1, 0.3, 1]

/* ── Confidence indicators ────────────────────────────────────────────────
   Each important field is validated the moment the AI finishes it: a small
   circular gauge draws to its confidence while the number counts up — in
   parallel with the cursor moving on, so the workflow never pauses. */
function ConfidenceRing({ percent, size = 18, stroke = 2 }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const half = size / 2
  return (
    <svg width={size} height={size} className="flex-shrink-0" aria-hidden="true">
      <g transform={`rotate(-90 ${half} ${half})`}>
        <circle
          cx={half}
          cy={half}
          r={r}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={half}
          cy={half}
          r={r}
          fill="none"
          stroke="var(--gold)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - percent / 100) }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
          style={{ filter: 'drop-shadow(0 0 4px rgba(var(--gold-rgb), 0.45))' }}
        />
      </g>
    </svg>
  )
}

function AnimatedPercent({ target }) {
  const reduced = usePrefersReducedMotion()
  const [val, setVal] = useState(() => (reduced ? target : 0))

  useEffect(() => {
    if (reduced) {
      setVal(target)
      return undefined
    }
    const ctrl = animate(0, target, {
      duration: 0.9,
      delay: 0.15,
      ease: 'easeOut',
      onUpdate: v => setVal(Math.round(v)),
    })
    return () => ctrl.stop()
  }, [target, reduced])

  return <>{val}%</>
}

function FieldValidation({ validation }) {
  return (
    <motion.span
      className="flex items-center gap-1.5 flex-shrink-0"
      initial={{ opacity: 0, x: 6, filter: 'blur(4px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
    >
      <span
        className="text-[9px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap"
        style={{ color: 'var(--gold)' }}
      >
        {validation.label}
      </span>
      <ConfidenceRing percent={validation.percent} />
      <span
        className="text-[9.5px] font-semibold tabular-nums"
        style={{ color: 'var(--text-secondary)' }}
      >
        <AnimatedPercent target={validation.percent} />
      </span>
    </motion.span>
  )
}

// How long the AI cursor takes to glide to a field (plus its click beat)
// before the field's own interaction begins.
const CURSOR_TRAVEL_MS = 240
const TYPE_MS = 11

/* ── Auto-operated controls ───────────────────────────────────────────────
   Each control receives `state` ('idle' | 'engaged' | 'done') and runs its
   own interaction the moment it is engaged, then reports completion so the
   cursor can move on. Everything is timed like a person using a real ERP —
   dropdowns open and walk their options, checkboxes tick one by one, the
   calendar picks its date. */

function AutoText({ field, state, onComplete }) {
  const [n, setN] = useState(0)
  const done = state === 'done' || n >= field.value.length

  useEffect(() => {
    if (state !== 'engaged') return undefined
    // Completion is scheduled from the interval callback, never inside a
    // state updater (StrictMode double-invokes updaters in dev).
    let i = 0
    let doneTimer
    const int = setInterval(() => {
      i += 1
      setN(i)
      if (i >= field.value.length) {
        clearInterval(int)
        doneTimer = setTimeout(onComplete, 110)
      }
    }, TYPE_MS)
    return () => {
      clearInterval(int)
      clearTimeout(doneTimer)
    }
  }, [state, field.value.length, onComplete])

  const shown = state === 'done' ? field.value : field.value.slice(0, n)

  return (
    <span className="flex items-center gap-2 text-[12.5px]" style={{ color: 'var(--text-primary)' }}>
      {field.swatch && (done || n > 0) && (
        <motion.span
          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ background: field.swatch, boxShadow: `0 0 8px ${field.swatch}66` }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
          aria-hidden="true"
        />
      )}
      {shown ? (
        <span className="font-medium">{shown}</span>
      ) : (
        <span style={{ color: 'var(--text-muted)' }}>—</span>
      )}
      {state === 'engaged' && !done && <span className="dex-caret dex-caret-steady" />}
    </span>
  )
}

function AutoSelect({ field, state, onComplete }) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const [picked, setPicked] = useState(false)
  const targetIdx = field.options.indexOf(field.value)

  useEffect(() => {
    if (state !== 'engaged') return undefined
    // The highlight lands directly on the answer — the AI doesn't scan,
    // it already knows.
    const timers = [
      setTimeout(() => setOpen(true), 60),
      setTimeout(() => setHighlight(targetIdx), 220),
      setTimeout(() => setPicked(true), 360),
      setTimeout(() => setOpen(false), 480),
      setTimeout(onComplete, 660),
    ]
    return () => timers.forEach(clearTimeout)
  }, [state, targetIdx, onComplete])

  const showValue = picked || state === 'done'

  return (
    <>
      <span className="flex items-center justify-between gap-2 text-[12.5px]">
        {showValue ? (
          <motion.span
            className="font-medium"
            style={{ color: 'var(--text-primary)' }}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {field.value}
          </motion.span>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>Select…</span>
        )}
        <motion.svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </motion.svg>
      </span>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute left-0 right-0 rounded-xl overflow-hidden"
            style={{
              [field.dropUp ? 'bottom' : 'top']: 'calc(100% + 6px)',
              background: 'var(--bg-glass)',
              backdropFilter: 'blur(20px) saturate(160%)',
              WebkitBackdropFilter: 'blur(20px) saturate(160%)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 30,
            }}
            initial={{ opacity: 0, y: field.dropUp ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: field.dropUp ? 4 : -4, transition: { duration: 0.18 } }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            {field.options.map((opt, i) => {
              const isTarget = i === targetIdx
              const lit = highlight === i || (picked && isTarget)
              return (
                <div
                  key={opt}
                  className="px-3.5 py-2.5 text-[12px] font-medium"
                  style={{
                    color: lit ? 'var(--text-primary)' : 'var(--text-secondary)',
                    background: lit ? 'rgba(var(--gold-rgb), 0.13)' : 'transparent',
                    borderLeft: `2px solid ${picked && isTarget ? 'var(--gold)' : 'transparent'}`,
                    transition: 'background 200ms ease, color 200ms ease, border-color 200ms ease',
                  }}
                >
                  {opt}
                </div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function AutoChecks({ field, state, onComplete }) {
  const [checked, setChecked] = useState(() => new Set())
  const targets = field.value

  useEffect(() => {
    if (state !== 'engaged') return undefined
    const timers = targets.map((size, i) =>
      setTimeout(() => {
        setChecked(prev => new Set(prev).add(size))
      }, 100 + i * 160)
    )
    timers.push(setTimeout(onComplete, 100 + targets.length * 160 + 140))
    return () => timers.forEach(clearTimeout)
  }, [state, targets, onComplete])

  return (
    <span className="flex flex-wrap items-center gap-2">
      {field.options.map(size => {
        const isOn = state === 'done' ? targets.includes(size) : checked.has(size)
        return (
          <span
            key={size}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
            style={{
              border: `1px solid ${isOn ? 'rgba(var(--gold-rgb), 0.5)' : 'var(--border-subtle)'}`,
              background: isOn ? 'rgba(var(--gold-rgb), 0.09)' : 'transparent',
              transition: 'border-color 300ms ease, background 300ms ease',
            }}
          >
            <span
              className="flex items-center justify-center w-[14px] h-[14px] rounded"
              style={{
                background: isOn ? 'var(--gold)' : 'transparent',
                border: `1.5px solid ${isOn ? 'var(--gold)' : 'var(--border)'}`,
                transition: 'background 250ms ease, border-color 250ms ease',
              }}
              aria-hidden="true"
            >
              {isOn && (
                <motion.svg
                  width="9"
                  height="9"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--bg-primary)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M20 6L9 17l-5-5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  />
                </motion.svg>
              )}
            </span>
            <span
              className="text-[11.5px] font-medium"
              style={{
                color: isOn ? 'var(--text-primary)' : 'var(--text-muted)',
                transition: 'color 300ms ease',
              }}
            >
              {size}
            </span>
          </span>
        )
      })}
    </span>
  )
}

function AutoDate({ field, state, onComplete }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(false)

  useEffect(() => {
    if (state !== 'engaged') return undefined
    const timers = []
    timers.push(setTimeout(() => setOpen(true), 90))
    timers.push(setTimeout(() => setSelected(true), 380))
    timers.push(setTimeout(() => setOpen(false), 600))
    timers.push(setTimeout(onComplete, 780))
    return () => timers.forEach(clearTimeout)
  }, [state, onComplete])

  const showValue = selected || state === 'done'
  const firstDay = new Date(field.year, field.monthIndex, 1).getDay()
  const daysInMonth = new Date(field.year, field.monthIndex + 1, 0).getDate()

  return (
    <>
      <span className="flex items-center justify-between gap-2 text-[12.5px]">
        {showValue ? (
          <motion.span
            className="font-medium"
            style={{ color: 'var(--text-primary)' }}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {field.value}
          </motion.span>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>Pick a date…</span>
        )}
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </span>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute left-0 rounded-xl p-3 w-[218px]"
            style={{
              top: 'calc(100% + 6px)',
              background: 'var(--bg-glass)',
              backdropFilter: 'blur(20px) saturate(160%)',
              WebkitBackdropFilter: 'blur(20px) saturate(160%)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 30,
            }}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.18 } }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            <p
              className="text-[10.5px] font-semibold tracking-[0.12em] uppercase mb-2 text-center"
              style={{ color: 'var(--text-secondary)' }}
            >
              {field.monthLabel}
            </p>
            <div className="grid grid-cols-7 gap-y-0.5 text-center">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={`${d}-${i}`} className="text-[8.5px] font-semibold py-0.5" style={{ color: 'var(--text-muted)' }}>
                  {d}
                </span>
              ))}
              {Array.from({ length: firstDay }, (_, i) => (
                <span key={`pad-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1
                const isTarget = day === field.day
                const lit = isTarget && selected
                return (
                  <span
                    key={day}
                    className="relative text-[10px] leading-[22px] rounded-md mx-auto w-[22px]"
                    style={{
                      color: lit ? 'var(--bg-primary)' : isTarget ? 'var(--gold)' : 'var(--text-secondary)',
                      background: lit ? 'var(--gold)' : 'transparent',
                      fontWeight: isTarget ? 650 : 400,
                      boxShadow: lit ? '0 0 14px rgba(var(--gold-rgb), 0.5)' : 'none',
                      transition: 'background 250ms ease, color 250ms ease, box-shadow 250ms ease',
                    }}
                  >
                    {day}
                  </span>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

const CONTROLS = {
  text: AutoText,
  select: AutoSelect,
  checks: AutoChecks,
  date: AutoDate,
}

/* ── The form ─────────────────────────────────────────────────────────────
   A completely empty Sales Order; the glowing AI cursor glides field to
   field, clicks, and operates each control in turn. */
export default function SalesOrderForm({ onAllDone }) {
  const reduced = usePrefersReducedMotion()
  const containerRef = useRef(null)
  const controlRefs = useRef([])
  const [step, setStep] = useState(-1)
  const [engaged, setEngaged] = useState(false)
  const [cursor, setCursor] = useState({ x: 40, y: 30, visible: false })

  const finished = step >= SALES_ORDER_FIELDS.length

  // Reduced motion: present the completed order, no cursor theatre.
  useEffect(() => {
    if (!reduced) return
    setStep(SALES_ORDER_FIELDS.length)
    onAllDone?.()
  }, [reduced, onAllDone])

  // The cursor wakes shortly after the empty order appears.
  useEffect(() => {
    if (reduced || step !== -1) return undefined
    const t = setTimeout(() => setStep(0), 300)
    return () => clearTimeout(t)
  }, [reduced, step])

  // Glide to the current field, keep it in view, click, engage.
  useEffect(() => {
    if (reduced || step < 0 || finished) return undefined
    const el = controlRefs.current[step]
    const box = containerRef.current
    if (!el || !box) return undefined
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    const b = box.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setCursor({
      x: r.left - b.left + Math.min(96, r.width * 0.38),
      y: r.top - b.top + r.height * 0.66,
      visible: true,
    })
    setEngaged(false)
    const t = setTimeout(() => setEngaged(true), CURSOR_TRAVEL_MS)
    return () => clearTimeout(t)
  }, [reduced, step, finished])

  // Field finished → cursor moves on; after the last one, it bows out.
  const handleComplete = useCallback(() => {
    setEngaged(false)
    setStep(s => s + 1)
  }, [])

  useEffect(() => {
    if (!finished || reduced) return undefined
    setCursor(c => ({ ...c, visible: false }))
    const t = setTimeout(() => onAllDone?.(), 500)
    return () => clearTimeout(t)
  }, [finished, reduced, onAllDone])

  return (
    <div ref={containerRef} className="relative">
      {/* Document header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p
            className="text-[10.5px] font-semibold tracking-[0.18em] uppercase"
            style={{ color: 'var(--gold)' }}
          >
            Sales Order
          </p>
          <p className="text-[11.5px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {finished ? 'SO-1042 · Rahul Textiles' : 'New document'}
          </p>
        </div>
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium"
          style={{
            border: `1px solid ${finished ? 'rgba(74, 222, 128, 0.25)' : 'var(--border)'}`,
            background: finished ? 'rgba(74, 222, 128, 0.08)' : 'rgba(var(--gold-rgb), 0.08)',
            color: finished ? '#4ADE80' : 'var(--gold)',
          }}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full${finished ? '' : ' active-dot'}`}
            aria-hidden="true"
            style={{ background: finished ? '#4ADE80' : 'var(--gold)' }}
          />
          {finished ? 'Created' : 'AI filling…'}
        </span>
      </div>

      {/* Fields */}
      <div className="grid grid-cols-2 gap-2.5">
        {SALES_ORDER_FIELDS.map((field, i) => {
          const state = i < step || finished ? 'done' : i === step && engaged ? 'engaged' : 'idle'
          const Control = CONTROLS[field.type]
          return (
            <div key={field.key} className={field.span === 2 ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
              {/* Label row reserves the validation's height up front so a
                  ring arriving never shifts the grid */}
              <div className="flex items-center justify-between gap-2 mb-1 min-h-[18px]">
                <p
                  className="text-[9.5px] font-semibold tracking-[0.14em] uppercase"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {field.label}
                </p>
                {field.validation && state === 'done' && (
                  <FieldValidation validation={field.validation} />
                )}
              </div>
              <div
                ref={el => {
                  controlRefs.current[i] = el
                }}
                className="relative rounded-xl px-3 py-2.5 min-h-[40px] flex flex-col justify-center"
                style={{
                  background: 'var(--bg-primary)',
                  border: `1px solid ${
                    state === 'engaged'
                      ? 'rgba(var(--gold-rgb), 0.55)'
                      : state === 'done'
                        ? 'rgba(var(--gold-rgb), 0.3)'
                        : 'var(--border-subtle)'
                  }`,
                  boxShadow: state === 'engaged' ? '0 0 18px rgba(var(--gold-rgb), 0.18)' : 'none',
                  transition: 'border-color 300ms ease, box-shadow 300ms ease',
                }}
              >
                {/* One soft pulse the moment the field completes */}
                {state === 'done' && (
                  <motion.span
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    style={{ border: '1px solid var(--gold-bright)' }}
                    initial={{ opacity: 0.55, scale: 1 }}
                    animate={{ opacity: 0, scale: 1.035 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    aria-hidden="true"
                  />
                )}
                <Control field={field} state={state} onComplete={handleComplete} />
              </div>
            </div>
          )
        })}
      </div>

      {/* The AI cursor — glides between fields, clicks, operates */}
      <motion.div
        className="absolute z-40 pointer-events-none"
        style={{ left: 0, top: 0 }}
        initial={false}
        animate={{ x: cursor.x, y: cursor.y, opacity: cursor.visible ? 1 : 0 }}
        transition={{
          x: { duration: 0.28, ease: EASE },
          y: { duration: 0.28, ease: EASE },
          opacity: { duration: 0.3 },
        }}
        aria-hidden="true"
      >
        <motion.div
          key={step}
          className="relative"
          animate={{ scale: [1, 0.85, 1] }}
          transition={{ delay: CURSOR_TRAVEL_MS / 1000 - 0.06, duration: 0.24, ease: 'easeOut' }}
        >
          {/* Soft glow travelling with the cursor */}
          <span
            className="absolute -inset-3 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(var(--gold-rgb), 0.28) 0%, transparent 65%)',
              filter: 'blur(6px)',
            }}
          />
          {/* Tiny sparkle glinting off the tip on each arrival */}
          <motion.svg
            className="absolute -top-1.5 -right-1"
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="var(--gold-bright)"
            initial={{ opacity: 0, scale: 0, rotate: -30 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.4], rotate: 20 }}
            transition={{
              delay: CURSOR_TRAVEL_MS / 1000,
              duration: 0.55,
              ease: 'easeOut',
            }}
          >
            <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
          </motion.svg>
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            className="relative"
            style={{ filter: 'drop-shadow(0 0 8px rgba(var(--gold-rgb), 0.6))' }}
          >
            <path
              d="M5.5 3.2l12.8 7.4-5.6 1.4-3.2 5z"
              fill="var(--gold-bright)"
              stroke="rgba(15, 14, 12, 0.55)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="ml-3 -mt-0.5 inline-block px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wide whitespace-nowrap"
            style={{
              background: 'var(--gold)',
              color: 'var(--bg-primary)',
              boxShadow: '0 0 12px rgba(var(--gold-rgb), 0.4)',
            }}
          >
            AI Operator
          </span>
        </motion.div>
      </motion.div>
    </div>
  )
}
