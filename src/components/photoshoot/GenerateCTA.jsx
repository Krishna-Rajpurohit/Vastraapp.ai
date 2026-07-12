import { memo } from 'react'

const GenerateCTA = memo(function GenerateCTA({ onClick, disabled }) {
  return (
    <button
      type="button"
      className="btn-primary"
      aria-label="Generate photoshoot campaign"
      onClick={onClick}
      disabled={disabled}
    >
      Generate Photoshoot
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12h14M12 5l7 7-7 7" />
      </svg>
    </button>
  )
})

export default GenerateCTA
