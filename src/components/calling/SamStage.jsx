import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import SamCharacter from './SamCharacter'
import { IDLE_BUBBLES, CALL_SCENARIOS } from './callingData'

const EASE = [0.16, 1, 0.3, 1]

/* ── Loop phases ──────────────────────────────────────────────────────────
   IDLE      Sam waves, blinks, floats; speech bubbles rotate
   RING      an outgoing call starts — phone pulses, rings expand
   TALK      Sam speaks; waveform + call timer run
   RESPONSE  the customer's reply appears
   LOGGED    outcome + follow-up tag recorded, green check, back to idle */
const IDLE = 0
const RING = 1
const TALK = 2
const RESPONSE = 3
const LOGGED = 4

const PHASE_MS = {
  [IDLE]: 6500,
  [RING]: 1800,
  [TALK]: 3800,
  [RESPONSE]: 2600,
  [LOGGED]: 2800,
}

const BUBBLE_MS = 4500

function PhoneIcon({ size = 14, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" />
    </svg>
  )
}

function CheckIcon({ size = 11, color = 'var(--gold)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

// Animated voice waveform — bars driven by the ca-eq keyframes.
export function Waveform({ bars = 9, height = 16, color = 'var(--gold)' }) {
  return (
    <span className="inline-flex items-center gap-[2.5px]" style={{ height }} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="ca-eq-bar"
          style={{ background: color, animationDelay: `${(i % 4) * 0.14}s` }}
        />
      ))}
    </span>
  )
}

/* Speech bubble — one slot above Sam; content swaps with a soft pop. */
function SpeechBubble({ emoji, text, tone = 'sam' }) {
  return (
    <motion.div
      key={`${emoji}-${text}`}
      className="absolute left-[52%] right-2 top-[3%] max-w-[240px] z-20"
      initial={{ opacity: 0, y: 10, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.95 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div
        className="ca-bubble rounded-2xl rounded-bl-md px-3.5 py-2.5 flex items-start gap-2"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(14px) saturate(150%)',
          WebkitBackdropFilter: 'blur(14px) saturate(150%)',
          border: `1px solid ${tone === 'sam' ? 'var(--border)' : 'var(--border-subtle)'}`,
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <span className="text-[14px] leading-none mt-[1px]" aria-hidden="true">{emoji}</span>
        <p className="text-[12.5px] leading-[1.5] font-medium m-0" style={{ color: 'var(--text-primary)' }}>
          {text}
        </p>
      </div>
    </motion.div>
  )
}

/* The floating call card at the foot of the stage — walks through the
   ring → talk → response → logged sequence for the current scenario. */
function CallCard({ phase, scenario, seconds }) {
  const timer = `0:${String(seconds).padStart(2, '0')}`
  return (
    <motion.div
      className="ca-bubble w-full rounded-2xl px-4 py-3"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px) saturate(150%)',
        WebkitBackdropFilter: 'blur(16px) saturate(150%)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.97 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {/* Header row — who + status + timer */}
      <div className="flex items-center gap-2.5">
        <span className="relative flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full" style={{ background: 'rgba(21, 153, 206,0.12)', color: 'var(--gold)' }}>
          <PhoneIcon size={13} />
          {phase === RING && (
            <>
              <span className="ca-ring-pulse" />
              <span className="ca-ring-pulse" style={{ animationDelay: '0.6s' }} />
            </>
          )}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold truncate m-0" style={{ color: 'var(--text-primary)' }}>
            {scenario.customer}
          </p>
          <p className="text-[10px] m-0" style={{ color: phase === LOGGED ? '#12B778' : 'var(--text-muted)' }}>
            {phase === RING ? 'Calling…' : phase === LOGGED ? 'Call completed' : 'On call'}
          </p>
        </div>
        {phase >= TALK && phase < LOGGED && (
          <span className="flex items-center gap-2 flex-shrink-0">
            <Waveform bars={7} height={14} />
            <span className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {timer}
            </span>
          </span>
        )}
        {phase === LOGGED && (
          <motion.span
            className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full"
            style={{ background: 'rgba(18, 183, 120,0.12)', border: '1px solid rgba(18, 183, 120,0.3)' }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <CheckIcon size={11} color="#12B778" />
          </motion.span>
        )}
      </div>

      {/* Body — customer reply, then the logged outcome */}
      <AnimatePresence mode="wait">
        {phase === RESPONSE && (
          <motion.p
            key="reply"
            className="text-[12px] leading-[1.55] mt-2.5 mb-0 pl-1 italic"
            style={{ color: 'var(--text-secondary)', borderLeft: '2px solid var(--border)', paddingLeft: 10 }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            “{scenario.customerLine}”
          </motion.p>
        )}
        {phase === LOGGED && (
          <motion.div
            key="logged"
            className="flex flex-wrap items-center gap-1.5 mt-2.5"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <span className="px-2 py-[3px] rounded-full text-[10px] font-semibold" style={{ color: 'var(--gold)', background: 'rgba(21, 153, 206,0.09)', border: '1px solid var(--border)' }}>
              {scenario.outcome}
            </span>
            <span className="px-2 py-[3px] rounded-full text-[10px] font-medium" style={{ color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>
              📅 {scenario.followUp}
            </span>
            <span className="px-2 py-[3px] rounded-full text-[10px] font-medium" style={{ color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>
              Conversation saved
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── The stage ────────────────────────────────────────────────────────────
   `talking` = the "Listen to Sam" narration is playing: the call loop
   holds in idle, the bubble announces the introduction, and Sam's mouth
   animates in SamCharacter. */
export default function SamStage({ talking = false }) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef(null)
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState(IDLE)
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [bubbleIdx, setBubbleIdx] = useState(0)
  const [seconds, setSeconds] = useState(0)

  // Pause the whole loop while off screen (performance requirement).
  useEffect(() => {
    const el = rootRef.current
    if (!el || reduced) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setRunning(entry.isIntersecting),
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  // Phase clock — LOGGED hands over to the next scenario's idle, forever.
  // While Sam narrates his introduction, the loop holds so nothing talks
  // over him.
  useEffect(() => {
    if (!running || reduced || talking) return undefined
    const t = setTimeout(() => {
      if (phase === LOGGED) {
        setScenarioIdx(i => (i + 1) % CALL_SCENARIOS.length)
        setPhase(IDLE)
      } else {
        setPhase(phase + 1)
      }
    }, PHASE_MS[phase])
    return () => clearTimeout(t)
  }, [phase, running, reduced, talking])

  // Narration interrupts any in-flight call.
  useEffect(() => {
    if (talking) setPhase(IDLE)
  }, [talking])

  // Idle speech bubbles rotate only between calls.
  useEffect(() => {
    if (phase !== IDLE || !running || reduced || talking) return undefined
    const t = setInterval(() => setBubbleIdx(i => (i + 1) % IDLE_BUBBLES.length), BUBBLE_MS)
    return () => clearInterval(t)
  }, [phase, running, reduced, talking])

  // Call timer.
  useEffect(() => {
    if (phase === RING) setSeconds(0)
    if (phase < TALK || phase >= LOGGED || !running) return undefined
    const t = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [phase, running])

  const p = reduced ? LOGGED : phase
  const scenario = CALL_SCENARIOS[scenarioIdx]
  const idleBubble = IDLE_BUBBLES[reduced ? 0 : bubbleIdx]

  // What the single bubble slot says right now.
  const bubble = talking
    ? { emoji: '🎙️', text: 'Let me introduce myself…' }
    : p === IDLE
      ? idleBubble
      : p === RING
        ? { emoji: '📞', text: `Calling ${scenario.customer}…` }
        : p === TALK
          ? { emoji: '🗣️', text: scenario.samLine }
          : p === RESPONSE
            ? { emoji: '📝', text: 'Noting their response…' }
            : { emoji: '✅', text: 'Logged — follow-up scheduled.' }

  return (
    <div
      ref={rootRef}
      className="relative w-full h-[400px] sm:h-[430px]"
      role="img"
      aria-label="Continuous demo: Sam, the AI calling agent, greets you, then places business calls — introducing collections, noting customer feedback, scheduling follow-ups and saving every conversation."
    >
      {/* Ambient communication environment */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {/* Spotlight on Sam */}
        <div
          className="absolute inset-0 bg-glow-breathe"
          style={{ background: 'radial-gradient(ellipse 55% 45% at 50% 52%, var(--studio-light) 0%, transparent 70%)' }}
        />

        {/* Thin animated connection lines + blurred nodes */}
        {!reduced && (
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 500" preserveAspectRatio="none" fill="none">
            <path className="ca-line" d="M 20 130 C 110 90 150 170 205 150" />
            <path className="ca-line" style={{ animationDelay: '-2s' }} d="M 380 210 C 310 190 290 260 235 250" />
            <path className="ca-line" style={{ animationDelay: '-4s' }} d="M 30 380 C 110 400 150 340 195 330" />
          </svg>
        )}
        {[
          { left: '7%', top: '24%', size: 9, delay: '0s' },
          { left: '90%', top: '38%', size: 7, delay: '1.4s' },
          { left: '12%', top: '72%', size: 8, delay: '2.6s' },
          { left: '84%', top: '14%', size: 6, delay: '3.4s' },
        ].map((n, i) => (
          <span
            key={i}
            className="ca-node"
            style={{ left: n.left, top: n.top, width: n.size, height: n.size, animationDelay: n.delay }}
          />
        ))}

        {/* Drifting communication particles */}
        {!reduced &&
          [14, 30, 68, 86, 48, 76].map((x, i) => (
            <span
              key={i}
              className="absolute w-[3px] h-[3px] rounded-full"
              style={{
                left: `${x}%`,
                top: `${16 + ((i * 19) % 64)}%`,
                background: 'var(--gold)',
                opacity: 0.5,
                animation: `particleFloat ${3 + i * 0.55}s ease-in-out ${i * 0.5}s infinite`,
              }}
            />
          ))}

        {/* Slowly rotating phone satellite */}
        {!reduced && (
          <motion.span
            className="absolute left-[13%] top-[42%] flex items-center justify-center w-9 h-9 rounded-xl"
            style={{
              background: 'var(--bg-glass)',
              border: '1px solid var(--border)',
              color: 'var(--gold)',
              boxShadow: 'var(--shadow-sm)',
            }}
            animate={{ y: [0, -10, 0], rotate: [-6, 6, -6] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <PhoneIcon size={15} />
          </motion.span>
        )}
      </div>

      {/* Sam — ~70% of the stage height, gently floating; settles almost
          still while he's speaking so only his mouth and head move */}
      <motion.div
        className="absolute inset-x-0 top-[8%] flex justify-center"
        animate={reduced ? undefined : { y: talking ? [0, -2, 0] : [0, -6, 0] }}
        transition={{ duration: talking ? 4 : 7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <SamCharacter reduced={reduced} talking={talking} className="h-[280px] sm:h-[300px] w-auto" />
      </motion.div>

      {/* A soft pulse travels from Sam toward the customer card while he
          speaks — the card's response feels synchronized, not scripted. */}
      {!reduced && p === TALK && !talking && (
        <motion.span
          key={`pulse-${scenarioIdx}`}
          className="absolute left-1/2 w-[6px] h-[6px] rounded-full -translate-x-1/2 pointer-events-none z-10"
          style={{ background: 'var(--gold-bright)', boxShadow: '0 0 8px 2px rgba(21, 153, 206,0.5)' }}
          animate={{ top: ['46%', '90%'], opacity: [0, 0.9, 0] }}
          transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* The single rotating speech bubble */}
      <AnimatePresence mode="wait">
        <SpeechBubble key={`${p}-${bubble.text}`} emoji={bubble.emoji} text={bubble.text} />
      </AnimatePresence>

      {/* Live call activity — appears only while a call is running */}
      <div className="absolute inset-x-3 sm:inset-x-8 bottom-3">
        <AnimatePresence>
          {p >= RING && !talking && (
            <CallCard key={`call-${scenarioIdx}`} phase={p} scenario={scenario} seconds={seconds} />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
