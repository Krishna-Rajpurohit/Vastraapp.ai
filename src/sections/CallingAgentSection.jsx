import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import SamStage from '../components/calling/SamStage'
import SamChatPanel from '../components/calling/SamChatPanel'
import { FEATURES, SAM_AUDIO_SRC, SAM_INTRO } from '../components/calling/callingData'
import { BOOK_DEMO_HREF } from '../content/contact'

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

// What Sam Handles dropdown — height-auto reveal with a staggered per-row
// entrance (same progressive-disclosure pattern used elsewhere on the site).
const handlesListVariants = {
  collapsed: { height: 0, opacity: 0, transition: { duration: 0.35, ease: EASE } },
  open: {
    height: 'auto',
    opacity: 1,
    transition: { duration: 0.45, ease: EASE, staggerChildren: 0.06, delayChildren: 0.06 },
  },
}

const handlesItemVariants = {
  collapsed: { opacity: 0, y: -6 },
  open: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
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
  const [handlesOpen, setHandlesOpen] = useState(true)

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

            {/* What Sam Handles — collapsed dropdown so the whole section
                fits one glance; the six capabilities reveal on demand. */}
            <motion.div variants={fadeUp} className="w-full mt-7">
              <button
                type="button"
                onClick={() => setHandlesOpen(o => !o)}
                aria-expanded={handlesOpen}
                aria-controls="what-sam-handles"
                className="w-full flex items-center gap-4"
              >
                <span
                  className="text-[13px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: 'var(--gold)' }}
                >
                  What Sam Handles
                </span>
                <span
                  className="flex-1 h-px"
                  aria-hidden="true"
                  style={{ background: 'linear-gradient(90deg, var(--border), transparent)' }}
                />
                <motion.svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--gold)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  animate={{ rotate: handlesOpen ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <path d="M6 9l6 6 6-6" />
                </motion.svg>
              </button>

              <AnimatePresence initial={false}>
                {handlesOpen && (
                  <motion.ul
                    id="what-sam-handles"
                    key="what-sam-handles"
                    variants={handlesListVariants}
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    style={{ overflow: 'hidden' }}
                    className="w-full flex flex-col gap-2.5 list-none p-0 m-0 pt-4"
                  >
                    {FEATURES.map(feature => (
                      <motion.li
                        key={feature}
                        variants={handlesItemVariants}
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
                )}
              </AnimatePresence>
            </motion.div>

            {/* Book Live Demo — the left column's primary action, directly
                under the capabilities dropdown. */}
            <motion.div variants={fadeUp} className="w-full mt-6">
              <a href={BOOK_DEMO_HREF} className="btn-primary justify-center">
                Book Live Demo
                <svg className="btn-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </a>
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN (~54%) — Sam's living stage + the talk panel */}
          <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT}>
            <motion.div
              variants={stageVariants}
              className="relative rounded-3xl overflow-hidden px-4 sm:px-6 py-4 sm:py-5"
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

              <div className="relative w-full max-w-[640px] mx-auto flex flex-col gap-3">
                <motion.div variants={samVariants}>
                  <SamStage talking={playing} />
                </motion.div>

                <motion.div variants={panelVariants}>
                  <SamChatPanel playing={playing} onListen={startNarration} />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
