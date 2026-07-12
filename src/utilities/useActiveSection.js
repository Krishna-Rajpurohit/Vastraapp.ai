import { useEffect, useState } from 'react'

/**
 * Scrollspy: returns the id of the section currently occupying the middle
 * band of the viewport, or null when none of the given sections is there
 * (e.g. while the visitor is still in the hero).
 *
 * Pass a stable array (module-level constant) — the observer is rebuilt when
 * the array identity changes.
 */
export function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    const els = sectionIds
      .map(id => document.getElementById(id))
      .filter(Boolean)
    if (els.length === 0) return undefined

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          } else {
            // Only clear when the section that left is the active one —
            // a sibling's exit must not wipe a fresh activation.
            setActiveId(cur => (cur === entry.target.id ? null : cur))
          }
        })
      },
      // A narrow band around the viewport's vertical center: a section is
      // "active" while its content is what the visitor is actually reading.
      { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
    )

    els.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [sectionIds])

  return activeId
}
