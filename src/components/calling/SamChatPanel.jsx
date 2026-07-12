import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { Waveform } from './SamStage'
import { SAM_INTRO, TEXT_PROMPTS, GENERIC_REPLY } from './callingData'

const EASE = [0.16, 1, 0.3, 1]

const THINK_MS = 1100

// Both modes share this height so switching tabs never jumps the layout.
const MODE_MIN_H = 'min-h-[190px]'

function ThinkingDots() {
  return (
    <span className="inline-flex gap-[3px] items-center" aria-label="Thinking">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-[4px] h-[4px] rounded-full"
          style={{ background: 'var(--gold)', animation: `dotPulse 1.2s ease-in-out ${i * 0.18}s infinite` }}
        />
      ))}
    </span>
  )
}

function Bubble({ from, children }) {
  const sam = from === 'sam'
  return (
    <motion.div
      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${sam ? 'self-start rounded-bl-md' : 'self-end rounded-br-md'}`}
      style={
        sam
          ? { background: 'rgba(42, 91, 150,0.08)', border: '1px solid var(--border)' }
          : { background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)' }
      }
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <p className="text-[12.5px] leading-[1.6] m-0" style={{ color: 'var(--text-primary)' }}>
        {children}
      </p>
    </motion.div>
  )
}

function MicIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10v1a7 7 0 0014 0v-1M12 18v4" />
    </svg>
  )
}

/* ── Voice mode ───────────────────────────────────────────────────────────
   A playback view, not a fake recorder: "Listen to Sam" (in the section's
   left column) plays the real recording; here the mic pulses as a speaking
   indicator and the transcript unfolds sentence by sentence, the spoken
   one highlighted. The mic never listens and takes no clicks. */
function VoiceMode({ playing, sentenceIdx }) {
  const listRef = useRef(null)

  // Keep the sentence being spoken in view as the transcript grows.
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [sentenceIdx])

  return (
    <div className={`flex flex-col items-center gap-3 ${MODE_MIN_H}`}>
      {/* Speaking indicator — visual only */}
      <div
        role="img"
        aria-label={playing ? 'Sam is speaking' : "Sam's voice"}
        className={`ca-mic relative flex items-center justify-center w-16 h-16 rounded-full ${playing ? 'ca-mic-live' : ''}`}
        style={{
          background: 'rgba(42, 91, 150,0.09)',
          border: '1px solid var(--border)',
          color: 'var(--gold)',
          opacity: playing ? 1 : 0.8,
          transition: 'opacity 300ms ease',
        }}
      >
        <MicIcon size={20} />
        <span className="ca-mic-ring" aria-hidden="true" />
        {playing && <span className="ca-mic-ring" style={{ animationDelay: '0.7s' }} aria-hidden="true" />}
      </div>

      <p className="text-[11px] m-0" style={{ color: 'var(--text-muted)' }} aria-live="polite">
        {playing ? 'Sam is speaking' : 'Press “Listen to Sam” and he’ll introduce himself'}
      </p>

      {playing && <Waveform bars={13} height={16} />}

      {/* Live transcript */}
      <AnimatePresence>
        {playing && (
          <motion.div
            ref={listRef}
            className="w-full max-h-[150px] overflow-y-auto flex flex-col gap-1.5 pr-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {SAM_INTRO.slice(0, sentenceIdx + 1).map((sentence, i) => {
              const current = i === sentenceIdx
              return (
                <motion.p
                  key={sentence}
                  className="text-[12.5px] leading-[1.6] m-0 pl-2.5"
                  style={{
                    color: current ? 'var(--text-primary)' : 'var(--text-muted)',
                    borderLeft: `2px solid ${current ? 'var(--gold)' : 'transparent'}`,
                    transition: 'color 400ms ease, border-color 400ms ease',
                  }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  {sentence}
                </motion.p>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Text mode ────────────────────────────────────────────────────────────*/
function TextMode() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const listRef = useRef(null)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // New messages animate upward — keep the newest in view.
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, thinking])

  const send = text => {
    const clean = text.trim()
    if (!clean || thinking) return
    const match = TEXT_PROMPTS.find(p => p.prompt.toLowerCase() === clean.toLowerCase())
    setMessages(m => [...m.slice(-6), { from: 'user', text: clean }])
    setInput('')
    setThinking(true)
    timers.current.push(
      setTimeout(() => {
        setThinking(false)
        setMessages(m => [...m.slice(-6), { from: 'sam', text: match ? match.reply : GENERIC_REPLY }])
      }, THINK_MS + 300)
    )
  }

  return (
    <div className={`flex flex-col gap-3 ${MODE_MIN_H}`}>
      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5">
        {TEXT_PROMPTS.map(p => (
          <button
            key={p.prompt}
            type="button"
            onClick={() => send(p.prompt)}
            className="px-2.5 py-[5px] rounded-full text-[10.5px] font-medium transition-colors duration-200"
            style={{ color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)', background: 'transparent' }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(42, 91, 150,0.38)'
              e.currentTarget.style.color = 'var(--gold)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)'
              e.currentTarget.style.color = 'var(--text-secondary)'
            }}
          >
            {p.prompt}
          </button>
        ))}
      </div>

      {/* Conversation */}
      <div ref={listRef} className="flex-1 min-h-[80px] max-h-[150px] overflow-y-auto flex flex-col gap-2 pr-1" aria-live="polite">
        {messages.length === 0 && !thinking && (
          <p className="text-[11.5px] m-auto text-center" style={{ color: 'var(--text-muted)' }}>
            Pick a prompt above, or ask Sam anything.
          </p>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <Bubble key={`${i}-${m.text}`} from={m.from}>
              {m.text}
            </Bubble>
          ))}
          {thinking && (
            <motion.div key="typing" className="self-start px-3 py-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ThinkingDots />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input */}
      <form
        className="flex items-center gap-2"
        onSubmit={e => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask Sam to call your customers…"
          aria-label="Ask Sam to call your customers"
          className="flex-1 rounded-xl px-3.5 py-2.5 text-[12.5px] outline-none transition-colors duration-200"
          style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
          onFocus={e => (e.target.style.borderColor = 'rgba(42, 91, 150,0.38)')}
          onBlur={e => (e.target.style.borderColor = 'var(--border-subtle)')}
        />
        <button
          type="submit"
          aria-label="Send"
          className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95"
          style={{ background: 'var(--gold)', color: '#141210' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </button>
      </form>
    </div>
  )
}

/* ── The panel ────────────────────────────────────────────────────────────*/
export default function SamChatPanel({ playing = false, sentenceIdx = -1 }) {
  const reduced = usePrefersReducedMotion()
  const [mode, setMode] = useState('voice')

  // "Listen to Sam" always narrates in voice mode.
  useEffect(() => {
    if (playing) setMode('voice')
  }, [playing])

  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px) saturate(150%)',
        WebkitBackdropFilter: 'blur(16px) saturate(150%)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Header + mode switch */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-[11px] font-semibold tracking-[0.16em] uppercase m-0" style={{ color: 'var(--gold)' }}>
          Talk to Sam
        </p>
        <div
          className="flex p-[3px] rounded-full"
          style={{ border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)' }}
          role="tablist"
          aria-label="Interaction mode"
        >
          {['voice', 'text'].map(m => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className="relative px-3.5 py-1 rounded-full text-[11px] font-semibold capitalize"
              style={{ color: mode === m ? '#141210' : 'var(--text-muted)' }}
            >
              {mode === m && (
                <motion.span
                  layoutId="ca-mode-thumb"
                  className="absolute inset-0 rounded-full"
                  style={{ background: 'var(--gold)' }}
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{m}</span>
            </button>
          ))}
        </div>
      </div>

      {mode === 'voice' ? <VoiceMode playing={playing} sentenceIdx={sentenceIdx} /> : <TextMode />}
    </div>
  )
}
