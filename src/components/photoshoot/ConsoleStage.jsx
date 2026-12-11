import { memo, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import {
  SPRING_POP,
  EASE_PREMIUM,
  DURATION_QUICK,
  DURATION_INSTANT,
} from '../../animations/motionTokens'

// Per-item states — drives the dot → checkmark transition
const ITEM_DIM     = 'dim'
const ITEM_ACTIVE  = 'active'
const ITEM_CHECKED = 'checked'

// Progress bar fill duration for stage 5 — motion-design-bible.md §7
const PROGRESS_DURATION_MS = 750

function CheckIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1.5 5L4 7.5L8.5 2.5"
        stroke="var(--gold)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChecklistItem({ label, state }) {
  const isChecked = state === ITEM_CHECKED
  const isActive  = state === ITEM_ACTIVE

  return (
    <li
      className="flex items-center gap-2.5"
      style={{
        opacity: state === ITEM_DIM ? 0.35 : 1,
        transition: `opacity ${DURATION_QUICK}ms ${EASE_PREMIUM}`,
      }}
    >
      {/* Dot / checkmark slot — fixed width so text never shifts */}
      <span className="flex-shrink-0 w-3.5 h-3.5 flex items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {isChecked ? (
            <motion.span
              key="check"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', ...SPRING_POP }}
            >
              <CheckIcon />
            </motion.span>
          ) : (
            <motion.span
              key="dot"
              className="block w-1.5 h-1.5 rounded-full"
              style={{
                background: isActive ? 'var(--gold)' : 'var(--text-muted)',
                transition: `background ${DURATION_INSTANT}ms ${EASE_PREMIUM}`,
              }}
            />
          )}
        </AnimatePresence>
      </span>

      <span
        className="text-[11px] font-medium leading-none"
        style={{
          color: isActive || isChecked ? 'var(--text-primary)' : 'var(--text-muted)',
          transition: `color ${DURATION_QUICK}ms ${EASE_PREMIUM}`,
        }}
      >
        {label}
      </span>
    </li>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ConsoleStage
//
// Owns the per-item animation state. Does NOT duplicate `consoleStageIndex`
// from the reducer — it only knows whether it is currently active/completed
// via props from AIConsole. All checklist-tick timing lives here so it never
// causes re-renders up in PhotoshootSection (frontend-blueprint.md §9).
//
// memo: the same `onComplete` reference (stable useCallback from AIConsole) is
// passed to all ConsoleStage instances. Combined with the onCompleteRef pattern,
// each stage re-renders only when isActive or isCompleted actually changes.
// ─────────────────────────────────────────────────────────────────────────────
const ConsoleStage = memo(function ConsoleStage({ stage, stageIndex, isActive, isCompleted, onComplete }) {
  const reduced = usePrefersReducedMotion()

  // Item animation states — local to this component, not in the reducer
  const [itemStates, setItemStates] = useState(() =>
    stage.items.map(() => ITEM_DIM)
  )
  // Progress bar fill (0–100) for the final progress stage
  const [progress, setProgress] = useState(0)

  // Ref to guard against calling onComplete on a stale/unmounted stage
  const onCompleteRef = useRef(onComplete)
  useEffect(() => { onCompleteRef.current = onComplete }, [onComplete])

  // When this stage becomes active: run the checklist/progress animation.
  // Cleanup clears all pending timers so unmounting mid-sequence is safe.
  useEffect(() => {
    if (!isActive) return

    const timers = []

    // ── Reduced-motion path: everything appears instantly ──────────────────
    if (reduced) {
      if (stage.isProgressStage) {
        setProgress(100)
      } else {
        setItemStates(stage.items.map(() => ITEM_CHECKED))
      }
      const t = setTimeout(() => onCompleteRef.current?.(stageIndex), 16)
      return () => clearTimeout(t)
    }

    // ── Progress-bar stage (stage 5 / Rendering Final Campaign) ───────────
    if (stage.isProgressStage) {
      // rAF ensures the 0% state is painted before CSS transition to 100%
      const raf = requestAnimationFrame(() => setProgress(100))
      const done = setTimeout(() => onCompleteRef.current?.(stageIndex), PROGRESS_DURATION_MS)
      return () => {
        cancelAnimationFrame(raf)
        clearTimeout(done)
      }
    }

    // ── Checklist stages ───────────────────────────────────────────────────
    // Per-item sequence (motion-design-bible.md §7):
    //   t = i * stagger         → item becomes "active" (gold dot, bright text)
    //   t = i * stagger + QUICK → item becomes "checked" (checkmark pop, spring-pop)
    // onComplete fires after the last item's checkmark has settled.
    const stagger = stage.stagger ?? 80

    stage.items.forEach((_, i) => {
      timers.push(
        setTimeout(() => {
          setItemStates(prev => {
            const next = [...prev]
            next[i] = ITEM_ACTIVE
            return next
          })
        }, i * stagger),
      )

      timers.push(
        setTimeout(() => {
          setItemStates(prev => {
            const next = [...prev]
            next[i] = ITEM_CHECKED
            return next
          })
        }, i * stagger + DURATION_QUICK),
      )
    })

    const lastItemSettles =
      (stage.items.length - 1) * stagger + DURATION_QUICK + DURATION_INSTANT
    timers.push(setTimeout(() => onCompleteRef.current?.(stageIndex), lastItemSettles))

    return () => timers.forEach(clearTimeout)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, reduced])

  // When a prior stage is marked completed from above (reducer advanced),
  // snap all items to checked so the stage reads as done even if this
  // component was just mounted with isCompleted=true.
  useEffect(() => {
    if (isCompleted) {
      setItemStates(stage.items.map(() => ITEM_CHECKED))
      if (stage.isProgressStage) setProgress(100)
    }
  }, [isCompleted, stage.items.length, stage.isProgressStage])

  const isHighlighted = isActive || isCompleted

  return (
    <div
      className="flex flex-col gap-2"
      style={{
        opacity: isHighlighted ? 1 : 0.45,
        transition: `opacity ${DURATION_QUICK}ms ${EASE_PREMIUM}`,
      }}
    >
      {/* Stage label */}
      <p
        className="text-[11px] font-semibold tracking-wide uppercase"
        style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-muted)' }}
      >
        {stage.label}
      </p>

      {/* Checklist */}
      {!stage.isProgressStage && stage.items.length > 0 && (
        <ul className="flex flex-col gap-1.5 pl-0.5">
          {stage.items.map((label, i) => (
            <ChecklistItem key={label} label={label} state={itemStates[i]} />
          ))}
        </ul>
      )}

      {/* Progress bar — stage 5 only */}
      {stage.isProgressStage && (
        <div
          className="w-full h-1 rounded-full overflow-hidden"
          style={{ background: 'rgba(21, 153, 206,0.12)' }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Rendering progress"
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--gold), var(--gold-bright))',
              // Linear fill — no easing (motion-design-bible.md §7: "progress bar
              // that eases reads as fake").
              transition: reduced
                ? 'none'
                : `width ${PROGRESS_DURATION_MS}ms linear`,
            }}
          />
        </div>
      )}
    </div>
  )
})

export default ConsoleStage
