import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MEMORY_TOKENS, RECOGNITIONS, REASONING_STEPS } from './experienceScript'

const EASE = [0.16, 1, 0.3, 1]

// CENTER — AI Intelligence Layer. A breathing golden core with a slow halo
// and idle data particles, joined to the side panels by hairline energy
// links. While the instruction is being typed, recognition chips float in
// beneath the core; once it is understood, they hand the stage to the
// reasoning engine — a chain of nodes the AI walks one at a time.
const PARTICLES = [
  { r: '74px', d: '6.5s', delay: '0s' },
  { r: '86px', d: '8.2s', delay: '-2.4s' },
  { r: '64px', d: '5.6s', delay: '-1.1s' },
  { r: '94px', d: '9.4s', delay: '-4.8s' },
  { r: '80px', d: '7.3s', delay: '-3.5s' },
]

const STATUS_BY_PHASE = {
  waiting: 'Awaiting your instruction…',
  typing: 'Understanding as you type…',
  settling: 'Reviewing the details…',
  ready: 'Instruction understood',
}

function RecognitionChip({ token, label, index }) {
  return (
    // Outer span carries the perpetual float so it never fights the
    // entrance transform on the inner motion element.
    <span
      className="dex-chip-float"
      style={{ animationDelay: `${-index * 1.7}s` }}
    >
      <motion.span
        className="flex items-center gap-2 px-3.5 py-2 rounded-full"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(16px) saturate(150%)',
          WebkitBackdropFilter: 'blur(16px) saturate(150%)',
          border: '1px solid var(--border)',
          boxShadow: '0 0 18px rgba(var(--gold-rgb), 0.10)',
        }}
        initial={{ opacity: 0, y: 16, scale: 0.94, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <span
          className="text-[12px] font-medium whitespace-nowrap"
          style={{ color: 'var(--text-primary)' }}
        >
          {token}
        </span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--gold)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
        <span
          className="text-[10.5px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap"
          style={{ color: 'var(--gold)' }}
        >
          {label}
        </span>
      </motion.span>
    </span>
  )
}

/* ── AI memory system ─────────────────────────────────────────────────────
   Every extracted value becomes a chip in slow elliptical orbit around the
   core — knowledge held in mind while the engine reasons. Chips carry a
   gentle depth cue (nearer at the bottom of the orbit, further at the top),
   and when the documents are ready they stream one by one into the ERP
   workspace. */
const ORBIT_SECONDS = 24

// Closed elliptical path as framer keyframe arrays; each chip starts at its
// own angle so the six stay evenly spaced through the whole revolution.
function orbitKeyframes(index, rx, ry, samples = 36) {
  const phase = (index / MEMORY_TOKENS.length) * Math.PI * 2
  const x = []
  const y = []
  const scale = []
  const opacity = []
  for (let j = 0; j <= samples; j++) {
    const a = phase + (j / samples) * Math.PI * 2
    const s = Math.sin(a)
    x.push(Math.cos(a) * rx)
    y.push(s * ry)
    scale.push(0.96 + 0.08 * s)
    opacity.push(0.78 + 0.22 * ((s + 1) / 2))
  }
  return { x, y, scale, opacity }
}

function MemoryChip({ token, index, rx, ry, target }) {
  const path = useMemo(() => orbitKeyframes(index, rx, ry), [index, rx, ry])

  return (
    // Outer: fixed anchor at the core's centre + entrance fade. Middle:
    // either the perpetual orbit or, once a target exists, the flight into
    // the workspace (framer departs from the chip's current orbit position).
    <motion.div
      className="absolute left-1/2 top-1/2"
      initial={{ opacity: 0, filter: 'blur(6px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.7, delay: 0.15 + index * 0.12, ease: EASE }}
    >
      <motion.div
        animate={
          target
            ? { x: target.x, y: target.y, scale: 0.5, opacity: 0 }
            : path
        }
        transition={
          target
            ? { duration: 0.75, delay: index * 0.06, ease: EASE }
            : { duration: ORBIT_SECONDS, ease: 'linear', repeat: Infinity }
        }
      >
        <span
          className="block px-3 py-1.5 rounded-full text-[11.5px] font-medium whitespace-nowrap"
          style={{
            transform: 'translate(-50%, -50%)',
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(16px) saturate(150%)',
            WebkitBackdropFilter: 'blur(16px) saturate(150%)',
            border: '1px solid rgba(var(--gold-rgb), 0.35)',
            boxShadow: '0 0 16px rgba(var(--gold-rgb), 0.14)',
            color: 'var(--text-primary)',
          }}
        >
          {token}
        </span>
      </motion.div>
    </motion.div>
  )
}

// One reasoning node — pending (dim), active (glowing, pulsing ring), or
// done (filled gold with a small check). Only ever one active at a time.
function ReasoningNode({ label, state }) {
  const active = state === 'active'
  const done = state === 'done'

  return (
    <div className="flex items-center gap-3 h-6">
      <span
        className="relative flex-shrink-0 flex items-center justify-center w-[13px] h-[13px] rounded-full"
        aria-hidden="true"
        style={{
          background: done ? 'var(--gold)' : 'transparent',
          border: `1.5px solid ${done || active ? 'var(--gold)' : 'var(--border)'}`,
          boxShadow: active
            ? '0 0 14px rgba(var(--gold-rgb), 0.5)'
            : done
              ? '0 0 8px rgba(var(--gold-rgb), 0.25)'
              : 'none',
          transition:
            'background 400ms ease, border-color 400ms ease, box-shadow 400ms ease',
        }}
      >
        {done && (
          <svg
            width="7"
            height="7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--bg-primary)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
        )}
        {active && (
          <>
            <span
              className="w-[5px] h-[5px] rounded-full"
              style={{ background: 'var(--gold-bright)' }}
            />
            <span className="dex-node-pulse" />
          </>
        )}
      </span>
      <span
        className="text-[12.5px] whitespace-nowrap"
        style={{
          color: active
            ? 'var(--text-primary)'
            : done
              ? 'var(--text-secondary)'
              : 'var(--text-muted)',
          fontWeight: active ? 550 : 450,
          opacity: state === 'pending' ? 0.55 : 1,
          textShadow: active ? '0 0 18px rgba(var(--gold-rgb), 0.35)' : 'none',
          transition: 'color 400ms ease, opacity 400ms ease, text-shadow 400ms ease',
        }}
      >
        {label}
      </span>
    </div>
  )
}

// The reasoning engine — no spinner, no progress bar: a vertical chain of
// thought whose connecting lines fill as the active node advances.
function ReasoningEngine({ activeIndex }) {
  return (
    <motion.div
      className="flex flex-col"
      initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.6, ease: EASE }}
      aria-label="AI reasoning steps"
    >
      {REASONING_STEPS.map((step, i) => {
        const state = i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'pending'
        return (
          <div key={step.label} className="flex flex-col">
            <ReasoningNode label={step.label} state={state} />
            {i < REASONING_STEPS.length - 1 && (
              <span
                className="relative ml-[6px] w-px h-[13px]"
                style={{ background: 'var(--border-subtle)' }}
                aria-hidden="true"
              >
                <span
                  className="absolute inset-0 origin-top"
                  style={{
                    background:
                      'linear-gradient(180deg, var(--gold), var(--gold-bright))',
                    transform: `scaleY(${i < activeIndex ? 1 : 0})`,
                    transition: 'transform 450ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  }}
                />
              </span>
            )}
          </div>
        )
      })}
    </motion.div>
  )
}

export default function IntelligenceCore({
  typedCount = 0,
  phase = 'waiting',
  stage = 'conversation',
  reasonStep = -1,
  memPhase = 'idle',
  erpRef = null,
  orderDone = false,
  cascading = false,
  cascadeDone = false,
  celebrate = false,
}) {
  const recognized = RECOGNITIONS.filter(r => typedCount >= r.at)
  const reasoning = stage === 'reasoning'
  const status = celebrate
    ? 'Ready for your next instruction'
    : cascadeDone
      ? 'All records created'
      : cascading
      ? 'Creating linked documents…'
      : orderDone
        ? 'Sales Order created'
        : memPhase === 'absorbed'
          ? 'Filling your Sales Order…'
          : reasoning
            ? 'Reasoning through your request…'
            : stage === 'complete'
              ? 'Documents ready'
              : STATUS_BY_PHASE[phase] || STATUS_BY_PHASE.waiting

  // Memory orbit geometry — tighter ellipse on narrow screens so chips stay
  // inside the viewport. Read once; a demo page doesn't chase live resizes.
  const [wide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  )
  const rx = wide ? 140 : 106
  const ry = wide ? 70 : 62

  // Flight targets: measured when the chips depart, from the core's centre
  // into the ERP workspace's cards area (falls back to a simple fade when
  // the panel isn't measurable).
  const orbitRef = useRef(null)
  const [targets, setTargets] = useState(null)

  useEffect(() => {
    if (memPhase !== 'flying') {
      setTargets(null)
      return
    }
    const orbitEl = orbitRef.current
    const erpEl = erpRef?.current
    if (!orbitEl) return
    const o = orbitEl.getBoundingClientRect()
    const cx = o.left + o.width / 2
    const cy = o.top + o.height / 2
    if (!erpEl) {
      setTargets(MEMORY_TOKENS.map(() => ({ x: 0, y: 0 })))
      return
    }
    const e = erpEl.getBoundingClientRect()
    setTargets(
      MEMORY_TOKENS.map((_, i) => ({
        x: e.left + 64 + (i % 2) * 26 - cx,
        y: e.top + 96 + i * 42 - cy,
      }))
    )
  }, [memPhase, erpRef])

  return (
    <div
      className="relative h-full min-h-[380px] flex flex-col items-center justify-center gap-6 px-4 py-8"
      aria-label="AI intelligence layer"
    >
      {/* Energy links toward the side panels — desktop only; they reach
          across the column gaps so the three panels read as one system */}
      <span
        className="dex-link dex-link-left hidden lg:block"
        aria-hidden="true"
        style={{ top: '50%', left: '-1.5rem', right: 'calc(50% + 78px)' }}
      />
      <span
        className="dex-link dex-link-right hidden lg:block"
        aria-hidden="true"
        style={{ top: '50%', right: '-1.5rem', left: 'calc(50% + 78px)' }}
      />

      <p
        className="text-[11px] font-semibold tracking-[0.22em] uppercase"
        style={{ color: 'var(--text-muted)' }}
      >
        AI Intelligence Layer
      </p>

      {/* The core — breathes while idle, quickens while reasoning */}
      <div className="relative" aria-hidden="true">
        <div className="dex-orb-halo" />
        <div className={`dex-orb${reasoning ? ' dex-orb-thinking' : ''}`} />
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="dex-orb-particle"
            style={{ '--r': p.r, '--d': p.d, '--delay': p.delay }}
          />
        ))}
        {/* One calm halo pulse when the whole story completes */}
        {celebrate && (
          <motion.span
            className="absolute -inset-2 rounded-full pointer-events-none"
            style={{
              border: '1.5px solid var(--gold-bright)',
              boxShadow: '0 0 40px rgba(var(--gold-bright-rgb), 0.4)',
            }}
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 1.5 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        )}

        {/* One soft ring pulse each time a new entity is understood */}
        {recognized.length > 0 && stage === 'conversation' && (
          <motion.span
            key={recognized.length}
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              border: '1.5px solid var(--gold-bright)',
              boxShadow: '0 0 30px rgba(var(--gold-bright-rgb), 0.35)',
            }}
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 1.28 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        )}

        {/* AI memory — extracted values in slow orbit around the core;
            they stream into the ERP workspace once documents are ready */}
        {(memPhase === 'orbit' || memPhase === 'flying') && (
          <div
            ref={orbitRef}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 30 }}
          >
            {MEMORY_TOKENS.map((token, i) => (
              <MemoryChip
                key={token}
                token={token}
                index={i}
                rx={rx}
                ry={ry}
                target={targets ? targets[i] : null}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-1.5 text-center">
        <motion.p
          key={status}
          className="text-[14.5px] font-medium"
          style={{ color: 'var(--text-secondary)' }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {status}
        </motion.p>
        <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
          Understands Hindi &amp; English
        </p>
      </div>

      {/* Stage area — fixed height so the core never shifts. Hosts the live
          recognitions during typing, then the reasoning engine. */}
      <div className="relative h-[264px] w-full flex flex-col items-center">
        <AnimatePresence mode="wait">
          {stage === 'conversation' ? (
            <motion.div
              key="recognitions"
              className="flex flex-col items-center gap-2.5"
              aria-live="polite"
              aria-label="Recognized details"
              exit={{
                opacity: 0,
                y: -10,
                filter: 'blur(6px)',
                transition: { duration: 0.35, ease: EASE },
              }}
            >
              {recognized.map((r, i) => (
                <RecognitionChip key={r.label} token={r.token} label={r.label} index={i} />
              ))}
            </motion.div>
          ) : (
            <motion.div key="reasoning" exit={{ opacity: 0 }}>
              <ReasoningEngine activeIndex={reasonStep} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
