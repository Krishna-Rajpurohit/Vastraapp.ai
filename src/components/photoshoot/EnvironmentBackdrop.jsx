import { memo } from 'react'
import { DURATION_MODERATE, EASE_PREMIUM } from '../../animations/motionTokens'

// Per-category studio light atmosphere (architecture §7 mood table).
// `color` is a very-low-opacity tinted hue representing the light temperature.
// `position` is the CSS radial-gradient center, suggesting the light direction.
//
// Color values are kept as rgba rather than CSS variables because these are
// environment-specific tints with no site-wide token equivalent.
// At 6–10% opacity the dark/light difference is negligible, so no separate
// dark-mode table is needed (ui-design-bible §17: "structure never changes,
// only color token values" — and these are below the threshold of perceivable
// dark/light contrast difference at this opacity).
const ENV_LIGHT = {
  cotton:               { color: 'rgba(215, 225, 235, 0.07)', position: '50% 0%' },
  silk:                 { color: 'rgba(200, 169, 110, 0.08)', position: '82% 20%' },
  'wedding-collection': { color: 'rgba(215, 180, 120, 0.10)', position: '70% 5%' },
  floral:               { color: 'rgba(155, 195, 155, 0.07)', position: '50% 28%' },
  'office-collection':  { color: 'rgba(150, 185, 215, 0.07)', position: '22% 0%' },
  casual:               { color: 'rgba(215, 205, 190, 0.07)', position: '50% 15%' },
}

const FALLBACK = ENV_LIGHT.silk

// ─────────────────────────────────────────────────────────────────────────────
// EnvironmentBackdrop
//
// Subtle studio-light atmosphere plate behind the model stage, inside
// StudioStage (architecture §4 / frontend-blueprint §3 component tree).
//
// Technique: CSS `background-color` + `mask-image` split.
//   – `mask-image` (radial gradient) defines the directional light cone shape.
//   – `background-color` holds the tinted hue and transitions via CSS when
//     the environment changes — gradients can't CSS-transition, but `background-
//     color` can, and it shows through the mask's gradient-shaped aperture.
// The light-source `position` in the mask-image changes instantly on fabric
// switch (negligible at this opacity), while the hue transition plays over
// the full duration-moderate (900ms) matching the backdrop crossfade spec
// in motion-design-bible §6 / architecture §7.
//
// Sits at z-index: -1 inside an `isolate`-scoped StudioStage so it never
// bleeds into the CameraRail or status line layers above it.
// ─────────────────────────────────────────────────────────────────────────────
const EnvironmentBackdrop = memo(function EnvironmentBackdrop({ environmentSlug }) {
  const env = ENV_LIGHT[environmentSlug] ?? FALLBACK

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: -1,
        backgroundColor: env.color,
        WebkitMaskImage: `radial-gradient(ellipse 88% 78% at ${env.position}, black 0%, transparent 100%)`,
        maskImage: `radial-gradient(ellipse 88% 78% at ${env.position}, black 0%, transparent 100%)`,
        transition: `background-color ${DURATION_MODERATE}ms ${EASE_PREMIUM}`,
      }}
    />
  )
})

export default EnvironmentBackdrop
