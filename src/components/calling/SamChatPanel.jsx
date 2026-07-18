import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { Waveform } from './SamStage'
import { TEXT_PROMPTS, GENERIC_REPLY } from './callingData'

const EASE = [0.16, 1, 0.3, 1]

const THINK_MS = 1100

// Both modes share this height so switching tabs never jumps the layout.
const MODE_MIN_H = 'min-h-[96px]'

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
   A compact playback preview: "Listen to Sam" plays the real recording and
   the mic pulses as a speaking indicator. Visual only — the mic never
   listens and takes no clicks. */
function VoiceMode({ playing }) {
  return (
    <div className={`flex items-center justify-center gap-2.5 ${MODE_MIN_H}`}>
      {/* Speaking indicator — deliberately small: this is a preview of Sam,
          not a live "tap to talk" control. */}
      <div
        role="img"
        aria-label={playing ? 'Sam is speaking' : "Sam's voice"}
        className={`ca-mic relative flex items-center justify-center w-9 h-9 rounded-full ${playing ? 'ca-mic-live' : ''}`}
        style={{
          background: 'rgba(42, 91, 150,0.09)',
          border: '1px solid var(--border)',
          color: 'var(--gold)',
          opacity: playing ? 1 : 0.7,
          transition: 'opacity 300ms ease',
        }}
      >
        <MicIcon size={15} />
        {playing && <span className="ca-mic-ring" aria-hidden="true" />}
      </div>

      {playing ? (
        <Waveform bars={11} height={14} />
      ) : (
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }} aria-live="polite">
          Voice preview
        </span>
      )}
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
export default function SamChatPanel({ playing = false, onListen }) {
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

      {mode === 'voice' ? <VoiceMode playing={playing} /> : <TextMode />}

      {/* Listen to Sam — the single action inside the preview panel. */}
      <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <button
          type="button"
          onClick={onListen}
          aria-pressed={playing}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-[14px] font-semibold transition-all duration-300 hover:-translate-y-[1px] active:scale-[0.98]"
          style={{
            color: 'var(--text-primary)',
            border: `1px solid ${playing ? 'rgba(42, 91, 150,0.45)' : 'var(--border)'}`,
            background: 'var(--bg-primary)',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(42, 91, 150,0.45)')}
          onMouseLeave={e => {
            if (!playing) e.currentTarget.style.borderColor = 'var(--border)'
          }}
        >
          {playing ? (
            <>
              <Waveform bars={5} height={13} />
              Sam is speaking…
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 18v-6a9 9 0 0118 0v6" />
                <path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
              </svg>
              Listen to Sam
            </>
          )}
        </button>
      </div>
    </div>
  )
}
