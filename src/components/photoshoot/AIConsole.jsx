import { useCallback, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import ConsoleStage from './ConsoleStage'
import { FULL_CONSOLE_STAGES, ABBREVIATED_CONSOLE_STAGE } from './photoshootData'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import {
  SPRING_CONSOLE,
  EASE_DISSOLVE_FRAMER,
} from '../../animations/motionTokens'

// ─────────────────────────────────────────────────────────────────────────────
// AIConsole
//
// Mounted only during the Consoling FSM state (project-lock.md §6).
// Owns the slide-in / dissolve-out animation and aria-live announcements.
// consoleStageIndex is reducer-owned and flows down as a prop — this
// component holds no duplicate of it (frontend-blueprint.md §4, §9).
//
// Animation timeline (motion-design-bible.md §7):
//   • Slide-in:   spring-console (450ms feel), y: 32→0, scale: 0.97→1
//   • Exit dissolve: ease-dissolve, 400ms, y: 0→-16, scale: 1→0.98
// ─────────────────────────────────────────────────────────────────────────────
export default function AIConsole({
  consoleStageIndex,
  hasGeneratedThisSession,
  onStageAdvance,
  onComplete,
}) {
  const reduced = usePrefersReducedMotion()

  // Hidden live region — announces stage completions to screen readers
  const [announcement, setAnnouncement] = useState('')

  // useMemo: [ABBREVIATED_CONSOLE_STAGE] would create a new array every render
  // without this, defeating ConsoleStage's memo comparison on the `stage` prop.
  const stages = useMemo(
    () => hasGeneratedThisSession ? [ABBREVIATED_CONSOLE_STAGE] : FULL_CONSOLE_STAGES,
    [hasGeneratedThisSession],
  )

  // Stable callback passed as a single `onComplete` reference to all ConsoleStage
  // instances. ConsoleStage calls it with its own stageIndex so we can derive
  // isLast without each stage receiving its own per-index closure.
  // Deps: stages (changes once if hasGeneratedThisSession flips),
  //       onComplete/onStageAdvance (stable useCallback from the machine).
  const handleStageComplete = useCallback((stageIndex) => {
    const stage  = stages[stageIndex]
    const isLast = stageIndex === stages.length - 1

    setAnnouncement(
      isLast
        ? `${stage.label} — campaign ready`
        : `${stage.label} — complete`,
    )

    if (isLast) {
      onComplete()
    } else {
      onStageAdvance()
    }
  }, [stages, onComplete, onStageAdvance])

  // ── Framer variants ──────────────────────────────────────────────────────
  // Slide-in uses spring-console. Exit embeds its own transition (ease-dissolve,
  // 400ms) so Framer doesn't reuse the spring for the dismiss animation.
  const initial = reduced
    ? { opacity: 0 }
    : { opacity: 0, y: 32, scale: 0.97 }

  const animate = reduced
    ? { opacity: 1 }
    : { opacity: 1, y: 0, scale: 1 }

  const exit = reduced
    ? { opacity: 0, transition: { duration: 0 } }
    : {
        opacity: 0,
        y: -16,
        scale: 0.98,
        transition: { duration: 0.4, ease: EASE_DISSOLVE_FRAMER },
      }

  const enterTransition = reduced
    ? { duration: 0 }
    : { type: 'spring', ...SPRING_CONSOLE }

  return (
    <motion.div
      initial={initial}
      animate={animate}
      exit={exit}
      transition={enterTransition}
      className="relative rounded-3xl p-5 sm:p-6"
      role="region"
      aria-labelledby="console-heading"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      {/* Hidden aria-live region — politely announces each stage resolving */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      {/* Header */}
      <div
        className="mb-5 pb-4"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <p
          className="text-[11px] font-medium tracking-widest uppercase mb-0.5"
          style={{ color: 'var(--text-muted)' }}
        >
          AI Console
        </p>
        <h3
          id="console-heading"
          className="text-[14px] font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          {hasGeneratedThisSession ? 'Updating Campaign' : 'Generating Your Campaign'}
        </h3>
      </div>

      {/* Stage list — all stages rendered from mount; only the active one animates */}
      <div className="flex flex-col gap-5">
        {stages.map((stage, i) => (
          <ConsoleStage
            key={stage.id}
            stage={stage}
            stageIndex={i}
            isActive={i === consoleStageIndex}
            isCompleted={i < consoleStageIndex}
            onComplete={handleStageComplete}
          />
        ))}
      </div>
    </motion.div>
  )
}
