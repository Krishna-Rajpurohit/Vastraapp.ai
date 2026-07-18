import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { smoothScrollToSection } from '../utilities/smoothScroll'

const EASE = [0.16, 1, 0.3, 1]

const fadeUp = {
  hidden: { opacity: 0, y: 16, filter: 'blur(5px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: EASE },
  },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

// In-page smooth-scroll links to the shipped AI Workforce sections.
// `href` (when a dedicated page exists) makes the link crawlable — search
// engines follow the page URL while a click still smooth-scrolls in place.
const WORKFORCE_LINKS = [
  { label: 'AI Photoshoot', id: 'ai-model-photoshoot', href: '/ai-model-photoshoot' },
  { label: 'AI MIS Assistant', id: 'ai-mis-assistant', href: '/ai-mis-assistant' },
  { label: 'AI Data Entry Operator', id: 'ai-data-entry-operator' },
  { label: 'AI Calling Agent', id: 'ai-calling-agent' },
  { label: 'AI Image Search', id: 'ai-image-search' },
  { label: 'Smart Business Planning', id: 'smart-business-planning' },
]

// The full-screen interactive experiences — real route links so the demo
// pages are reachable (for visitors and crawlers) without a section CTA.
const DEMO_LINKS = [
  { label: 'Photoshoot Studio', to: '/ai-model-photoshoot/studio' },
  { label: 'MIS Assistant Demo', to: '/mis-assistant-demo' },
  { label: 'Data Entry Demo', to: '/ai-data-entry-demo' },
]

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.7',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

// Official registered-office details (verified 2026-07-16).
const CONTACT_ITEMS = [
  {
    key: 'company',
    lines: ['Charmeuse Technologies Pvt. Ltd.', 'CIN: U72900GJ2018PTC102968'],
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M5 21V5a2 2 0 012-2h6a2 2 0 012 2v16" />
        <path d="M15 9h4a2 2 0 012 2v10" />
        <path d="M8 7h2M8 11h2M8 15h2" />
      </svg>
    ),
  },
  {
    key: 'address',
    lines: ['A-1341, Sun Westbank,', 'Ashram Road, Ahmedabad,', 'Gujarat, 380009'],
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    key: 'phone',
    lines: ['Vikas Rajpurohit'],
    link: { label: '+91 88494 98178', href: 'tel:+918849498178' },
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0116 0" />
      </svg>
    ),
  },
  {
    key: 'email',
    lines: [],
    link: { label: 'contact@vastraapp.com', href: 'mailto:contact@vastraapp.com' },
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="M22 7l-10 6L2 7" />
      </svg>
    ),
  },
]

// Official social accounts (verified 2026-07-16).
// Each icon is the official brand glyph in white on its brand-color tile.
const CONNECT_LINKS = [
  {
    label: 'LinkedIn',
    detail: 'linkedin.com/company/vastraapp',
    href: 'https://www.linkedin.com/company/vastraapp/',
    tile: '#0A66C2',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
      </svg>
    ),
  },
  {
    label: 'Twitter (X)',
    detail: 'x.com/VastraApp',
    href: 'https://x.com/VastraApp',
    tile: '#000000',
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    detail: 'facebook.com/VastraApp',
    href: 'https://www.facebook.com/VastraApp/',
    tile: '#1877F2',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21.5v-8h2.7l.5-3.3h-3.2V8.1c0-.96.31-1.6 1.63-1.6h1.67V3.55c-.29-.04-1.28-.13-2.43-.13-2.4 0-4.05 1.47-4.05 4.16v2.62H7.6v3.3h2.72v8h3.18z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    detail: 'instagram.com/vastraapp',
    href: 'https://www.instagram.com/vastraapp/',
    tile: 'radial-gradient(circle at 30% 110%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
    icon: (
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
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <path d="M17.6 6.4h.01" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    detail: 'youtube.com/@vastraapp',
    href: 'https://www.youtube.com/channel/UCQqCFoU68E3_XQ-2G0Teq0w',
    tile: '#FF0000',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 7.2a3 3 0 00-2.12-2.13C19.5 4.55 12 4.55 12 4.55s-7.5 0-9.38.52A3 3 0 00.5 7.2 31.6 31.6 0 000 12c0 1.62.17 3.23.5 4.8a3 3 0 002.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3 3 0 002.12-2.13c.33-1.57.5-3.18.5-4.8s-.17-3.23-.5-4.8zM9.6 15.6V8.4l6.27 3.6L9.6 15.6z" />
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    detail: '+91 73838 77238',
    href: 'https://wa.me/917383877238',
    tile: '#25D366',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.11.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.79h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 019.88 9.89c0 5.45-4.44 9.88-9.89 9.88zm8.41-18.29A11.82 11.82 0 0012.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.31-1.65a11.88 11.88 0 005.68 1.44h.01c6.55 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.49-8.4z" />
      </svg>
    ),
  },
]

function ColumnTitle({ children }) {
  return (
    <h3
      className="text-[12px] font-semibold tracking-[0.18em] uppercase mb-5"
      style={{ color: 'var(--gold)' }}
    >
      {children}
    </h3>
  )
}

// Tilted orbit ring with a glowing moon that circles the planet.
function OrbitRing({ size, duration, reverse = false, dotSize = 7, className = '' }) {
  return (
    <div
      className={`absolute top-1/2 left-1/2 pointer-events-none ${className}`}
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        transform: 'translate(-50%, -50%) rotateX(72deg) rotateZ(-14deg)',
      }}
    >
      <motion.div
        className="relative w-full h-full rounded-full"
        style={{ border: '1px solid rgba(90, 140, 210, 0.35)' }}
        animate={{ rotate: reverse ? -360 : 360 }}
        transition={{ duration, ease: 'linear', repeat: Infinity }}
      >
        <span
          className="absolute left-1/2 -translate-x-1/2 rounded-full"
          style={{
            top: -dotSize / 2,
            width: dotSize,
            height: dotSize,
            background: '#5B9BE6',
            boxShadow: '0 0 10px rgba(91, 155, 230, 0.9)',
          }}
        />
      </motion.div>
    </div>
  )
}

// The brand logo as a bluish Saturn: glowing planet, rotating rings,
// fluorescent वस्त्र mark breathing in and out at the center.
function SaturnLogo() {
  return (
    <motion.div
      className="relative mt-8 w-[300px] max-w-full aspect-square select-none"
      initial={{ opacity: 0, scale: 0.88, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 1, ease: EASE }}
    >
      <OrbitRing size="100%" duration={18} className="z-0" />

      {/* planet — links to the main VastraApp website */}
      <a
        href="https://vastraapp.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit vastraapp.com"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[210px] h-[210px] rounded-full overflow-hidden z-10 flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-[1.04]"
        style={{
          // ponytail: same paint as .btn-glow (Try Live AI Operator button)
          background:
            'radial-gradient(circle at 32% 28%, rgba(143, 193, 238, 0.25) 0%, transparent 45%), linear-gradient(180deg, #17457c 0%, #0b2a52 100%)',
          border: '1px solid rgba(111, 168, 220, 0.35)',
          boxShadow:
            '0 10px 30px rgba(42, 91, 150, 0.35), 0 0 26px rgba(74, 127, 192, 0.28), 0 0 60px rgba(74, 127, 192, 0.15), inset 0 0 34px rgba(143, 193, 238, 0.12)',
        }}
      >
        <motion.img
          src="/assets/footer/vastra-logo.webp"
          alt="Vastra — Digitizing India's Textile"
          className="w-[80%] h-auto"
          style={{
            filter:
              'drop-shadow(0 0 6px rgba(150, 195, 255, 0.9)) drop-shadow(0 0 20px rgba(80, 140, 255, 0.55))',
          }}
          animate={{ scale: [1, 1.14, 1] }}
          transition={{ duration: 7, ease: 'easeInOut', repeat: Infinity }}
          loading="lazy"
        />
      </a>

      <OrbitRing size="82%" duration={26} reverse dotSize={5} className="z-20" />
    </motion.div>
  )
}

export default function Footer() {
  return (
    <footer className="relative overflow-hidden" aria-label="Site footer">
      {/* Ambient backdrop — the page's lighting language, dimmed for a
          closing-chapter mood: soft blue skylight settling from above. */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 0%, var(--studio-light) 0%, transparent 65%)',
          }}
        />
        <div className="ambient-sweep" style={{ opacity: 0.6 }} />
        <div className="hero-vignette" />
      </div>

      {/* Top divider — light entering the glass edge */}
      <div
        className="relative h-px w-full"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--border) 18%, rgba(42, 91, 150, 0.28) 50%, var(--border) 82%, transparent 100%)',
        }}
      />

      <motion.div
        className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 pt-12 pb-7 lg:pt-16"
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.9fr_1.05fr_1.05fr] gap-x-10 gap-y-12 lg:gap-x-0">
          {/* BRAND — wordmark + tagline + bubble */}
          <motion.div variants={fadeUp} className="lg:pr-10">
            <div className="flex items-baseline select-none">
              <span className="text-[22px] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Vastra
              </span>
              <span className="text-[22px] font-light tracking-tight" style={{ color: 'var(--text-secondary)' }}>
                App
              </span>
              <span className="text-[22px] font-normal tracking-tight" style={{ color: 'var(--gold)' }}>
                .ai
              </span>
            </div>
            <div
              className="h-[2px] w-10 mt-4 rounded-full"
              aria-hidden="true"
              style={{ background: 'var(--gold)', opacity: 0.7 }}
            />
            <p
              className="text-[14px] leading-[1.75] mt-5 max-w-[300px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Premium AI Workforce for Modern Textile Businesses.
            </p>
            <p className="text-[12.5px] mt-3" style={{ color: 'var(--text-muted)' }}>
              Part of the Vastra Ecosystem.
            </p>

            <SaturnLogo />
          </motion.div>

          {/* AI WORKFORCE */}
          <motion.nav
            variants={fadeUp}
            aria-label="AI Workforce"
            className="lg:px-10 lg:border-l"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <ColumnTitle>AI Workforce</ColumnTitle>
            <ul className="list-none p-0 m-0 flex flex-col gap-3.5">
              {WORKFORCE_LINKS.map(link => (
                <li key={link.id}>
                  <a
                    href={link.href ?? `#${link.id}`}
                    className="footer-link text-[14px]"
                    onClick={e => {
                      e.preventDefault()
                      smoothScrollToSection(link.id)
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <ColumnTitle>Live Demos</ColumnTitle>
              <ul className="list-none p-0 m-0 flex flex-col gap-3.5">
                {DEMO_LINKS.map(link => (
                  <li key={link.to}>
                    <Link to={link.to} className="footer-link text-[14px]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </motion.nav>

          {/* CONTACT US */}
          <motion.div
            variants={fadeUp}
            className="lg:px-10 lg:border-l"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <ColumnTitle>Contact Us</ColumnTitle>
            <ul className="list-none p-0 m-0 flex flex-col gap-5">
              {CONTACT_ITEMS.map(item => (
                <li key={item.key} className="flex items-start gap-3">
                  <span className="footer-social-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="flex flex-col gap-0.5 pt-1 min-w-0">
                    {item.lines.map(line => (
                      <span
                        key={line}
                        className="text-[13px] leading-[1.6] break-words"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {line}
                      </span>
                    ))}
                    {item.link && (
                      <a href={item.link.href} className="footer-link text-[13px] w-fit">
                        {item.link.label}
                      </a>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* CONNECT */}
          <motion.div
            variants={fadeUp}
            className="lg:pl-10 lg:border-l"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <ColumnTitle>Connect</ColumnTitle>
            <ul className="list-none p-0 m-0 flex flex-col gap-3">
              {CONNECT_LINKS.map(link => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="footer-social"
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    <span
                      className="footer-social-icon"
                      aria-hidden="true"
                      style={{ background: link.tile, color: '#fff', border: 'none' }}
                    >
                      {link.icon}
                    </span>
                    <span className="flex flex-col min-w-0">
                      <span className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                        {link.label}
                      </span>
                      <span className="text-[11.5px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {link.detail}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* BOTTOM BAR */}
        <motion.div variants={fadeUp} className="mt-12">
          <div
            className="h-px w-full"
            aria-hidden="true"
            style={{
              background: 'linear-gradient(90deg, transparent, var(--border-subtle) 20%, var(--border-subtle) 80%, transparent)',
            }}
          />
          <p
            className="pt-6 m-0 text-[13px] text-center"
            style={{ color: 'var(--text-primary)' }}
          >
            Copyright © 2026 VastraApp. All rights reserved.
          </p>
        </motion.div>
      </motion.div>
    </footer>
  )
}
