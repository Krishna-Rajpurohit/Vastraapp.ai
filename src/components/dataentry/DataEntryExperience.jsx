import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ConversationPanel from './ConversationPanel'
import IntelligenceCore from './IntelligenceCore'
import ERPWorkspace from './ERPWorkspace'
import { REASONING_STEPS } from './experienceScript'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

const EASE = [0.16, 1, 0.3, 1]

// Entrance choreography — begins immediately on load (animate, not
// whileInView): chrome settles, then conversation → intelligence core →
// ERP workspace rise in sequence, reading as one workspace powering on.
const chromeVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.15, ease: EASE } },
}

const leftVariants = {
  hidden: { opacity: 0, y: 26, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.85, delay: 0.4, ease: EASE },
  },
}

const coreVariants = {
  hidden: { opacity: 0, scale: 0.9, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.9, delay: 0.75, ease: EASE },
  },
}

const rightVariants = {
  hidden: { opacity: 0, y: 26, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.85, delay: 1.0, ease: EASE },
  },
}

// The AI Operator's actual workspace — a dedicated full-screen scene, not a
// website section. Renders in the site's design tokens, so the marketing
// navbar's theme toggle (light/dark) restyles the whole workspace; a slim
// sub-header names the demo beneath the fixed navbar.
export default function DataEntryExperience() {
  const reduced = usePrefersReducedMotion()

  // Conversation state lifted here so the Intelligence Layer can understand
  // the instruction while it is still being typed (live recognitions), and
  // so later beats (field filling) can react to the same clock.
  const [typedCount, setTypedCount] = useState(0)
  const [convPhase, setConvPhase] = useState('waiting')

  // Experience stages: 'conversation' → 'reasoning' → 'complete'. The
  // reasoning engine walks its nodes one at a time on per-step durations.
  const [stage, setStage] = useState('conversation')
  const [reasonStep, setReasonStep] = useState(-1)

  // Reduced motion: present the finished state, no staged reasoning.
  useEffect(() => {
    if (!reduced) return
    setStage('complete')
    setReasonStep(REASONING_STEPS.length)
  }, [reduced])

  // The instruction has settled and the send button is armed — a short
  // beat later, the request enters the reasoning engine.
  useEffect(() => {
    if (reduced || stage !== 'conversation' || convPhase !== 'ready') return undefined
    const t = setTimeout(() => {
      setStage('reasoning')
      setReasonStep(0)
    }, 450)
    return () => clearTimeout(t)
  }, [convPhase, stage, reduced])

  // Advance the single active node; after the last one, the thought is done.
  useEffect(() => {
    if (reduced || stage !== 'reasoning') return undefined
    if (reasonStep < 0 || reasonStep >= REASONING_STEPS.length) return undefined
    const t = setTimeout(() => {
      if (reasonStep + 1 >= REASONING_STEPS.length) {
        setReasonStep(REASONING_STEPS.length)
        setStage('complete')
      } else {
        setReasonStep(reasonStep + 1)
      }
    }, REASONING_STEPS[reasonStep].ms)
    return () => clearTimeout(t)
  }, [stage, reasonStep, reduced])

  // AI memory: chips orbit the core while the engine reasons; once the
  // documents are ready they pause a beat, then stream into the workspace.
  const erpRef = useRef(null)
  const [memPhase, setMemPhase] = useState('idle')

  useEffect(() => {
    if (reduced) return
    if (stage === 'reasoning' && memPhase === 'idle') setMemPhase('orbit')
  }, [stage, memPhase, reduced])

  useEffect(() => {
    if (reduced || stage !== 'complete' || memPhase !== 'orbit') return undefined
    const t = setTimeout(() => setMemPhase('flying'), 400)
    return () => clearTimeout(t)
  }, [stage, memPhase, reduced])

  useEffect(() => {
    if (memPhase !== 'flying') return undefined
    // Last chip departs at ~0.3s (5 × 0.06) and lands ~0.75s later.
    const t = setTimeout(() => setMemPhase('absorbed'), 1200)
    return () => clearTimeout(t)
  }, [memPhase])

  // Finale: the absorbed knowledge opens an empty Sales Order that the AI
  // cursor fills field by field; `orderDone` marks the finished document.
  const filling = reduced || memPhase === 'absorbed'
  const [orderDone, setOrderDone] = useState(false)
  const handleFilled = useCallback(() => setOrderDone(true), [])

  // Automation sequence: the finished order holds for a beat (visitors see
  // the completed document), then the AI chains the remaining paperwork.
  const [cascading, setCascading] = useState(false)
  const [cascadeDone, setCascadeDone] = useState(false)
  const handleCascadeDone = useCallback(() => setCascadeDone(true), [])

  useEffect(() => {
    if (!orderDone || cascading) return undefined
    const t = setTimeout(() => setCascading(true), 600)
    return () => clearTimeout(t)
  }, [orderDone, cascading])

  // Final success sequence: the verified chain holds for a breath, then the
  // documents restack under the celebration banner for inspection.
  const [celebrate, setCelebrate] = useState(false)
  useEffect(() => {
    if (!cascadeDone || celebrate) return undefined
    const t = setTimeout(() => setCelebrate(true), 650)
    return () => clearTimeout(t)
  }, [cascadeDone, celebrate])

  // Invisible loop: after the success stack has breathed, the whole
  // workspace dissolves (0.55s blur crossfade) and the story replays.
  // Inspecting a document pauses the loop; closing it re-arms the timer.
  const [cycle, setCycle] = useState(0)
  const [inspecting, setInspecting] = useState(false)
  const handleInspect = useCallback(open => setInspecting(open), [])

  useEffect(() => {
    if (!celebrate || reduced || inspecting) return undefined
    const t = setTimeout(() => {
      // One batched reset + key bump: the exiting tree keeps its pre-reset
      // props, so the dissolve shows the finished state, never the reset.
      setCycle(c => c + 1)
      setTypedCount(0)
      setConvPhase('waiting')
      setStage('conversation')
      setReasonStep(-1)
      setMemPhase('idle')
      setOrderDone(false)
      setCascading(false)
      setCascadeDone(false)
      setCelebrate(false)
      setInspecting(false)
    }, 4800)
    return () => clearTimeout(t)
  }, [celebrate, reduced, inspecting])

  return (
    <div
      className="relative min-h-screen flex flex-col overflow-hidden pt-16"
      style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* Ambient stage — deep workspace lighting */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="dex-ambient-1" />
        <div className="dex-ambient-2" />
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      {/* Minimal app chrome */}
      <motion.header
        className="relative z-10 flex items-center justify-between h-14 px-5 sm:px-8 flex-shrink-0"
        variants={chromeVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="text-[12px] font-semibold tracking-[0.18em] uppercase truncate"
            style={{ color: 'var(--gold)' }}
          >
            AI Data Entry Operator
          </span>
          <span
            className="w-px h-4 flex-shrink-0 hidden sm:block"
            aria-hidden="true"
            style={{ background: 'var(--border-subtle)' }}
          />
          <span
            className="text-[12px] hidden sm:block truncate"
            style={{ color: 'var(--text-muted)' }}
          >
            Live interactive demo
          </span>
        </div>

        <span
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0"
          style={{
            background: 'rgba(18, 183, 120, 0.08)',
            border: '1px solid rgba(18, 183, 120, 0.2)',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full active-dot"
            aria-hidden="true"
            style={{ background: '#12B778' }}
          />
          <span className="text-[10px] font-medium" style={{ color: '#12B778' }}>
            AI Online
          </span>
        </span>
      </motion.header>

      {/* The workspace — conversation | intelligence | ERP. Keyed on the
          loop cycle: exit dissolves the finished story, remount replays the
          entrance choreography as the next take. */}
      <main className="relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pb-5 lg:h-[calc(100vh-120px)] lg:min-h-[560px]">
        <AnimatePresence mode="wait">
        <motion.div
          key={cycle}
          className="grid grid-cols-1 lg:grid-cols-[30fr_26fr_44fr] lg:grid-rows-[minmax(0,1fr)] gap-5 lg:gap-6 items-stretch h-full"
          exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 0.55, ease: EASE } }}
        >
        <motion.div
          className="min-h-[460px] lg:min-h-0"
          variants={leftVariants}
          initial="hidden"
          animate="visible"
        >
          <ConversationPanel onProgress={setTypedCount} onPhase={setConvPhase} />
        </motion.div>

        <motion.div
          className="relative"
          variants={coreVariants}
          initial="hidden"
          animate="visible"
        >
          <IntelligenceCore
            typedCount={typedCount}
            phase={convPhase}
            stage={stage}
            reasonStep={reasonStep}
            memPhase={memPhase}
            erpRef={erpRef}
            orderDone={orderDone}
            cascading={cascading}
            cascadeDone={cascadeDone}
            celebrate={celebrate}
          />
        </motion.div>

        <motion.div
          ref={erpRef}
          className="min-h-[460px] lg:min-h-0"
          variants={rightVariants}
          initial="hidden"
          animate="visible"
        >
          <ERPWorkspace
            absorbing={memPhase === 'flying'}
            filling={filling}
            cascading={cascading}
            success={celebrate}
            done={cascadeDone}
            onFilled={handleFilled}
            onCascadeDone={handleCascadeDone}
            onInspect={handleInspect}
          />
        </motion.div>
        </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
