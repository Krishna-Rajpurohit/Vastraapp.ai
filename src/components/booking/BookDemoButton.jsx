import { useBooking } from './BookingProvider'
import GlowWave, { trackCursor } from '../GlowWave'

// The one "Book Live Demo" action across the whole site (Task 3). Renders the
// existing premium button (btn-primary + calendar glyph) but opens the booking
// modal instead of dialing a phone number. `className` lets each call site keep
// its own layout (full-width, flex-shrink-0, …); `label` overrides the text;
// `glow` adds the experience-page energy ribbon (climax CTA).
export default function BookDemoButton({
  className = 'btn-primary',
  label = 'Book Live Demo',
  glow = false,
  children,
}) {
  const { openBooking } = useBooking()
  return (
    <button
      type="button"
      onClick={openBooking}
      onMouseMove={glow ? trackCursor : undefined}
      className={glow ? `${className} btn-glow` : className}
    >
      {glow && <GlowWave />}
      {label}
      {children ?? (
        <svg
          className="btn-arrow"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      )}
    </button>
  )
}
