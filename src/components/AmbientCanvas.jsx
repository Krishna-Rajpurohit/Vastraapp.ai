import { useEffect, useRef } from 'react'

// The atmosphere bible's §9 table — one lighting rig, six gel filters.
// Hue stays inside the 185°–235° daylight family; adjacent sections differ
// by ≥ 12°; geometry alternates sides so no two rooms repeat.
const SECTION_LIGHTS = [
  { id: 'hero', h: 198, x: 70, y: 18 }, // cool blue, upper-right
  { id: 'ai-model-photoshoot', h: 232, x: 22, y: 28 }, // lavender softbox, upper-left
  { id: 'ai-mis-assistant', h: 210, x: 50, y: 12 }, // ice-blue skylight, high center
  { id: 'ai-data-entry-operator', h: 220, x: 25, y: 78 }, // silver-blue desk light, low-left
  { id: 'ai-calling-agent', h: 185, x: 30, y: 50 }, // soft teal presence, center-left
  { id: 'ai-image-search', h: 197, x: 72, y: 45 }, // scanning cyan, center-right
]

// The global ambient canvas — "one sky, many rooms". A fixed lighting rig
// behind all content whose hue and position interpolate as the visitor
// scrolls between sections. Light theme only (CSS-gated); the dark theme
// keeps its existing cinematic rigs untouched.
export default function AmbientCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    let raf = 0
    let current = ''

    const update = () => {
      raf = 0
      const mid = window.innerHeight / 2
      for (const light of SECTION_LIGHTS) {
        const el = document.getElementById(light.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= mid && rect.bottom >= mid) {
          if (current !== light.id && ref.current) {
            current = light.id
            ref.current.style.setProperty('--amb-h', String(light.h))
            ref.current.style.setProperty('--amb-x', String(light.x))
            ref.current.style.setProperty('--amb-y', String(light.y))
          }
          return
        }
      }
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <div ref={ref} className="ambient-canvas" aria-hidden="true">
        <div className="amb-light" />
        <div className="amb-fill" />
        <div className="amb-vignette" />
      </div>
      <div className="amb-grain" aria-hidden="true" />
    </>
  )
}
