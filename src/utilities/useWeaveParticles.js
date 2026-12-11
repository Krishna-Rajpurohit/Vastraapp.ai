import { useEffect } from 'react'

function spawnParticle(rect, gold, silver) {
  const leadingEdge = Math.random() < 0.6
  return {
    x: leadingEdge ? rect.width * (0.55 + Math.random() * 0.35) : Math.random() * rect.width,
    y: Math.random() * rect.height,
    driftX: (Math.random() - 0.5) * 40,
    driftY: -20 - Math.random() * 40,
    radius: 1 + Math.random() * 2,
    life: Math.random() * 0.3,
    speed: 0.012 + Math.random() * 0.01,
    color: Math.random() < 0.7 ? gold : silver,
  }
}

// Sparse gold/silver field redirected along the garment's leading edge —
// motion-design-bible.md §3 "Particle flow" layer of the fabric weave.
// Runs entirely on <canvas>, not DOM nodes (frontend-blueprint.md §9).
export function useWeaveParticles(canvasRef, active, particleCount) {
  useEffect(() => {
    if (!active) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const styles = getComputedStyle(canvas)
    const gold = styles.getPropertyValue('--gold').trim() || '#1180B0'
    const silver = styles.getPropertyValue('--silver').trim() || '#A3AEB6'

    const particles = Array.from({ length: particleCount }, () => spawnParticle(rect, gold, silver))

    let frame
    const draw = () => {
      ctx.clearRect(0, 0, rect.width, rect.height)
      for (const p of particles) {
        p.life += p.speed
        if (p.life > 1) Object.assign(p, spawnParticle(rect, gold, silver))

        const alpha = Math.max(Math.sin(p.life * Math.PI), 0) * 0.8
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x + p.life * p.driftX, p.y + p.life * p.driftY, p.radius, 0, Math.PI * 2)
        ctx.fill()
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    return () => cancelAnimationFrame(frame)
  }, [active, canvasRef, particleCount])
}
