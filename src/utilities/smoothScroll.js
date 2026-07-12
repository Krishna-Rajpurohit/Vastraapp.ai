/**
 * Premium in-page smooth scrolling.
 *
 * The browser's native `scroll-behavior: smooth` easing is linear-ish and
 * inconsistent across engines (notably Safari), so section navigation drives
 * the scroll with requestAnimationFrame and an ease-in-out curve — natural
 * acceleration and deceleration, Apple-product-page feel, identical on
 * desktop and mobile.
 *
 * Behavior:
 *   - duration scales with distance (clamped so long jumps stay snappy)
 *   - the visitor's own wheel / touch input cancels the animation instantly,
 *     so the page never fights them
 *   - honours prefers-reduced-motion (jumps directly, no animation)
 */

const easeInOutCubic = t =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

let current = null

function cancelCurrent() {
  if (!current) return
  cancelAnimationFrame(current.frame)
  current.cleanup()
  current = null
}

/**
 * Smoothly scroll the window to the section with the given id.
 * Returns false (and does nothing) when the section is not on this page.
 */
export function smoothScrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return false

  cancelCurrent()

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  const targetY = Math.max(
    0,
    Math.min(el.getBoundingClientRect().top + window.scrollY, maxScroll)
  )

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: targetY, behavior: 'instant' })
    return true
  }

  const startY = window.scrollY
  const distance = targetY - startY
  if (Math.abs(distance) < 1) return true

  const duration = Math.min(1300, Math.max(550, Math.abs(distance) * 0.4))
  const startTime = performance.now()

  const onUserInput = () => cancelCurrent()
  window.addEventListener('wheel', onUserInput, { passive: true })
  window.addEventListener('touchstart', onUserInput, { passive: true })
  const cleanup = () => {
    window.removeEventListener('wheel', onUserInput)
    window.removeEventListener('touchstart', onUserInput)
  }

  const step = now => {
    const progress = Math.min(1, (now - startTime) / duration)
    // behavior:'instant' bypasses the CSS scroll-behavior so each frame lands
    // exactly where the easing curve says, instead of triggering a second
    // browser-driven smooth scroll.
    window.scrollTo({
      top: startY + distance * easeInOutCubic(progress),
      behavior: 'instant',
    })
    if (progress < 1) {
      if (current) current.frame = requestAnimationFrame(step)
    } else {
      cleanup()
      current = null
    }
  }

  current = { frame: requestAnimationFrame(step), cleanup }
  return true
}
