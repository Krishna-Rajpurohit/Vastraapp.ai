// Named motion tokens — motion-design-bible.md §1. No raw curve/duration/spring
// value is introduced outside this file (CSS) or variants.js (Framer `EASE`).

export const EASE_PREMIUM = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
export const EASE_SETTLE = 'cubic-bezier(0.34, 1.56, 0.64, 1)'
export const EASE_DISSOLVE = 'cubic-bezier(0.4, 0, 1, 1)'
export const EASE_SNAP = 'cubic-bezier(0.4, 0, 0.2, 1)'

// Same curves as Framer's [x1, y1, x2, y2] array form — used anywhere a
// Framer `transition.ease` needs a bezier value rather than a CSS string.
export const EASE_SETTLE_FRAMER  = [0.34, 1.56, 0.64, 1]
export const EASE_DISSOLVE_FRAMER = [0.4, 0, 1, 1]
export const EASE_PREMIUM_FRAMER  = [0.25, 0.46, 0.45, 0.94]

export const DURATION_INSTANT = 150
export const DURATION_QUICK = 300
export const DURATION_BASE = 500
export const DURATION_MODERATE = 900
export const DURATION_SLOW = 1200
export const DURATION_CINEMATIC = 1400

// Springs — motion-design-bible.md §1.2
export const SPRING_POP     = { stiffness: 300, damping: 20, mass: 0.5 }
export const SPRING_CONSOLE = { stiffness: 260, damping: 24, mass: 0.8 }

// Stagger scale — motion-design-bible.md §1.4
export const STAGGER_TIGHT    = 80   // ms — console checklist lower bound, gallery cards
export const STAGGER_RELAXED  = 120  // ms — console checklist upper bound
export const STAGGER_SECTION  = 150  // ms — gap between one sequence ending and the next starting (e.g. console dissolve → gallery reveal)

// Fabric weave transition windows — motion-design-bible.md §3 / architecture
// §6. Total span is DURATION_CINEMATIC (1400ms); the four stages overlap.
export const WEAVE_DISSOLVE_OUT = { start: 0, end: 300 }
export const WEAVE_PARTICLE_FLOW = { start: 200, end: 900 }
export const WEAVE_IN = { start: 500, end: 1100 }
export const WEAVE_SETTLE = { start: 1100, end: 1400 }
export const WEAVE_PARTICLE_COUNT = 48
