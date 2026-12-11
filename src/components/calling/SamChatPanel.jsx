import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { Waveform } from './SamStage'
import { CALL_QUESTIONS } from './callingData'

/* ── The panel ────────────────────────────────────────────────────────────
   One question per row — clicking a row plays that question's recording and
   Sam answers out loud. Clicking the playing row stops it. */
export default function SamChatPanel({ playingIdx = -1, onAsk }) {
  const reduced = usePrefersReducedMotion()
  const playing = playingIdx >= 0

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-4"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px) saturate(150%)',
        WebkitBackdropFilter: 'blur(16px) saturate(150%)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* A subtle blue sweep crosses the panel while Sam speaks — the
          same premium glass-shine language used elsewhere on the site. */}
      {playing && !reduced && <div className="glass-reflection-sweep" aria-hidden="true" />}

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3 mb-3">
          <p className="text-[11px] font-semibold tracking-[0.16em] uppercase m-0" style={{ color: 'var(--gold)' }}>
            Ask Sam
          </p>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }} aria-live="polite">
            {playing ? 'Sam is speaking…' : 'Tap a question to hear Sam'}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {CALL_QUESTIONS.map((item, i) => {
            const active = playingIdx === i
            return (
              <button
                key={item.src}
                type="button"
                onClick={() => onAsk(i)}
                aria-pressed={active}
                className="group w-full flex items-center gap-3 text-left rounded-xl px-3.5 py-2.5 transition-all duration-300 hover:-translate-y-[1px]"
                style={{
                  background: 'var(--bg-primary)',
                  border: `1px solid ${active ? 'rgba(21, 153, 206,0.45)' : 'var(--border-subtle)'}`,
                  color: 'var(--text-primary)',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(21, 153, 206,0.45)')}
                onMouseLeave={e => {
                  if (!active) e.currentTarget.style.borderColor = 'var(--border-subtle)'
                }}
              >
                <span
                  className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-semibold"
                  aria-hidden="true"
                  style={{
                    background: active ? 'var(--gold)' : 'rgba(21, 153, 206,0.12)',
                    color: active ? '#111A22' : 'var(--gold)',
                  }}
                >
                  {i + 1}
                </span>
                <span className="flex-1 text-[12.5px] leading-[1.5]">{item.q}</span>
                {active ? (
                  <Waveform bars={5} height={13} />
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--gold)"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                  >
                    <path d="M8 5l11 7-11 7V5z" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
