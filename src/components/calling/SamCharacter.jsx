import { motion } from 'framer-motion'

/* ── Sam — the AI Calling Agent ───────────────────────────────────────────
   Golden line-art character (the site's silhouette illustration language,
   photoshoot/image-search style): a calm, professional AI employee, not a
   mascot. Idle motion is layered and almost invisible — breathing, natural
   blinking, a slow head tilt, a softly breathing headset LED. While
   `talking`, the body settles into a slightly raised, attentive posture and
   only the mouth, a tiny head nod, and blinking keep moving; nothing waves,
   bounces, or performs. `reduced` freezes Sam into a warm static portrait. */

// ponytail: hand-tuned SVG instead of a 3D model — swap for a rendered
// character asset if/when one lands in assets/.
// `talking` (the "Listen to Sam" narration) swaps the smile for a gently
// moving mouth while the audio plays.
export default function SamCharacter({ reduced = false, talking = false, className = '' }) {
  const idle = anim => (reduced ? undefined : anim)

  // Speaking settles the body into a raised, calm posture with minimal
  // breathing; idle keeps the slower full breath.
  const bodyAnimate = idle(
    talking ? { y: [-3, -4.5, -3] } : { y: [0, -2.5, 0] }
  )
  const bodyTransition = talking
    ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
    : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }

  // Idle: a slow, occasional tilt. Speaking: a tiny, attentive nod — the
  // only head motion the spec allows while Sam talks.
  const headAnimate = idle(
    talking ? { rotate: [0, -1.4, 0, 1.1, 0] } : { rotate: [0, -1.8, 0, 1.4, 0] }
  )
  const headTransition = talking
    ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
    : { duration: 12, repeat: Infinity, ease: 'easeInOut' }

  return (
    <svg
      viewBox="0 0 260 270"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="caBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(21, 153, 206,0.22)" />
          <stop offset="100%" stopColor="rgba(21, 153, 206,0.05)" />
        </linearGradient>
        <linearGradient id="caFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(21, 153, 206,0.14)" />
          <stop offset="100%" stopColor="rgba(21, 153, 206,0.04)" />
        </linearGradient>
      </defs>

      {/* Breathing — the whole body rises and settles very slightly;
          raises into a calm, attentive posture while Sam is speaking */}
      <motion.g animate={bodyAnimate} transition={bodyTransition}>
        {/* Torso */}
        <path
          d="M 66 252 C 66 198 90 162 130 162 C 170 162 194 198 194 252 Z"
          fill="url(#caBody)"
          stroke="var(--gold)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Collar */}
        <path
          d="M 118 164 L 130 179 L 142 164"
          stroke="var(--gold-bright)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Chest badge — tiny "on call" light */}
        <circle cx="130" cy="207" r="7" stroke="var(--gold)" strokeWidth="1.5" fill="rgba(21, 153, 206,0.1)" />
        <motion.circle
          cx="130"
          cy="207"
          r="2.6"
          fill="var(--gold-bright)"
          animate={idle({ opacity: [0.4, 1, 0.4] })}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Neck */}
        <rect x="121" y="130" width="18" height="22" rx="7" fill="url(#caFace)" stroke="var(--gold)" strokeWidth="2" />

        {/* Head — slow idle tilt, or a tiny attentive nod while speaking */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 95%' }}
          animate={headAnimate}
          transition={headTransition}
        >
          {/* Ears */}
          <circle cx="85" cy="95" r="7" fill="url(#caFace)" stroke="var(--gold)" strokeWidth="2" />

          {/* Face */}
          <circle cx="130" cy="92" r="44" fill="url(#caFace)" stroke="var(--gold)" strokeWidth="2" />

          {/* Hair — swept fringe */}
          <path
            d="M 86 90 C 84 54 106 42 130 42 C 154 42 176 54 174 90
               C 172 74 164 65 157 63 C 148 77 112 77 103 63 C 96 65 88 74 86 90 Z"
            fill="rgba(21, 153, 206,0.3)"
            stroke="var(--gold)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Brows */}
          <path d="M 106 79 Q 114 74.5 122 78.5" stroke="var(--text-primary)" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          <path d="M 138 78.5 Q 146 74.5 154 79" stroke="var(--text-primary)" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />

          {/* Eyes — natural blink */}
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            animate={idle({ scaleY: [1, 1, 0.08, 1] })}
            transition={{
              duration: 0.5,
              times: [0, 0.7, 0.85, 1],
              repeat: Infinity,
              repeatDelay: 3.3,
              ease: 'easeInOut',
            }}
          >
            <ellipse cx="114" cy="92" rx="4" ry="5.4" fill="var(--text-primary)" opacity="0.85" />
            <ellipse cx="146" cy="92" rx="4" ry="5.4" fill="var(--text-primary)" opacity="0.85" />
          </motion.g>

          {/* Cheeks */}
          <circle cx="103" cy="105" r="5" fill="var(--gold)" opacity="0.18" />
          <circle cx="157" cy="105" r="5" fill="var(--gold)" opacity="0.18" />

          {/* Warm smile — becomes a moving mouth while Sam speaks */}
          {talking && !reduced ? (
            <motion.ellipse
              cx="130"
              cy="112"
              rx="6"
              ry="4.5"
              fill="var(--text-primary)"
              opacity="0.75"
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              animate={{
                scaleY: [0.35, 1, 0.5, 1.1, 0.45, 0.85, 0.35],
                scaleX: [1, 0.85, 1, 0.9, 1, 0.88, 1],
              }}
              transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
            />
          ) : (
            <path
              d="M 114 108 Q 130 121 146 108"
              stroke="var(--text-primary)"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.8"
            />
          )}

          {/* Headset — band, earcup, mic boom */}
          <path
            d="M 89 62 C 100 36 160 36 171 62"
            stroke="var(--gold-bright)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <rect x="164" y="80" width="15" height="24" rx="7.5" fill="rgba(21, 153, 206,0.35)" stroke="var(--gold-bright)" strokeWidth="2" />
          <path
            d="M 171 104 C 171 122 158 129 146 129"
            stroke="var(--gold-bright)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <motion.circle
            cx="143"
            cy="129"
            r="4.5"
            fill="var(--gold-bright)"
            animate={idle({ opacity: talking ? [0.75, 1, 0.75] : [0.55, 1, 0.55] })}
            transition={{ duration: talking ? 1.1 : 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>

        {/* Arm — a calm, static hand-near-headset gesture. No waving. */}
        <g>
          <path
            d="M 186 198 C 204 190 214 172 217 152"
            stroke="rgba(21, 153, 206,0.3)"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M 186 198 C 204 190 214 172 217 152"
            stroke="var(--gold)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          {/* Palm */}
          <circle cx="218" cy="141" r="13" fill="url(#caFace)" stroke="var(--gold)" strokeWidth="2" />
          {/* Fingers */}
          <path d="M 212 130 L 211 123 M 218 128.5 L 218 121 M 224 130 L 226 123" stroke="var(--gold)" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </motion.g>
    </svg>
  )
}
