import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SalesOrderForm from './SalesOrderForm'
import DocumentCascade from './DocumentCascade'
import SuccessStack from './SuccessStack'
import { BACKGROUND_NOTIFICATIONS } from './experienceScript'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'

// RIGHT panel — ERP Workspace. Dormant record cards (skeleton slots with a
// slow sheen) until the AI's memory chips stream in (`absorbing`, soft gold
// glow); then the window swaps to a completely empty Sales Order that the
// AI cursor fills field by field (`filling`); finally the automation
// sequence (`cascading`) chains the remaining documents one after another.
const OrderIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <path d="M14 2v6h6M9 13h6M9 17h6" />
  </svg>
)

const InvoiceIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 2v20l2.5-1.5L9 22l2.5-1.5L14 22l2.5-1.5L19 22V2l-2.5 1.5L14 2l-2.5 1.5L9 2 6.5 3.5z" />
    <path d="M8 8h8M8 12h8M8 16h5" />
  </svg>
)

const CustomerIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

// One quiet toast at a time in the window's corner while the AI operates —
// paced far apart, small and low-contrast, so it reads as the ERP's
// background machinery working and never pulls the eye from the main show.
const NOTIFY_FIRST_MS = 1200
const NOTIFY_EVERY_MS = 1600
const NOTIFY_VISIBLE_MS = 1200

function NotificationTicker({ active }) {
  const reduced = usePrefersReducedMotion()
  const [current, setCurrent] = useState(null)

  useEffect(() => {
    if (!active || reduced) {
      // Deactivation mid-toast must not strand a notification on screen.
      setCurrent(null)
      return undefined
    }
    const timers = []
    BACKGROUND_NOTIFICATIONS.forEach((_, i) => {
      const at = NOTIFY_FIRST_MS + i * NOTIFY_EVERY_MS
      timers.push(setTimeout(() => setCurrent(i), at))
      timers.push(
        setTimeout(() => setCurrent(c => (c === i ? null : c)), at + NOTIFY_VISIBLE_MS)
      )
    })
    return () => timers.forEach(clearTimeout)
  }, [active, reduced])

  return (
    <div
      className="absolute bottom-3 right-3 pointer-events-none"
      style={{ zIndex: 20 }}
      aria-live="polite"
    >
      <AnimatePresence>
        {current !== null && (
          <motion.div
            key={current}
            className="flex items-center gap-2 pl-2.5 pr-3 py-2 rounded-xl"
            style={{
              background: 'var(--bg-glass)',
              backdropFilter: 'blur(16px) saturate(150%)',
              WebkitBackdropFilter: 'blur(16px) saturate(150%)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-md)',
            }}
            initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{
              opacity: 0,
              y: -6,
              filter: 'blur(4px)',
              transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <span
              className="flex items-center justify-center w-[15px] h-[15px] rounded-full flex-shrink-0"
              style={{
                background: 'rgba(74, 222, 128, 0.12)',
                border: '1px solid rgba(74, 222, 128, 0.3)',
              }}
              aria-hidden="true"
            >
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            <span className="text-[10.5px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              {BACKGROUND_NOTIFICATIONS[current]}
            </span>
            <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
              auto
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const RECORDS = [
  {
    title: 'Sales Order',
    Icon: OrderIcon,
    fields: ['Customer', 'Product', 'Quantity', 'Sizes', 'Rate', 'Delivery Date'],
  },
  {
    title: 'Invoice',
    Icon: InvoiceIcon,
    fields: ['Invoice No', 'Amount', 'GST', 'Due Date'],
  },
  {
    title: 'Customer Record',
    Icon: CustomerIcon,
    fields: ['Business Name', 'City', 'Contact', 'GSTIN'],
  },
]

function RecordCard({ title, Icon, fields }) {
  return (
    <div
      className="rounded-2xl p-4 sm:p-5"
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <span
          className="flex-shrink-0 flex items-center justify-center w-[30px] h-[30px] rounded-lg"
          aria-hidden="true"
          style={{
            background: 'rgba(var(--gold-rgb), 0.09)',
            border: '1px solid var(--border)',
            color: 'var(--gold)',
          }}
        >
          <Icon />
        </span>
        <h3
          className="text-[13px] font-semibold tracking-[-0.01em]"
          style={{ color: 'var(--text-primary)' }}
        >
          {title}
        </h3>
        <span
          className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium"
          style={{
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <span
            className="w-1 h-1 rounded-full"
            aria-hidden="true"
            style={{ background: 'var(--text-muted)' }}
          />
          Waiting
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mt-4">
        {fields.map(label => (
          <div
            key={label}
            className="rounded-xl px-3 py-2.5"
            style={{
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <p
              className="text-[9.5px] font-semibold tracking-[0.14em] uppercase mb-1.5"
              style={{ color: 'var(--text-muted)' }}
            >
              {label}
            </p>
            <span className="dex-slot w-3/5" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ERPWorkspace({
  absorbing = false,
  filling = false,
  cascading = false,
  success = false,
  done = false,
  onFilled,
  onCascadeDone,
  onInspect,
}) {
  const chip = done
    ? { label: 'Updated', color: '#4ADE80', bg: 'rgba(74, 222, 128, 0.08)', border: 'rgba(74, 222, 128, 0.2)' }
    : filling
      ? { label: 'AI Operating', color: 'var(--gold)', bg: 'rgba(var(--gold-rgb), 0.08)', border: 'var(--border)' }
      : absorbing
        ? { label: 'Receiving…', color: 'var(--gold)', bg: 'rgba(var(--gold-rgb), 0.08)', border: 'var(--border)' }
        : { label: 'Standing By', color: 'var(--text-muted)', bg: 'transparent', border: 'var(--border-subtle)' }

  return (
    <div
      className="dex-panel relative h-full flex flex-col overflow-hidden"
      aria-label="ERP workspace panel"
    >
      {/* Occasional glass reflection drifting across the window */}
      <div className="glass-reflection-sweep" aria-hidden="true" />

      {/* Arrival glow while the AI's memory streams in */}
      <motion.div
        className="absolute inset-0 rounded-[24px] pointer-events-none"
        style={{
          border: '1px solid rgba(var(--gold-rgb), 0.4)',
          boxShadow:
            '0 0 44px rgba(var(--gold-rgb), 0.16), inset 0 0 30px rgba(var(--gold-rgb), 0.05)',
          zIndex: 1,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: absorbing ? 1 : 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        aria-hidden="true"
      />
      {/* Window chrome */}
      <div
        className="flex items-center gap-2 px-4 h-11 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(224, 101, 95, 0.75)' }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(233, 185, 77, 0.75)' }} />
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(95, 194, 109, 0.75)' }} />
        </span>
        <span
          className="ml-2 text-[11.5px] font-medium tracking-wide truncate"
          style={{ color: 'var(--text-muted)' }}
        >
          Vastra ERP — Live Workspace
        </span>
        <span
          className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0 text-[10px] font-medium"
          style={{
            border: `1px solid ${chip.border}`,
            background: chip.bg,
            color: chip.color,
            transition: 'color 400ms ease, background 400ms ease, border-color 400ms ease',
          }}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full${done ? '' : ' active-dot'}`}
            aria-hidden="true"
            style={{ background: chip.color, transition: 'background 400ms ease' }}
          />
          {chip.label}
        </span>
      </div>

      {/* Dormant records → the Sales Order the AI operates → the cascade */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <SuccessStack onInspect={onInspect} />
            </motion.div>
          ) : cascading ? (
            <motion.div
              key="cascade"
              initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{
                opacity: 0,
                filter: 'blur(6px)',
                transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
              }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <DocumentCascade onDone={onCascadeDone} />
            </motion.div>
          ) : filling ? (
            <motion.div
              key="sales-order"
              initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{
                opacity: 0,
                filter: 'blur(6px)',
                transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
              }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <SalesOrderForm onAllDone={onFilled} />
            </motion.div>
          ) : (
            <motion.div
              key="dormant"
              className="flex flex-col gap-4"
              exit={{
                opacity: 0,
                filter: 'blur(6px)',
                transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
              }}
            >
              {RECORDS.map(record => (
                <RecordCard key={record.title} {...record} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Background machinery — subtle corner notifications while the AI
          operates (from filling through the cascade) */}
      <NotificationTicker active={filling && !done} />
    </div>
  )
}
