import { AnimatePresence, motion } from 'framer-motion'
import { EASE } from '../../animations/variants'
import { DURATION_QUICK } from '../../animations/motionTokens'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

// ─────────────────────────────────────────────────────────────────────────────
// StageStatusLine
//
// The section's single active-fabric-name display (architecture §4:
// "StageStatusLine is the single source — never two").
// Fades between labels whenever the text changes — fabric switch, camera
// switch, or FSM phase change all update the label string passed by StudioStage.
//
// Type role: Card micro-label (ui-design-bible §1 — 10px, 500 weight, widest
// tracking) which is what the existing inline <p> already uses.
//
// Animation: Framer AnimatePresence mode="wait" so the old label fully fades
// before the new one fades in — prevents the two labels overlapping during
// text wrapping changes. Under reduced-motion: instant swap (duration 0).
//
// Props:
//   label — computed string passed by StudioStage
// ─────────────────────────────────────────────────────────────────────────────
export default function StageStatusLine({ label }) {
  const reduced = usePrefersReducedMotion()

  return (
    <div
      style={{
        // Reserve height to prevent layout shift during the AnimatePresence
        // exit/enter gap (mode="wait" briefly has no children mounted)
        minHeight: '1.2em',
      }}
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduced ? 0 : DURATION_QUICK / 1000,
            ease: EASE,
          }}
          className="text-[10px] font-medium tracking-wide"
          style={{ color: 'var(--text-muted)' }}
        >
          {label}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}
