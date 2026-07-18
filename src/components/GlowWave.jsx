// Luminous energy ribbon that flows across the experience-page CTA buttons
// (pair with the `btn-glow` class on the button). preserveAspectRatio="none"
// stretches the wave across any button width.

// Feeds the cursor-following glow (.btn-glow::before) — attach as onMouseMove.
export function trackCursor(e) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export default function GlowWave() {
  return (
    <svg
      className="btn-glow-wave"
      viewBox="0 0 120 44"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M-6 30C18 12 38 36 62 22S100 8 126 20" pathLength="1" />
    </svg>
  )
}
