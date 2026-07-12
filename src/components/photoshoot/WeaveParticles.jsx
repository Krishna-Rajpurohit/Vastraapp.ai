import { useRef } from 'react'
import { useWeaveParticles } from '../../utilities/useWeaveParticles'
import { WEAVE_PARTICLE_COUNT } from '../../animations/motionTokens'

export default function WeaveParticles({ active }) {
  const canvasRef = useRef(null)
  useWeaveParticles(canvasRef, active, WEAVE_PARTICLE_COUNT)

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ willChange: 'opacity' }}
      aria-hidden="true"
    />
  )
}
