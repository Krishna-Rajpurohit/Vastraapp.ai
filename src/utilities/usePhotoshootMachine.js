// Finite state machine for the Photoshoot section — project-lock.md §6 /
// architecture.md §3 / frontend-blueprint.md §4.
// Seven states, two reducer-owned sub-fields, four dispatchers, three selectors.
// No external FSM library — useReducer is sufficient for this transition graph.
import { useReducer, useCallback } from 'react'

export const STATUS = {
  DORMANT:   'Dormant',
  AWAKENED:  'Awakened',
  DRESSING:  'Dressing',
  FRAMING:   'Framing',
  CONSOLING: 'Consoling',
  REVEALING: 'Revealing',
  REVIEWING: 'Reviewing',
}

// States during which the stage is locked: no fabric/camera interaction, no
// Generate dispatch. Fabric weave and camera dolly both gate themselves here.
const STAGE_LOCKED = new Set([STATUS.CONSOLING, STATUS.REVEALING])

const INITIAL_STATE = {
  status: STATUS.DORMANT,
  // Reducer-owned sub-fields locked in project-lock.md §6, advanced by
  // ADVANCE_CONSOLE_STAGE (consoleStageIndex) and REVEAL_CARD (revealedCardCount)
  // below.
  consoleStageIndex: 0,
  revealedCardCount: 0,
}

function reducer(state, action) {
  switch (action.type) {
    case 'AWAKEN':
      // One-time transition per visit — once past Dormant, never returns
      // (architecture.md §3: no "re-Dormant" state; that's an
      // IntersectionObserver concern, not an FSM state).
      return state.status === STATUS.DORMANT
        ? { ...state, status: STATUS.AWAKENED }
        : state

    case 'SELECT_FABRIC':
      if (STAGE_LOCKED.has(state.status)) return state
      // Re-selecting the same fabric while already Dressing is a no-op for
      // the FSM (the ModelViewport weave still runs via prop change, which is
      // intentional — the FSM doesn't own weave animation, only stage phase).
      return state.status === STATUS.DRESSING
        ? state
        : { ...state, status: STATUS.DRESSING }

    case 'SELECT_CAMERA':
      if (STAGE_LOCKED.has(state.status)) return state
      return state.status === STATUS.FRAMING
        ? state
        : { ...state, status: STATUS.FRAMING }

    case 'GENERATE':
      if (STAGE_LOCKED.has(state.status)) return state
      return { ...state, status: STATUS.CONSOLING, consoleStageIndex: 0 }

    // Advances consoleStageIndex one step — dispatched by AIConsole when a
    // stage's checklist animation completes (phases 1–4 only; phase 5 fires
    // CONSOLE_COMPLETE instead). Guards: only valid during Consoling.
    case 'ADVANCE_CONSOLE_STAGE':
      if (state.status !== STATUS.CONSOLING) return state
      if (state.consoleStageIndex >= 4) return state
      return { ...state, consoleStageIndex: state.consoleStageIndex + 1 }

    // Fired after the final console stage (progress bar) completes.
    // Transitions Consoling → Revealing and resets the stage index.
    // revealedCardCount is also reset here (not in GALLERY_COMPLETE below) so
    // a fresh Revealing sequence always starts from 0, while cards stay fully
    // visible (revealedCardCount === 7) once Reviewing is reached — resetting
    // it on GALLERY_COMPLETE instead would zero out the count while GalleryReveal/
    // GalleryCard are still mounted, snapping every already-revealed card back
    // to its pre-reveal hidden state the instant Reviewing begins.
    case 'CONSOLE_COMPLETE':
      if (state.status !== STATUS.CONSOLING) return state
      return { ...state, status: STATUS.REVEALING, consoleStageIndex: 0, revealedCardCount: 0 }

    // Advances revealedCardCount by one — dispatched by GalleryReveal on the
    // stagger schedule: +150ms for card 0 (stagger-section after console
    // dissolve), then +80ms (stagger-tight) for each subsequent card.
    // Guard: only valid during Revealing; cap at GALLERY_TYPES.length (7) cards.
    case 'REVEAL_CARD':
      if (state.status !== STATUS.REVEALING) return state
      if (state.revealedCardCount >= 7) return state
      return { ...state, revealedCardCount: state.revealedCardCount + 1 }

    // Fired after all 7 cards have completed their 500ms entrance animations.
    // Transitions Revealing → Reviewing. revealedCardCount is left at 7 (not
    // reset here) so the gallery stays fully visible through Reviewing — see
    // CONSOLE_COMPLETE above for where the next cycle's reset actually happens.
    case 'GALLERY_COMPLETE':
      if (state.status !== STATUS.REVEALING) return state
      return { ...state, status: STATUS.REVIEWING }

    default:
      return state
  }
}

// Selectors — components never compare status strings directly
// (frontend-blueprint.md §4: "Selectors, not inline status checks").
// A future eighth state won't require auditing every callsite.
export const isConsoleVisible = status => status === STATUS.CONSOLING
export const isGalleryVisible = status =>
  status === STATUS.REVEALING || status === STATUS.REVIEWING
export const isStageDimmed = status => STAGE_LOCKED.has(status)

export function usePhotoshootMachine() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE)

  const awaken               = useCallback(() => dispatch({ type: 'AWAKEN' }),                [])
  const selectFabric         = useCallback(() => dispatch({ type: 'SELECT_FABRIC' }),         [])
  const selectCamera         = useCallback(() => dispatch({ type: 'SELECT_CAMERA' }),         [])
  const generate             = useCallback(() => dispatch({ type: 'GENERATE' }),              [])
  const advanceConsoleStage  = useCallback(() => dispatch({ type: 'ADVANCE_CONSOLE_STAGE' }), [])
  const consoleComplete      = useCallback(() => dispatch({ type: 'CONSOLE_COMPLETE' }),      [])
  const revealCard           = useCallback(() => dispatch({ type: 'REVEAL_CARD' }),           [])
  const galleryComplete      = useCallback(() => dispatch({ type: 'GALLERY_COMPLETE' }),      [])

  return {
    ...state,
    awaken, selectFabric, selectCamera, generate,
    advanceConsoleStage, consoleComplete,
    revealCard, galleryComplete,
  }
}
