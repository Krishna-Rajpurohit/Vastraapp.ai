import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import SamStage, { Waveform } from '../components/calling/SamStage'
import SamChatPanel from '../components/calling/SamChatPanel'
import { FEATURES, SAM_AUDIO_SRC, SAM_INTRO } from '../components/calling/callingData'

// Cumulative end-fraction of each transcript sentence, weighted by length —
// sentence i is "current" while audio progress is below SENTENCE_ENDS[i].
const totalChars = SAM_INTRO.reduce((n, s) => n + s.length, 0)
const SENTENCE_ENDS = SAM_INTRO.reduce((acc, s) => {
  acc.push((acc[acc.length - 1] || 0) + s.length / totalChars)
  return acc
}, [])

// Fallback pacing if the audio can't play (file missing, autoplay blocked
// mid-session, etc.) — the transcript still walks through at speech speed.
const FALLBACK_SENTENCE_MS = 6200

const EASE = [0.16, 1, 0.3, 1]

// Matches the "book a demo" phone CTA already used across the site.
const BOOK_DEMO_HREF = 'tel:+911234567890'

const VIEWPORT = { once: true, margin: '-100px' }

/* Scroll-entrance choreography — the Image Search / Data Entry pattern:
   left column staggers heading → description → checklist → CTAs; the right
   column's stage settles, then Sam fades in inside it. */
const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: EASE },
  },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.11 } },
}

const listStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const rowPop = {
  hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.55, ease: EASE },
  },
}

const stageVariants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.8, delay: 0.1, ease: EASE },
  },
}

// Sam appears after the stage settles — gentle scale, spotlight already on.
const samVariants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.9, delay: 0.45, ease: EASE },
  },
}

const panelVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.9, ease: EASE } },
}

function CheckIcon({ size = 11, color = 'var(--gold)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

function LabelRule({ children }) {
  return (
    <div className="w-full flex items-center gap-4">
      <h3 className="text-[13px] font-semibold tracking-[0.18em] uppercase" style={{ color: 'var(--gold)' }}>
        {children}
      </h3>
      <div
        className="flex-1 h-px"
        aria-hidden="true"
        style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
      />
    </div>
  )
}

export default function CallingAgentSection() {
  /* ── "Listen to Sam" narration ──────────────────────────────────────────
     Plays the real recording, highlights the transcript sentence by
     sentence in the voice panel, and animates Sam's mouth. Leaving the
     section (or clicking again) stops and fully resets everything. */
  const sectionRef = useRef(null)
  const audioRef = useRef(null)
  const fallbackTimer = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [sentenceIdx, setSentenceIdx] = useState(-1)

  const stopNarration = useCallback(() => {
    const a = audioRef.current
    if (a) {
      a.pause()
      a.currentTime = 0
    }
    clearInterval(fallbackTimer.current)
    setPlaying(false)
    setSentenceIdx(-1)
  }, [])

  const startNarration = () => {
    if (playing) {
      stopNarration()
      return
    }
    let a = audioRef.current
    if (!a) {
      a = new Audio(SAM_AUDIO_SRC)
      a.preload = 'auto'
      a.addEventListener('timeupdate', () => {
        if (!a.duration) return
        const progress = a.currentTime / a.duration
        setSentenceIdx(Math.max(0, SENTENCE_ENDS.findIndex(end => progress < end)))
      })
      a.addEventListener('ended', stopNarration)
      audioRef.current = a
    }
    a.currentTime = 0
    setSentenceIdx(0)
    setPlaying(true)
    a.play().catch(() => {
      // No audio — walk the transcript on a clock so the demo still works.
      let i = 0
      clearInterval(fallbackTimer.current)
      fallbackTimer.current = setInterval(() => {
        i += 1
        if (i >= SAM_INTRO.length) stopNarration()
        else setSentenceIdx(i)
      }, FALLBACK_SENTENCE_MS)
    })
  }

  // The audio must never keep playing once the visitor scrolls away.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) stopNarration()
      },
      { threshold: 0 }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      stopNarration()
    }
  }, [stopNarration])

  return (
    <section
      id="ai-calling-agent"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Ambient backdrop — same language as the rest of the page */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 pt-20 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-[46fr_54fr] gap-14 xl:gap-16 items-start">
          {/* LEFT COLUMN (~46%) — title, story, checklist, CTAs */}
          <motion.div
            className="flex flex-col items-start"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
          >
            {/* The shared AI-employee product title system */}
            <AIEmployeeTitle as="h2" line1="AI Calling" gold="Agent" className="mb-6" />

            <motion.div
              variants={fadeUp}
              className="text-[15px] sm:text-[16px] leading-[1.75] max-w-[560px] flex flex-col gap-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Meet Sam — your team's newest voice.
              </p>
              <p>
                Your team doesn't have to spend hours making repetitive
                business calls. Sam handles them{' '}
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  professionally, in a warm human voice
                </span>
                , while keeping every conversation organized — feedback noted,
                follow-ups scheduled, summaries ready.
              </p>
            </motion.div>

            {/* What Sam Handles */}
            <motion.div variants={fadeUp} className="w-full mt-10 mb-5">
              <LabelRule>What Sam Handles</LabelRule>
            </motion.div>

            <motion.ul variants={listStagger} className="w-full flex flex-col gap-2.5 list-none p-0 m-0">
              {FEATURES.map(feature => (
                <motion.li
                  key={feature}
                  variants={rowPop}
                  className="de-card ca-feature group flex items-center gap-3 rounded-xl px-4 py-3"
                >
                  <span
                    className="ca-feature-icon flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full"
                    aria-hidden="true"
                    style={{ background: 'rgba(42, 91, 150, 0.12)' }}
                  >
                    <CheckIcon size={10} />
                  </span>
                  <span
                    className="text-[13.5px] font-medium transition-transform duration-300 group-hover:translate-x-[3px]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {feature}
                  </span>
                </motion.li>
              ))}
            </motion.ul>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="w-full mt-8 flex flex-col sm:flex-row gap-3">
              <a href={BOOK_DEMO_HREF} className="btn-primary justify-center">
                Book Live Demo
                <svg className="btn-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </a>
              <button
                type="button"
                onClick={startNarration}
                aria-pressed={playing}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-[14px] font-semibold transition-all duration-300 hover:-translate-y-[2px] active:scale-[0.98]"
                style={{
                  color: 'var(--text-primary)',
                  border: `1px solid ${playing ? 'rgba(42, 91, 150,0.45)' : 'var(--border)'}`,
                  background: 'var(--bg-glass)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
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
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN (~54%) — Sam's living stage + the talk panel */}
          <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT}>
            <motion.div
              variants={stageVariants}
              className="relative rounded-3xl overflow-hidden px-4 sm:px-6 py-5 sm:py-6"
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {/* Subtle ambient lighting around the stage */}
              <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div
                  className="absolute inset-0 bg-glow-breathe"
                  style={{ background: 'radial-gradient(ellipse at 50% 35%, var(--studio-light) 0%, transparent 62%)' }}
                />
                <div className="glass-reflection-sweep" />
                <div className="hero-vignette" />
              </div>

              <div className="relative w-full max-w-[640px] mx-auto flex flex-col gap-4">
                <motion.div variants={samVariants}>
                  <SamStage talking={playing} />
                </motion.div>

                <motion.div variants={panelVariants}>
                  <SamChatPanel playing={playing} sentenceIdx={sentenceIdx} />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
