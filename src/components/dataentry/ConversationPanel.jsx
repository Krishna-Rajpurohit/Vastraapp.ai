import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { useMagnetic } from '../../utilities/useMagnetic'
import { PROMPT_TEXT } from './experienceScript'

const EASE = [0.16, 1, 0.3, 1]

// LEFT panel — AI Conversation. The instruction types itself into the
// prompt bar with human cadence the moment the workspace has settled:
// variable speed, natural rests at punctuation and line breaks, an
// occasional hesitation, then a one-second settle once finished. (No key
// sounds: browsers block audio before the visitor's first gesture, and the
// page auto-plays on load.) Progress is reported upward so the Intelligence
// Layer can understand the instruction while it is still being typed.

// Entrance choreography budget (DataEntryExperience): the left panel lands
// at ~1.25s; typing begins shortly after so the scene never jumps.
const TYPING_START_MS = 800
const SETTLE_MS = 1000

// Delay before revealing the next character — human texture (bursts, rests
// at punctuation and line breaks, occasional hesitation) at keynote speed.
function humanDelay(prevChar) {
  let d = 12 + Math.random() * 18
  if (prevChar === ' ') d += Math.random() * 14
  else if (prevChar === ',') d += 40 + Math.random() * 30
  else if (prevChar === '.') d += 70 + Math.random() * 50
  else if (prevChar === ':') d += 40 + Math.random() * 24
  else if (prevChar === '\n') d += 90 + Math.random() * 60
  else if (prevChar === '&') d += 30
  if (Math.random() < 0.015) d += 60 + Math.random() * 90
  return d
}

function SparkleAvatar() {
  return (
    <span
      className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full"
      aria-hidden="true"
      style={{
        background: 'rgba(var(--gold-rgb), 0.12)',
        border: '1px solid var(--border)',
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--gold)" aria-hidden="true">
        <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
      </svg>
    </span>
  )
}

export default function ConversationPanel({ onProgress, onPhase }) {
  const reduced = usePrefersReducedMotion()
  const sendMagnet = useMagnetic(3)
  // 'waiting' → 'typing' → 'settling' (the 1s pause) → 'ready'
  const [phase, setPhase] = useState('waiting')
  const [typed, setTyped] = useState(0)

  // Report typing progress and phase to the experience orchestrator.
  useEffect(() => {
    onProgress?.(typed)
  }, [typed, onProgress])

  useEffect(() => {
    onPhase?.(phase)
  }, [phase, onPhase])

  // Reduced motion: present the completed instruction, no typewriter.
  useEffect(() => {
    if (reduced) {
      setTyped(PROMPT_TEXT.length)
      setPhase('ready')
      return undefined
    }
    const t = setTimeout(() => setPhase('typing'), TYPING_START_MS)
    return () => clearTimeout(t)
  }, [reduced])

  // Typewriter — one timeout per character so every keystroke gets its own
  // human delay; finishing hands off to the settle pause.
  useEffect(() => {
    if (phase !== 'typing') return undefined
    if (typed >= PROMPT_TEXT.length) {
      setPhase('settling')
      return undefined
    }
    const t = setTimeout(
      () => setTyped(c => c + 1),
      humanDelay(PROMPT_TEXT[typed - 1])
    )
    return () => clearTimeout(t)
  }, [phase, typed])

  useEffect(() => {
    if (phase !== 'settling') return undefined
    const t = setTimeout(() => setPhase('ready'), SETTLE_MS)
    return () => clearTimeout(t)
  }, [phase])

  return (
    <div
      className="dex-panel h-full flex flex-col overflow-hidden"
      aria-label="AI conversation panel"
    >
      {/* Occasional glass reflection drifting across the panel */}
      <div className="glass-reflection-sweep" aria-hidden="true" />

      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <span
          className="text-[11px] font-semibold tracking-[0.2em] uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          AI Conversation
        </span>
        <span
          className="w-1.5 h-1.5 rounded-full active-dot"
          aria-hidden="true"
          style={{ background: 'var(--gold)' }}
        />
      </div>

      {/* Messages */}
      <div className="flex-1 px-5 py-6 flex flex-col gap-5 overflow-y-auto">
        <div className="flex items-start gap-3">
          <SparkleAvatar />
          <div
            className="rounded-2xl rounded-tl-md px-4 py-3.5 text-[13.5px] leading-relaxed"
            style={{
              background: 'rgba(var(--gold-rgb), 0.07)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            Namaste! I'm your{' '}
            <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
              AI Data Entry Operator
            </span>
            . Tell me what to create — a Sales Order, Job Slip, Invoice or
            Customer Record — and I'll fill every field for you.
          </div>
        </div>

      </div>

      {/* Prompt bar — grows with the instruction; icons hug the bottom */}
      <div className="px-4 pb-4">
        <div
          className="flex items-end gap-2.5 rounded-2xl pl-4 pr-2 py-2"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
          }}
        >
          <svg
            className="flex-shrink-0 mb-[9px]"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10v1a7 7 0 0014 0v-1M12 18v4" />
          </svg>

          <div
            className="flex-1 min-w-0 py-1.5 text-[13.5px] leading-relaxed whitespace-pre-line"
            style={{ color: 'var(--text-primary)' }}
            aria-label="Instruction input (demo)"
          >
            {typed > 0 ? (
              <>
                {PROMPT_TEXT.slice(0, typed)}
                <span
                  className={`dex-caret${phase === 'typing' ? ' dex-caret-steady' : ''}`}
                />
              </>
            ) : (
              <>
                <span className="dex-caret" style={{ marginLeft: 0, marginRight: 4 }} />
                <span style={{ color: 'var(--text-muted)' }}>
                  Type or speak your instruction…
                </span>
              </>
            )}
          </div>

          {/* Send — magnetic under the pointer; arms with a warmer glow and
              a single soft ripple once the instruction settles */}
          <motion.span
            className="relative flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full"
            aria-hidden="true"
            onMouseMove={sendMagnet.onMouseMove}
            onMouseLeave={sendMagnet.onMouseLeave}
            animate={{ scale: phase === 'ready' ? 1.06 : 1 }}
            transition={{ duration: 0.6, ease: EASE }}
            style={{
              ...sendMagnet.style,
              background: 'var(--gold)',
              boxShadow:
                phase === 'ready'
                  ? '0 0 24px rgba(var(--gold-rgb), 0.65)'
                  : '0 0 16px rgba(var(--gold-rgb), 0.35)',
              transition: 'box-shadow 600ms ease',
            }}
          >
            <AnimatePresence>
              {phase === 'ready' && (
                <motion.span
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{ border: '1.5px solid var(--gold-bright)' }}
                  initial={{ opacity: 0.7, scale: 1 }}
                  animate={{ opacity: 0, scale: 1.9 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                />
              )}
            </AnimatePresence>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--bg-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </motion.span>
        </div>
      </div>
    </div>
  )
}
