import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { buildWhatsappBookingUrl, BOOK_DEMO_PHONE_DISPLAY, BOOK_DEMO_HREF } from '../../content/contact'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

const EASE = [0.16, 1, 0.3, 1]

const BUSINESS_TYPES = [
  'Manufacturer',
  'Wholesaler',
  'Retailer',
  'Exporter',
  'Trader / Distributor',
  'Other',
]

const EMPTY = { name: '', company: '', whatsapp: '', email: '', businessType: '', message: '' }

// Digits only, at least 10 — tolerant of spaces, +, dashes the user may type.
const phoneOk = v => (v.replace(/\D/g, '').length >= 10)
const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your name'
  if (!values.company.trim()) errors.company = 'Please enter your company'
  if (!values.whatsapp.trim()) errors.whatsapp = 'Please enter your WhatsApp number'
  else if (!phoneOk(values.whatsapp)) errors.whatsapp = 'Enter a valid number (10+ digits)'
  if (!values.businessType) errors.businessType = 'Please select your business type'
  if (values.email.trim() && !emailOk(values.email)) errors.email = 'Enter a valid email or leave it blank'
  return errors
}

const inputBase =
  'w-full rounded-xl px-4 py-3 text-[15px] font-[350] outline-none transition-[border-color,box-shadow] duration-300'

function Field({ label, name, value, onChange, error, optional, type = 'text', autoFocus, placeholder }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12.5px] font-medium tracking-wide" style={{ color: 'var(--text-secondary)' }}>
        {label}
        {optional && <span style={{ color: 'var(--text-muted)' }}> · optional</span>}
      </span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : undefined}
        className={inputBase}
        style={{
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          border: `1px solid ${error ? 'rgba(220,80,80,0.55)' : 'var(--border-subtle)'}`,
        }}
        onFocus={e => {
          if (!error) {
            e.target.style.borderColor = 'rgba(var(--gold-rgb), 0.5)'
            e.target.style.boxShadow = '0 0 0 3px rgba(var(--gold-rgb), 0.08)'
          }
        }}
        onBlur={e => {
          e.target.style.borderColor = error ? 'rgba(220,80,80,0.55)' : 'var(--border-subtle)'
          e.target.style.boxShadow = 'none'
        }}
      />
      {error && (
        <span className="text-[12px]" style={{ color: 'rgb(200,70,70)' }}>
          {error}
        </span>
      )}
    </label>
  )
}

export default function BookDemoModal({ open, onClose }) {
  const reduce = usePrefersReducedMotion()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('form') // form | loading | success | error
  const [waUrl, setWaUrl] = useState('')
  const panelRef = useRef(null)

  // Reset to a clean form each time the modal is (re)opened.
  useEffect(() => {
    if (open) {
      setValues(EMPTY)
      setErrors({})
      setStatus('form')
      setWaUrl('')
    }
  }, [open])

  // ESC to close + lock body scroll while open.
  useEffect(() => {
    if (!open) return undefined
    const onKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  const setField = e => {
    const { name, value } = e.target
    setValues(v => ({ ...v, [name]: value }))
    if (errors[name]) setErrors(er => ({ ...er, [name]: undefined }))
  }

  const handleSubmit = e => {
    e.preventDefault()
    const found = validate(values)
    if (Object.keys(found).length) {
      setErrors(found)
      return
    }
    setStatus('loading')
    const url = buildWhatsappBookingUrl(values)
    setWaUrl(url)
    // Brief, honest beat: prepare the message, then hand off to WhatsApp.
    window.setTimeout(() => {
      try {
        const win = window.open(url, '_blank', 'noopener')
        // Popup blocked → still a success; the success state shows a manual link.
        setStatus('success')
        if (win) win.opener = null
      } catch {
        setStatus('error')
      }
    }, 650)
  }

  const overlayMotion = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.25, ease: EASE },
  }
  const panelMotion = reduce
    ? overlayMotion
    : {
        initial: { opacity: 0, y: 24, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 16, scale: 0.98 },
        transition: { duration: 0.45, ease: EASE },
      }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="booking-overlay"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          style={{ background: 'rgba(8,10,14,0.55)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Book a live demo"
          {...overlayMotion}
        >
          <motion.div
            key="booking-panel"
            ref={panelRef}
            onClick={e => e.stopPropagation()}
            className="glass relative w-full max-w-[480px] max-h-[92vh] overflow-y-auto rounded-3xl p-7 sm:p-8"
            style={{ boxShadow: 'var(--shadow-lg)' }}
            {...panelMotion}
          >
            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-200"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--bg-secondary)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>

            {status === 'success' ? (
              <SuccessState values={values} waUrl={waUrl} onClose={onClose} reduce={reduce} />
            ) : status === 'error' ? (
              <ErrorState waUrl={waUrl} onRetry={() => setStatus('form')} />
            ) : (
              <>
                {/* Header */}
                <div className="mb-6 pr-8">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-1.5 h-1.5 rounded-full active-dot" style={{ background: 'var(--gold)' }} />
                    <span className="text-[12px] font-medium tracking-wide" style={{ color: 'var(--gold)' }}>
                      Book a Live Demo
                    </span>
                  </div>
                  <h2 className="text-[24px] sm:text-[27px] font-[300] tracking-[-0.02em] leading-tight mb-2" style={{ color: 'var(--text-primary)' }}>
                    See your AI workforce{' '}
                    <span className="font-[600]" style={{ color: 'var(--gold)' }}>on your business.</span>
                  </h2>
                  <p className="text-[14px] leading-[1.6]" style={{ color: 'var(--text-secondary)' }}>
                    A short, no-commitment walkthrough with a real person on your catalog and workflows.
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                  <Field label="Name" name="name" value={values.name} onChange={setField} error={errors.name} autoFocus placeholder="Your name" />
                  <Field label="Company" name="company" value={values.company} onChange={setField} error={errors.company} placeholder="Business name" />

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12.5px] font-medium tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                      Business type
                    </span>
                    <select
                      name="businessType"
                      value={values.businessType}
                      onChange={setField}
                      aria-invalid={errors.businessType ? 'true' : undefined}
                      className={inputBase}
                      style={{
                        background: 'var(--bg-secondary)',
                        color: values.businessType ? 'var(--text-primary)' : 'var(--text-muted)',
                        border: `1px solid ${errors.businessType ? 'rgba(220,80,80,0.55)' : 'var(--border-subtle)'}`,
                        appearance: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="" disabled>Select your business type</option>
                      {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {errors.businessType && (
                      <span className="text-[12px]" style={{ color: 'rgb(200,70,70)' }}>{errors.businessType}</span>
                    )}
                  </label>

                  <Field label="WhatsApp number" name="whatsapp" value={values.whatsapp} onChange={setField} error={errors.whatsapp} type="tel" placeholder="+91 " />
                  <Field label="Email" name="email" value={values.email} onChange={setField} error={errors.email} optional type="email" placeholder="you@company.com" />

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12.5px] font-medium tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                      Message <span style={{ color: 'var(--text-muted)' }}> · optional</span>
                    </span>
                    <textarea
                      name="message"
                      value={values.message}
                      onChange={setField}
                      rows={2}
                      placeholder="Anything you'd like us to prepare for?"
                      className={`${inputBase} resize-none`}
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                    />
                  </label>

                  <button type="submit" className="btn-primary w-full justify-center mt-1" disabled={status === 'loading'}>
                    {status === 'loading' ? (
                      <>
                        <Spinner /> Preparing your request…
                      </>
                    ) : (
                      <>
                        Book Live Demo
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <path d="M16 2v4M8 2v4M3 10h18" />
                        </svg>
                      </>
                    )}
                  </button>
                  <p className="text-[11.5px] text-center leading-[1.5]" style={{ color: 'var(--text-muted)' }}>
                    Sends your details to our team on WhatsApp. No spam, ever.
                  </p>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function SuccessState({ values, waUrl, onClose, reduce }) {
  return (
    <motion.div
      className="flex flex-col items-center text-center py-4"
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div
        className="flex items-center justify-center w-16 h-16 rounded-full mb-5"
        style={{ background: 'rgba(var(--gold-rgb), 0.12)', border: '1px solid rgba(var(--gold-rgb), 0.35)' }}
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>
      <h2 className="text-[23px] font-[300] tracking-[-0.02em] mb-2" style={{ color: 'var(--text-primary)' }}>
        You're all set{values.name ? `, ${values.name.split(' ')[0]}` : ''}.
      </h2>
      <p className="text-[14.5px] leading-[1.65] max-w-[340px] mb-6" style={{ color: 'var(--text-secondary)' }}>
        We've opened WhatsApp with your details — just tap send and our team will reach out to schedule your demo.
      </p>
      <p className="text-[13px] leading-[1.6] mb-5" style={{ color: 'var(--text-muted)' }}>
        WhatsApp didn't open?{' '}
        <a href={waUrl} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: 'var(--gold)' }}>
          Send it here
        </a>{' '}
        or call{' '}
        <a href={BOOK_DEMO_HREF} className="underline" style={{ color: 'var(--gold)' }}>
          {BOOK_DEMO_PHONE_DISPLAY}
        </a>
        .
      </p>
      <button type="button" onClick={onClose} className="btn-secondary">Done</button>
    </motion.div>
  )
}

function ErrorState({ waUrl, onRetry }) {
  return (
    <div className="flex flex-col items-center text-center py-6">
      <h2 className="text-[22px] font-[300] tracking-[-0.02em] mb-2" style={{ color: 'var(--text-primary)' }}>
        Something interrupted that.
      </h2>
      <p className="text-[14.5px] leading-[1.65] max-w-[340px] mb-6" style={{ color: 'var(--text-secondary)' }}>
        You can send your request straight to us on WhatsApp, or call{' '}
        <a href={BOOK_DEMO_HREF} className="underline" style={{ color: 'var(--gold)' }}>{BOOK_DEMO_PHONE_DISPLAY}</a>.
      </p>
      <div className="flex items-center gap-3">
        {waUrl && (
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Open WhatsApp</a>
        )}
        <button type="button" onClick={onRetry} className="btn-secondary">Back to form</button>
      </div>
    </div>
  )
}
