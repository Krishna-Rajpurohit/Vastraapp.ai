import { usePrefersReducedMotion } from '../utilities/usePrefersReducedMotion'

// Shared "the AI is still working" backdrop — the ambient motion language
// for every AI Workforce section. Reference implementation: the AI Data
// Entry Operator page's workflow chapter (DataEntrySection). Sits beneath a
// section's content and stays almost imperceptible: a breathing
// architectural glow, faint grid fragments, and a blueprint circuit with
// tiny premium-blue pulses travelling it (SMIL, so it's free while
// offscreen and skipped entirely under reduced motion). White stays the
// hero everywhere this is used — blue behaves like light, never colour.
//
// Contextual variation per page = its own circuit geometry (circuits,
// guides, nodes, marks, pulses — all in local SVG coordinates via viewBox);
// the visual language itself (opacity, colour, timing) never changes.
export default function AmbientIntelligence({
  viewBox = '0 0 1200 360',
  circuits = [],
  guides = [],
  nodes = [],
  marks = [],
  pulses = [],
  className = '',
}) {
  const reduced = usePrefersReducedMotion()

  return (
    <div className={`amb-intel-underlay ${className}`} aria-hidden="true">
      <span className="amb-intel-glow" />
      <span className="amb-intel-grid" />
      <svg
        className="amb-intel-svg"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMax meet"
        fill="none"
      >
        {circuits.map(c => (
          <path
            key={c.id}
            id={c.id}
            d={c.d}
            stroke="var(--gold)"
            strokeOpacity={c.opacity ?? 0.1}
            strokeWidth="1"
          />
        ))}
        {guides.map((g, i) => (
          <path
            key={i}
            d={g.d}
            stroke="var(--gold)"
            strokeOpacity={g.opacity ?? 0.06}
            strokeWidth="1"
            strokeDasharray={g.dash ?? '2 7'}
          />
        ))}
        {nodes.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="var(--gold)" fillOpacity="0.14" />
        ))}
        {marks.map(([x, y]) => (
          <path
            key={`${x}-${y}`}
            d={`M${x - 4} ${y}h8M${x} ${y - 4}v8`}
            stroke="var(--gold)"
            strokeOpacity="0.10"
            strokeWidth="1"
          />
        ))}
        {!reduced &&
          pulses.map((p, i) => (
            <circle key={i} r="2.4" fill="var(--gold-bright)">
              <animateMotion
                dur={`${p.duration}s`}
                begin={p.delay ? `${p.delay}s` : undefined}
                repeatCount="indefinite"
              >
                <mpath href={`#${p.pathId}`} />
              </animateMotion>
              <animate
                attributeName="opacity"
                values={`0;${p.opacity ?? 0.7};${p.opacity ?? 0.7};0`}
                keyTimes="0;0.08;0.85;1"
                dur={`${p.duration}s`}
                begin={p.delay ? `${p.delay}s` : undefined}
                repeatCount="indefinite"
              />
            </circle>
          ))}
      </svg>
    </div>
  )
}
