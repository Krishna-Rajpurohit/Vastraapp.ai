import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AIEmployeeTitle from '../components/AIEmployeeTitle'
import BookDemoButton from '../components/booking/BookDemoButton'
import { ConnectionFlow, EASE, IconChip, Stage, VIEWPORT, fadeUp, stagger } from '../components/mcp/MCPParts'
import { MCP_PHONE_DISPLAY, MCP_PHONE_HREF } from '../content/contact'

// VastraApp MCP — the seventh AI Workforce feature, one screen like AI Image
// Search: visual composition left (chat + insights + connection), content
// right. Example questions on the right drive the chat on the left.
// /vastraapp-mcp redirects here.

const BENEFITS = [
  { icon: 'link', title: 'Easy Connection', body: 'Connect your VastraApp account through MCP.' },
  { icon: 'chat', title: 'Ask in Simple Words', body: 'Ask questions naturally inside your AI assistant.' },
  { icon: 'chart', title: 'Quick Business Insights', body: 'Sales orders, design stock and customer information.' },
]

// Illustrative answers — sample values only, no backend.
const QUESTIONS = [
  { q: 'How many sales orders did we receive today?', a: { text: 'You received 12 sales orders today.', rows: [['Orders', '12'], ['Total pieces', '3,100']] } },
  { q: 'How much design stock is left?', a: { text: 'Available design stock:', rows: [['In stock', '7,600 pcs']] } },
  {
    q: 'Who are our top customers this week?',
    a: { text: 'Top customers this week, by pieces ordered:', rows: [['Customer A', '1,240 pcs'], ['Customer B', '980 pcs'], ['Customer C', '760 pcs']] },
  },
]

const STATS = [['12', 'Sales orders'], ['7,600', 'Available stock'], ['3,100', 'Pieces ordered']]
const TOP_CUSTOMERS = [['Customer A', 1240], ['Customer B', 980], ['Customer C', 760]]

function Bubble({ from, text, rows }) {
  const user = from === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className={`flex ${user ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`${user ? 'mcp-bubble-user rounded-br-md' : 'mcp-bubble-ai rounded-bl-md'} rounded-2xl px-3.5 py-2.5 max-w-[88%] text-left text-[13px] leading-[1.5]`}>
        <p className="m-0">{text}</p>
        {rows && (
          <dl className="mt-1.5 m-0 grid grid-cols-[auto_auto] gap-x-6 gap-y-0.5">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt style={{ color: 'var(--text-secondary)' }}>{k}</dt>
                <dd className="m-0 font-semibold text-right">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </motion.div>
  )
}

export default function MCPSection() {
  const [active, setActive] = useState(0)
  const [typing, setTyping] = useState(false)
  const timer = useRef()

  const ask = i => {
    clearTimeout(timer.current)
    setActive(i)
    setTyping(true)
    timer.current = setTimeout(() => setTyping(false), 650)
  }

  const { q, a } = QUESTIONS[active]
  const max = TOP_CUSTOMERS[0][1]

  return (
    <section id="vastraapp-mcp" className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="ambient-sweep" />
        <div className="hero-vignette" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 xl:pr-36 pt-20 pb-16 lg:pt-24 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[52fr_48fr] gap-10 xl:gap-14 items-center">
          {/* RIGHT (lg) — content; first in the DOM so mobile reads it first */}
          <motion.div className="flex flex-col items-start lg:order-2" variants={stagger} initial="hidden" whileInView="visible" viewport={VIEWPORT}>
            <motion.div variants={fadeUp} className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full active-dot" style={{ background: 'var(--brand-orange)' }} />
              <span className="text-[12px] font-medium tracking-[0.16em] uppercase" style={{ color: 'var(--gold)' }}>New Feature</span>
            </motion.div>
            <AIEmployeeTitle as="h2" line1="VastraApp" gold="MCP" className="mb-3" />
            <motion.p variants={fadeUp} className="text-[12px] font-medium tracking-[0.12em] uppercase mb-2" style={{ color: 'var(--text-muted)' }}>
              Your Textile Business. Your Data. Your AI.
            </motion.p>
            <motion.p variants={fadeUp} className="text-[20px] sm:text-[22px] font-[350] tracking-[-0.02em] leading-snug mb-2" style={{ color: 'var(--text-primary)' }}>
              Your Business Insights, Now in ChatGPT and Claude.
            </motion.p>
            <motion.p variants={fadeUp} className="text-[14.5px] leading-[1.65] mb-4 max-w-[540px]" style={{ color: 'var(--text-secondary)' }}>
              MCP links your VastraApp business data with ChatGPT or Claude, so
              you can ask about orders, stock and customers right inside your AI chat.
            </motion.p>

            <motion.ul variants={fadeUp} className="list-none p-0 m-0 mb-4 grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
              {BENEFITS.map(b => (
                <li key={b.title} className="de-card rounded-xl p-3">
                  <span className="flex items-center gap-2 mb-1">
                    <IconChip name={b.icon} size="w-7 h-7" iconSize={14} />
                    <span className="text-[11px] font-semibold tracking-[0.08em] uppercase leading-tight" style={{ color: 'var(--text-primary)' }}>{b.title}</span>
                  </span>
                  <span className="block text-[12.5px] leading-[1.5]" style={{ color: 'var(--text-secondary)' }}>{b.body}</span>
                </li>
              ))}
            </motion.ul>

            <motion.p variants={fadeUp} className="text-[11px] font-semibold tracking-[0.12em] uppercase mb-2" style={{ color: 'var(--text-muted)' }}>
              Try asking
            </motion.p>
            <motion.ul variants={fadeUp} className="list-none p-0 m-0 mb-5 flex flex-col gap-1.5 w-full">
              {QUESTIONS.map((item, i) => (
                <li key={item.q}>
                  <button
                    type="button"
                    onClick={() => ask(i)}
                    aria-pressed={i === active}
                    className="de-card w-full rounded-lg px-3.5 py-2 flex items-center gap-2.5 text-left text-[13.5px] font-medium"
                    style={{ color: 'var(--text-primary)', borderColor: i === active ? 'rgba(var(--gold-rgb), 0.45)' : undefined }}
                  >
                    <span className="flex-1">“{item.q}”</span>
                    <span aria-hidden="true" style={{ color: 'var(--gold)' }}>→</span>
                  </button>
                </li>
              ))}
            </motion.ul>

            <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <BookDemoButton className="btn-primary justify-center" />
              <a href={MCP_PHONE_HREF} className="text-[14px] font-medium" style={{ color: 'var(--gold)' }}>
                Call us · {MCP_PHONE_DISPLAY}
              </a>
            </motion.div>
          </motion.div>

          {/* LEFT (lg) — one composition: chat + insights + connection */}
          <Stage className="lg:order-1">
            <div className="flex flex-col gap-4">
              {/* Chat */}
              <div className="glass rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <div className="flex items-center justify-between gap-2 px-4 py-2.5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full active-dot" style={{ background: 'var(--brand-green)' }} aria-hidden="true" />
                    <span className="text-[12.5px] font-medium" style={{ color: 'var(--text-primary)' }}>ChatGPT / Claude · connected to VastraApp</span>
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.12em] uppercase px-2 py-0.5 rounded-full" style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                    Sample data
                  </span>
                </div>
                <div className="flex flex-col justify-end gap-2.5 p-4 h-[184px]" aria-live="polite">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <Bubble key={`q${active}`} from="user" text={q} />
                    {typing ? (
                      <motion.div key="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-start">
                        <span className="mcp-bubble-ai rounded-2xl rounded-bl-md px-3.5 py-2 text-[13px]" aria-label="Assistant is typing">•••</span>
                      </motion.div>
                    ) : (
                      <Bubble key={`a${active}`} from="ai" {...a} />
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Insights */}
              <div className="grid grid-cols-[auto_1fr] gap-3">
                <div className="grid grid-cols-1 gap-2">
                  {STATS.map(([v, l]) => (
                    <div key={l} className="de-card rounded-xl px-3 py-1.5 flex items-baseline justify-between gap-3 min-w-[150px]">
                      <span className="text-[10.5px]" style={{ color: 'var(--text-muted)' }}>{l}</span>
                      <span className="text-[15px] font-[650] tabular-nums" style={{ color: 'var(--gold)' }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div className="de-card rounded-xl px-3.5 py-2.5">
                  <p className="text-[10.5px] font-semibold tracking-[0.12em] uppercase mb-2" style={{ color: 'var(--text-muted)' }}>Top customers</p>
                  <ul className="list-none p-0 m-0 flex flex-col gap-1.5">
                    {TOP_CUSTOMERS.map(([name, pcs], i) => (
                      <li key={name} className="grid grid-cols-[70px_1fr_auto] items-center gap-2 text-[11.5px]">
                        <span style={{ color: 'var(--text-secondary)' }}>{name}</span>
                        <span className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(var(--gold-rgb), 0.08)' }}>
                          <motion.span
                            className="block h-full rounded-full"
                            style={{ background: 'linear-gradient(90deg, var(--gold), var(--gold-bright))' }}
                            initial={{ width: 0 }}
                            whileInView={{ width: `${(pcs / max) * 100}%` }}
                            viewport={VIEWPORT}
                            transition={{ duration: 1.1, delay: 0.4 + i * 0.15, ease: EASE }}
                          />
                        </span>
                        <span className="font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>{pcs.toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Connection */}
              <div className="pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <ConnectionFlow />
              </div>
              <p className="m-0 text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
                Illustration with sample data, not live business data.
              </p>
            </div>
          </Stage>
        </div>
      </div>
    </section>
  )
}
