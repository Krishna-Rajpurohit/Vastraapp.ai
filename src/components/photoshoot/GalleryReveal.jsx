import { useEffect, useMemo } from 'react'
import { GALLERY_TYPES } from './photoshootData'
import GalleryCard from './GalleryCard'
import { resolveGallerySrc, DEFAULT_FABRIC } from '../../utilities/resolveAssetPath'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import {
  STAGGER_SECTION,
  STAGGER_TIGHT,
  DURATION_BASE,
} from '../../animations/motionTokens'

// ─────────────────────────────────────────────────────────────────────────────
// GalleryReveal
//
// Mounted during Revealing and Reviewing FSM states (project-lock.md §6).
// revealedCardCount is the reducer-owned source of truth — this component
// holds NO duplicate of it (task: "Do NOT fake state using component state").
//
// Card stagger schedule (motion-design-bible.md §9 / architecture.md §10):
//   card 0: +stagger-section (150ms) — gap after console dissolve
//   cards 1–6: +stagger-tight (80ms) each
//   Total reveal span ≈ 1.06s
//
// After all 7 cards appear, GALLERY_COMPLETE fires once the last card's
// duration-base (500ms) entrance animation has settled.
//
// Props:
//   revealedCardCount — 0–8, from reducer
//   fabric            — active fabric object (for image resolution + alt text)
//   onRevealNext      — dispatch(REVEAL_CARD)
//   onComplete        — dispatch(GALLERY_COMPLETE)
// ─────────────────────────────────────────────────────────────────────────────
export default function GalleryReveal({
  revealedCardCount,
  fabric = DEFAULT_FABRIC,
  onRevealNext,
  onComplete,
}) {
  const reduced = usePrefersReducedMotion()

  // Resolve all 8 gallery image URLs once per fabric change. Without this,
  // resolveGallerySrc would be called 8× on every revealedCardCount tick
  // (64 calls across the full reveal sequence). `fabric` reference is stable
  // between ticks because activeFabric is useMemo'd in PhotoshootSection.
  const gallerySrcs = useMemo(
    () => GALLERY_TYPES.map(type => resolveGallerySrc(type.id, fabric)),
    [fabric],
  )

  // Orchestrate the reveal sequence entirely from the reducer's revealedCardCount.
  // When reduced motion is on: 0ms delay — all cards appear simultaneously via
  // rapid sequential dispatches (motion-design-bible §13 rule 7).
  useEffect(() => {
    // All 8 cards are now revealed — wait for the final card's entrance
    // animation to settle before declaring the gallery complete.
    if (revealedCardCount >= GALLERY_TYPES.length) {
      const t = setTimeout(
        () => onComplete?.(),
        reduced ? 0 : DURATION_BASE,
      )
      return () => clearTimeout(t)
    }

    // First card: stagger-section gap (150ms) bridges the console dissolve
    // to the gallery reveal per the master motion timeline (architecture §10).
    // Subsequent cards: stagger-tight (80ms) between each.
    const delay = reduced
      ? 0
      : revealedCardCount === 0
        ? STAGGER_SECTION
        : STAGGER_TIGHT

    const t = setTimeout(() => onRevealNext?.(), delay)
    return () => clearTimeout(t)
  // Callbacks are stable useCallback refs; reduced is tracked explicitly.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealedCardCount, reduced])

  return (
    <section aria-label="Generated campaign gallery">
      <h3
        className="text-[11px] font-medium tracking-widest uppercase mb-4"
        style={{ color: 'var(--text-muted)' }}
      >
        Your Campaign
      </h3>

      {/* flex-wrap + justify-center (not CSS grid) so the 7th card's partial
          bottom row (3 cards) centers itself under the 4-up top row instead
          of hugging the left edge — architecture §12, card sizing unchanged. */}
      {/* max-w cap shrinks the 4+3 card rows so the full campaign fits one
          screen — arrangement and card aspect unchanged. */}
      <div className="flex flex-wrap justify-center gap-3 max-w-[900px] mx-auto">
        {GALLERY_TYPES.map((type, i) => (
          <div
            key={type.id}
            className="w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]"
          >
            <GalleryCard
              type={type}
              src={gallerySrcs[i]}
              fabric={fabric}
              revealed={i < revealedCardCount}
              revealIndex={i}
            />
          </div>
        ))}
      </div>
    </section>
  )
}
