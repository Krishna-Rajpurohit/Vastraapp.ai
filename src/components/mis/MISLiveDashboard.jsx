import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { useCountUp } from '../../utilities/useCountUp'
import { usePrefersReducedMotion } from '../../utilities/usePrefersReducedMotion'
import { fmt, SERIES } from './misChartTheme'

const EASE = [0.16, 1, 0.3, 1]

// Scene timing (ms). The question arrives whole (no typing — asking should
// feel effortless), holds while it reads, then the AI thinks; the analytical
// scenes hold long enough to read, then hand off. One full cycle ~18s.
const ASK_HOLD = 1500
const THINK_MS = 520
const PHASE_MS = { kpi: 2600, charts: 3400, insights: 3600, report: 4600 }

const REPORT_STEPS = [
  'Revenue Summary',
  'Sales Analysis',
  'Inventory Status',
  'Customer Insights',
  'AI Recommendations',
]

// Each rotation is a full analysis the AI "runs" — question, thinking beats,
// KPI row, three charts, and an insight set. Cycling them keeps the loop from
// ever feeling repetitive. Figures are realistic Indian textile-trade values.
const DATA = [
  {
    q: 'Which products generated the highest revenue this month?',
    thinking: ['Reading Sales Data', 'Analyzing Inventory', 'Comparing Monthly Trends', 'Generating Business Insights'],
    kpis: [
      { label: 'Revenue', value: 1280000, format: 'inr' },
      { label: 'Orders', value: 1248, format: 'num' },
      { label: 'Customers', value: 386, format: 'num' },
      { label: 'Profit', value: 24, format: 'pct' },
    ],
    line: [820, 910, 960, 1080, 1150, 1280],
    bars: [
      { label: 'Krishna Kurti', value: 342 },
      { label: 'Janvi Saree', value: 286 },
      { label: 'Bhoomika', value: 214 },
      { label: 'Kavya Silk', value: 168 },
    ],
    donut: [
      { label: 'Silk Sarees', value: 44 },
      { label: 'Kurtis', value: 28 },
      { label: 'Party Wear', value: 18 },
      { label: 'Others', value: 10 },
    ],
    insight: {
      headline: 'Revenue increased by 18% this month',
      bestSeller: 'Krishna Classic Kurti',
      topCustomer: 'Janvi Textiles',
      alert: 'Suraj Cotton Shirt — only 18 pieces remaining',
      action: 'Restock within 5 days',
    },
  },
  {
    q: "Compare this month's sales with last month.",
    thinking: ['Reading Sales Data', 'Comparing Monthly Trends', 'Measuring Growth', 'Generating Business Insights'],
    kpis: [
      { label: 'Revenue', value: 1420000, format: 'inr' },
      { label: 'Orders', value: 1386, format: 'num' },
      { label: 'Customers', value: 402, format: 'num' },
      { label: 'Profit', value: 26, format: 'pct' },
    ],
    line: [1010, 1080, 1150, 1240, 1310, 1420],
    bars: [
      { label: 'Kavya Silk', value: 388 },
      { label: 'Anaya Lehenga', value: 305 },
      { label: 'Bhoomika', value: 232 },
      { label: 'Aarav Kurta', value: 176 },
    ],
    donut: [
      { label: 'Bridal', value: 40 },
      { label: 'Sarees', value: 31 },
      { label: 'Kurtas', value: 19 },
      { label: 'Others', value: 10 },
    ],
    insight: {
      headline: 'Sales up 11% versus last month',
      bestSeller: 'Kavya Silk Saree',
      topCustomer: 'Bhoomika Fabrics',
      alert: 'Georgette stock covers only 7 days',
      action: 'Reorder 3,400m this week',
    },
  },
  {
    q: 'Which customers purchased the most?',
    thinking: ['Evaluating Customer Behaviour', 'Ranking Buyer Value', 'Scoring Loyalty', 'Generating Business Insights'],
    kpis: [
      { label: 'Revenue', value: 940000, format: 'inr' },
      { label: 'Orders', value: 512, format: 'num' },
      { label: 'Repeat', value: 64, format: 'pct' },
      { label: 'Profit', value: 22, format: 'pct' },
    ],
    line: [560, 640, 700, 760, 850, 940],
    bars: [
      { label: 'Janvi House', value: 410 },
      { label: 'Krishna Tex', value: 356 },
      { label: 'Suraj Ent.', value: 268 },
      { label: 'Aarav Gar.', value: 190 },
    ],
    donut: [
      { label: 'Wholesale', value: 52 },
      { label: 'Retail', value: 27 },
      { label: 'Export', value: 14 },
      { label: 'Others', value: 7 },
    ],
    insight: {
      headline: 'Top 10 buyers drive 38% of revenue',
      bestSeller: 'Anaya Wedding Lehenga',
      topCustomer: 'Janvi Fashion House',
      alert: 'Aarav Linen Kurta — only 22 pieces left',
      action: 'Restock before festive demand',
    },
  },
  {
    q: 'Which products require restocking?',
    thinking: ['Checking Inventory', 'Projecting Stock Cover', 'Scanning Fast Movers', 'Building Reorder Plan'],
    kpis: [
      { label: 'Revenue', value: 1110000, format: 'inr' },
      { label: 'Orders', value: 1090, format: 'num' },
      { label: 'Customers', value: 350, format: 'num' },
      { label: 'Profit', value: 21, format: 'pct' },
    ],
    line: [980, 1005, 1040, 1060, 1085, 1110],
    bars: [
      { label: 'Cotton', value: 320 },
      { label: 'Georgette', value: 264 },
      { label: 'Chiffon', value: 188 },
      { label: 'Rayon', value: 132 },
    ],
    donut: [
      { label: 'In Stock', value: 58 },
      { label: 'Low', value: 24 },
      { label: 'Critical', value: 12 },
      { label: 'Out', value: 6 },
    ],
    insight: {
      headline: 'Revenue steady, margin improving',
      bestSeller: 'Bhoomika Designer Saree',
      topCustomer: 'Suraj Enterprises',
      alert: 'Chiffon stock covers only 12 days',
      action: 'Reorder 2,100m within 5 days',
    },
  },
]

// A self-running, forever-looping AI Business Intelligence workspace — the
// live replacement for the old demo-video placeholder. It runs the full
// story (ask → think → KPIs → charts → insights → report → reset) inside one
// floating glass window, starting when it scrolls into view. No controls, no
// video: every pixel is HTML/CSS/Framer Motion.
export default function MISLiveDashboard() {
  const reduced = usePrefersReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-80px' })

  const [rot, setRot] = useState(0)
  const [phase, setPhase] = useState('ask') // ask → think → kpi → charts → insights → report
  const [think, setThink] = useState(0)

  const data = DATA[rot % DATA.length]
  const question = data.q

  // Reduced motion: skip the loop, show a settled dashboard (counts snap).
  useEffect(() => {
    if (reduced) setPhase('kpi')
  }, [reduced])

  // Scene 1 — the question surfaces whole and holds while it reads.
  useEffect(() => {
    if (!inView || reduced || phase !== 'ask') return undefined
    const t = setTimeout(() => setPhase('think'), ASK_HOLD)
    return () => clearTimeout(t)
  }, [inView, reduced, phase])

  // Scene 2 — the AI thinks through its status beats.
  useEffect(() => {
    if (!inView || reduced || phase !== 'think') return undefined
    if (think >= data.thinking.length - 1) {
      const t = setTimeout(() => setPhase('kpi'), THINK_MS + 120)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setThink(s => s + 1), THINK_MS)
    return () => clearTimeout(t)
  }, [inView, reduced, phase, think, data.thinking.length])

  // Scenes 3–6 auto-advance; Scene 7 resets to the next analysis.
  useEffect(() => {
    if (!inView || reduced || !PHASE_MS[phase]) return undefined
    const t = setTimeout(() => {
      if (phase === 'report') {
        setRot(r => r + 1)
        setThink(0)
        setPhase('ask')
      } else {
        setPhase({ kpi: 'charts', charts: 'insights', insights: 'report' }[phase])
      }
    }, PHASE_MS[phase])
    return () => clearTimeout(t)
  }, [inView, reduced, phase])

  const analysing = phase !== 'ask' && phase !== 'think'
  const bodyKey = phase === 'ask' || phase === 'think' ? 'load' : phase

  return (
    <div ref={ref} className="mis-live-frame w-full" role="img" aria-label="Live demonstration of the AI MIS Assistant analysing sample business data">
      <div className="mis-live-surface relative w-full p-4 sm:p-5" style={{ background: 'var(--bg-glass)', backdropFilter: 'blur(20px) saturate(160%)', WebkitBackdropFilter: 'blur(20px) saturate(160%)' }}>
        <div className="glass-reflection-sweep" aria-hidden="true" />
        {/* Interior studio light — breathing radial + ambient edge lighting,
            lighting the software window itself rather than the page */}
        <div className="misx-inner-light" aria-hidden="true" />

        {/* Window title bar */}
        <div className="relative flex items-center justify-between mb-3.5" aria-hidden="true">
          <div className="flex items-center gap-2.5">
            <span className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(21, 153, 206,0.5)' }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(21, 153, 206,0.3)' }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'rgba(21, 153, 206,0.18)' }} />
            </span>
            <span className="text-[11px] font-semibold tracking-[0.16em] uppercase" style={{ color: 'var(--text-muted)' }}>
              Vastra AI · MIS
            </span>
          </div>
          <span className="flex items-center gap-1.5">
            <span className="active-dot w-1.5 h-1.5 rounded-full" style={{ background: 'var(--gold)' }} />
            <span className="text-[10px] tracking-[0.14em] uppercase" style={{ color: 'var(--gold)' }}>Live</span>
          </span>
        </div>

        {/* Persistent prompt bar — the focal point: the question surfaces
            whole, a soft pulse travels the bar while the AI reads it, and
            "Analysed" settles in before the dashboard responds */}
        <div
          className="misx-ask-bar relative rounded-xl px-3.5 py-2.5 mb-3.5 flex items-center gap-2.5 overflow-hidden"
          data-active={phase === 'ask' || phase === 'think' ? 'true' : undefined}
          aria-hidden="true"
        >
          {phase === 'think' && <span className="misx-bar-pulse" />}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative flex-shrink-0">
            <path d="M12 3l1.7 4.6L18 9.3l-4.3 1.7L12 15.6l-1.7-4.6L6 9.3l4.3-1.7z" />
          </svg>
          <div className="relative flex-1 min-w-0 text-[12.5px] leading-snug" style={{ color: 'var(--text-primary)' }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={question}
                className="block truncate"
                initial={{ opacity: 0, y: 5, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(4px)', transition: { duration: 0.3, ease: EASE } }}
                transition={{ duration: 0.65, ease: EASE }}
              >
                {question}
              </motion.span>
            </AnimatePresence>
          </div>
          {phase === 'think' && <ThinkingTag message={data.thinking[think]} />}
          {analysing && (
            <motion.span
              className="relative hidden sm:flex items-center gap-1.5 text-[10.5px] tracking-[0.1em] uppercase flex-shrink-0"
              style={{ color: 'var(--misx-good)' }}
              initial={{ opacity: 0, x: 6, filter: 'blur(3px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M8 12.5l2.6 2.6L16 9.5" />
              </svg>
              Analysed
            </motion.span>
          )}
        </div>

        {/* Scene body — fixed height so scene swaps never shift the layout */}
        <div className="relative h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={bodyKey}
              className="absolute inset-0"
              initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(5px)', transition: { duration: 0.3, ease: EASE } }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              {bodyKey === 'load' && <Skeleton />}
              {bodyKey === 'kpi' && <KpiGrid kpis={data.kpis} />}
              {bodyKey === 'charts' && <ChartsScene data={data} />}
              {bodyKey === 'insights' && <InsightsScene insight={data.insight} />}
              {bodyKey === 'report' && <ReportScene reduced={reduced} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mis-border-ring" aria-hidden="true" />
    </div>
  )
}

// ── Prompt-bar thinking indicator ──────────────────────────────
function ThinkingTag({ message }) {
  return (
    <span className="flex items-center gap-2 flex-shrink-0 text-[11px]" style={{ color: 'var(--gold)' }}>
      <span className="hidden sm:inline max-w-[130px] truncate">{message}</span>
      <span className="flex gap-1">
        {[0, 1, 2].map(i => (
          <motion.span
            key={i}
            className="w-1 h-1 rounded-full"
            style={{ background: 'var(--gold)' }}
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: i * 0.18 }}
          />
        ))}
      </span>
    </span>
  )
}

// ── Scene 1/2 backdrop: shimmering skeleton ────────────────────
function Skeleton() {
  return (
    <div className="h-full flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="misx-card p-3">
            <div className="misx-skel h-2.5 w-2/3 mb-2.5" />
            <div className="misx-skel h-5 w-1/2" />
          </div>
        ))}
      </div>
      <div className="misx-card p-3 flex-1">
        <div className="misx-skel h-2.5 w-1/3 mb-3" />
        <div className="misx-skel h-full max-h-[110px] w-full" />
      </div>
    </div>
  )
}

// ── Scene 3: KPI cards counting up from zero ───────────────────
function KpiGrid({ kpis }) {
  return (
    <div className="grid grid-cols-2 grid-rows-2 gap-3 h-full">
      {kpis.map((kpi, i) => (
        <motion.div
          key={kpi.label}
          className="misx-card p-3.5 flex flex-col justify-center"
          initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.38, ease: EASE, delay: i * 0.07 }}
        >
          <span className="text-[10px] font-semibold tracking-[0.12em] uppercase mb-1.5" style={{ color: 'var(--text-muted)' }}>
            {kpi.label}
          </span>
          <KpiValue kpi={kpi} />
        </motion.div>
      ))}
    </div>
  )
}

function KpiValue({ kpi }) {
  const value = useCountUp(kpi.value, { duration: 1.4 })
  return (
    <span className="text-[22px] sm:text-[24px] font-[680] tracking-[-0.02em] leading-none" style={{ color: 'var(--text-primary)' }}>
      {fmt(kpi.format, value)}
    </span>
  )
}

// ── Scene 4: charts drawing themselves ─────────────────────────
function ChartsScene({ data }) {
  return (
    <div className="grid gap-3 h-full" style={{ gridTemplateRows: '1fr auto' }}>
      <div className="misx-card p-3 flex flex-col min-h-0">
        <span className="text-[10.5px] font-semibold tracking-[0.1em] uppercase mb-2" style={{ color: 'var(--text-muted)' }}>
          Revenue Trend · Jan–Jun
        </span>
        <div className="flex-1 min-h-0">
          <MiniArea values={data.line} />
        </div>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div className="misx-card p-3">
          <span className="text-[10.5px] font-semibold tracking-[0.1em] uppercase mb-2 block" style={{ color: 'var(--text-muted)' }}>
            Top Products
          </span>
          <MiniBars items={data.bars} />
        </div>
        <div className="misx-card p-3 flex flex-col items-center">
          <span className="text-[10.5px] font-semibold tracking-[0.1em] uppercase mb-1 self-start" style={{ color: 'var(--text-muted)' }}>
            Mix
          </span>
          <MiniDonut slices={data.donut} />
        </div>
      </div>
    </div>
  )
}

function MiniArea({ values }) {
  const W = 300, H = 96, P = 6
  const min = Math.min(...values)
  const max = Math.max(...values)
  const nx = i => (i / (values.length - 1)) * (W - 2 * P) + P
  const ny = v => H - P - ((v - min) / (max - min || 1)) * (H - 2 * P - 8)
  const pts = values.map((v, i) => [nx(i), ny(v)])
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L${(W - P).toFixed(1)},${H - P} L${P},${H - P} Z`
  const [ex, ey] = pts[pts.length - 1]

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="miniAreaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--misx-s1)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--misx-s1)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map(f => (
        <line key={f} x1={P} x2={W - P} y1={H * f} y2={H * f} stroke="var(--misx-grid)" strokeWidth="1" />
      ))}
      <motion.path
        d={area}
        fill="url(#miniAreaFill)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.9, ease: EASE }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--misx-s1)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, ease: EASE }}
      />
      <motion.circle
        cx={ex}
        cy={ey}
        r="3.4"
        fill="var(--misx-s1)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.3 }}
      />
      <motion.circle
        cx={ex}
        cy={ey}
        r="3.4"
        fill="none"
        stroke="var(--misx-s1)"
        strokeWidth="1.5"
        initial={{ opacity: 0 }}
        animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
        transition={{ delay: 1.4, duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
        style={{ transformOrigin: `${ex}px ${ey}px` }}
      />
    </svg>
  )
}

function MiniBars({ items }) {
  const max = Math.max(...items.map(b => b.value))
  return (
    <div className="flex items-end justify-between gap-2 h-[74px]">
      {items.map((b, i) => (
        <div key={b.label} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 min-w-0">
          <motion.div
            className="w-full rounded-t-[4px] max-w-[26px]"
            style={{ background: SERIES[i % SERIES.length] }}
            initial={{ height: 0 }}
            animate={{ height: `${(b.value / max) * 100}%` }}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.1 }}
          />
          <span className="text-[8.5px] tracking-tight truncate w-full text-center" style={{ color: 'var(--text-muted)' }}>
            {b.label}
          </span>
        </div>
      ))}
    </div>
  )
}

function MiniDonut({ slices }) {
  const SIZE = 88, C = SIZE / 2, R = 32, STROKE = 12, PAD = 3
  const total = slices.reduce((a, s) => a + s.value, 0)
  const top = Math.max(...slices.map(s => s.value))
  let angle = -90
  const arcs = slices.map((s, i) => {
    const sweep = (s.value / total) * 360
    const a0 = angle + PAD / 2
    const a1 = angle + sweep - PAD / 2
    angle += sweep
    return { i, a0, a1 }
  })
  const pt = (a, r) => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)]
  const arcPath = ({ a0, a1 }) => {
    const [x0, y0] = pt(a0, R)
    const [x1, y1] = pt(a1, R)
    return `M${x0.toFixed(2)},${y0.toFixed(2)}A${R},${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`
  }
  return (
    <div className="relative flex-1 flex items-center justify-center">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-[88px] h-[88px]">
        {arcs.map(a => (
          <motion.path
            key={a.i}
            d={arcPath(a)}
            fill="none"
            stroke={SERIES[a.i % SERIES.length]}
            strokeWidth={STROKE}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: EASE, delay: a.i * 0.16 }}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-[15px] font-[680] tracking-[-0.02em]" style={{ color: 'var(--text-primary)' }}>
          {top}%
        </span>
        <span className="text-[8px] tracking-[0.12em] uppercase" style={{ color: 'var(--text-muted)' }}>Top</span>
      </div>
    </div>
  )
}

// ── Scene 5: AI insights, staggered ────────────────────────────
function InsightsScene({ insight }) {
  const rows = [
    { k: 'Best Seller', v: insight.bestSeller },
    { k: 'Top Customer', v: insight.topCustomer },
  ]
  return (
    <motion.div
      className="h-full flex flex-col gap-2.5"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.14 } } }}
    >
      <Insight>
        <div className="misx-card p-3.5 flex items-center gap-2.5" style={{ borderLeft: '2px solid var(--misx-good)' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--misx-good)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
            <path d="M23 6l-9.5 9.5-5-5L1 18" /><path d="M17 6h6v6" />
          </svg>
          <span className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>{insight.headline}</span>
        </div>
      </Insight>

      <div className="grid grid-cols-2 gap-2.5">
        {rows.map(r => (
          <Insight key={r.k}>
            <div className="misx-card p-3">
              <span className="text-[9.5px] font-semibold tracking-[0.12em] uppercase block mb-1" style={{ color: 'var(--gold)' }}>{r.k}</span>
              <span className="text-[12.5px] font-medium leading-tight block" style={{ color: 'var(--text-primary)' }}>{r.v}</span>
            </div>
          </Insight>
        ))}
      </div>

      <Insight>
        <div className="misx-card p-3 flex items-start gap-2.5" style={{ background: 'color-mix(in srgb, var(--misx-warn) 8%, transparent)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--misx-warn)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5">
            <path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L14.7 3.9a2 2 0 00-3.4 0z" /><path d="M12 9v4M12 17h.01" />
          </svg>
          <div>
            <span className="text-[9.5px] font-semibold tracking-[0.12em] uppercase block mb-0.5" style={{ color: 'var(--misx-warn)' }}>Inventory Alert</span>
            <span className="text-[12px] leading-snug" style={{ color: 'var(--text-secondary)' }}>{insight.alert}</span>
          </div>
        </div>
      </Insight>

      <Insight>
        <div className="misx-card p-3" style={{ borderLeft: '2px solid var(--gold)' }}>
          <span className="text-[9.5px] font-semibold tracking-[0.12em] uppercase block mb-0.5" style={{ color: 'var(--gold)' }}>Recommended Action</span>
          <span className="text-[12.5px] leading-snug" style={{ color: 'var(--text-primary)' }}>{insight.action}</span>
        </div>
      </Insight>
    </motion.div>
  )
}

function Insight({ children }) {
  return (
    <motion.div variants={{ hidden: { opacity: 0, y: 12, filter: 'blur(4px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } } }}>
      {children}
    </motion.div>
  )
}

// ── Scene 6: report compiling to 100% ──────────────────────────
function ReportScene({ reduced }) {
  const [step, setStep] = useState(0)
  const done = step >= REPORT_STEPS.length

  useEffect(() => {
    if (reduced) { setStep(REPORT_STEPS.length); return undefined }
    if (done) return undefined
    const t = setTimeout(() => setStep(s => s + 1), step === 0 ? 550 : 460)
    return () => clearTimeout(t)
  }, [step, done, reduced])

  const pct = useCountUp((step / REPORT_STEPS.length) * 100, { duration: 0.45 })

  return (
    <div className="misx-card h-full p-4 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.16em] uppercase block mb-1" style={{ color: 'var(--gold)' }}>AI Report Generation</span>
          <span className="text-[15px] font-[600] tracking-[-0.01em]" style={{ color: 'var(--text-primary)' }}>Monthly MIS Report</span>
        </div>
        <ReportRing pct={pct} />
      </div>

      <ul className="flex-1 flex flex-col justify-center gap-1">
        {REPORT_STEPS.map((label, i) => (
          <motion.li
            key={label}
            className="flex items-center gap-2.5 py-0.5"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.06, duration: 0.4, ease: EASE }}
          >
            <span
              className="flex items-center justify-center w-[18px] h-[18px] rounded-full flex-shrink-0"
              style={{
                background: step > i ? 'color-mix(in srgb, var(--misx-good) 14%, transparent)' : 'transparent',
                border: step > i ? '1px solid color-mix(in srgb, var(--misx-good) 45%, transparent)' : '1px solid var(--border)',
                transition: 'background 300ms ease, border-color 300ms ease',
              }}
            >
              {step > i && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--misx-good)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                  <motion.path d="M4 12.5l5 5L20 6.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
                </svg>
              )}
            </span>
            <span className="text-[12.5px]" style={{ color: step > i ? 'var(--text-primary)' : 'var(--text-muted)', transition: 'color 300ms ease' }}>
              {label}
            </span>
          </motion.li>
        ))}
      </ul>

      <div className="min-h-[30px] mt-2">
        <AnimatePresence>
          {done && (
            <motion.div
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
              style={{ background: 'color-mix(in srgb, var(--misx-good) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--misx-good) 35%, transparent)' }}
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.2, duration: 0.5, ease: EASE }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--misx-good)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M8 12.5l2.6 2.6L16 9.5" />
              </svg>
              <span className="text-[11.5px] font-semibold" style={{ color: 'var(--misx-good)' }}>Report Generated Successfully</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function ReportRing({ pct }) {
  const R = 22
  const C = 2 * Math.PI * R
  return (
    <div className="relative w-[58px] h-[58px] flex-shrink-0">
      <svg width="58" height="58" viewBox="0 0 58 58" className="-rotate-90">
        <circle cx="29" cy="29" r={R} fill="none" stroke="var(--border-subtle)" strokeWidth="4" />
        <circle cx="29" cy="29" r={R} fill="none" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[12px] font-[680] tracking-[-0.02em]" style={{ color: 'var(--text-primary)' }}>
        {Math.round(pct)}%
      </span>
    </div>
  )
}
