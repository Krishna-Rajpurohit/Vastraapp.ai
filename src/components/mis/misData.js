// The MIS experience's entire "business brain": 20 askable questions, each
// with its own KPI row, chart pair, AI explanation, and projected outcome.
// All figures are realistic Indian textile-trade numbers (₹ values are raw
// rupees — formatters render L/Cr). Chart `type` must match a component in
// ./charts; `chartId` on a KPI links its hover to that chart's card.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']

export const THINKING_MESSAGES = {
  default: ['Analyzing Sales…', 'Connecting Revenue Signals…', 'Generating Business Insights…'],
}

export const QUESTIONS = [
  // ── 1 ──────────────────────────────────────────────
  {
    id: 'profit-products',
    emoji: '📈',
    label: 'Highest Profit Products',
    question: 'Which products generated the highest profit?',
    thinking: ['Analyzing Sales…', 'Ranking Product Margins…', 'Generating Business Insights…'],
    kpis: [
      { label: 'Total profit — Jun', value: 4620000, format: 'inr', delta: 11.4, deltaLabel: 'vs May', chartId: 'pp-bar', live: true },
      { label: 'Top product share', value: 23.6, format: 'pct', delta: 3.1, deltaLabel: 'vs May', chartId: 'pp-donut' },
      { label: 'Avg margin', value: 31.8, format: 'pct', delta: 1.2, deltaLabel: 'vs May', chartId: 'pp-bar' },
      { label: 'Products in profit', value: 142, format: 'num', delta: 4.4, deltaLabel: 'vs May', chartId: 'pp-bar' },
    ],
    charts: [
      {
        type: 'hbar', id: 'pp-bar', unit: 'inr',
        title: 'Profit by product — June', subtitle: 'Top 6 of 148 active SKUs',
        items: [
          { label: 'Banarasi Silk Saree', value: 1090000 },
          { label: 'Kanjivaram Bridal', value: 860000 },
          { label: 'Chanderi Cotton Saree', value: 610000 },
          { label: 'Georgette Party Wear', value: 480000 },
          { label: 'Linen Kurti Set', value: 350000 },
          { label: 'Chiffon Dupatta', value: 240000 },
        ],
      },
      {
        type: 'donut', id: 'pp-donut', unit: 'inr',
        title: 'Profit share by category', subtitle: 'June, all channels',
        slices: [
          { label: 'Silk Sarees', value: 2150000 },
          { label: 'Cotton Sarees', value: 940000 },
          { label: 'Party Wear', value: 700000 },
          { label: 'Kurtis & Sets', value: 520000 },
          { label: 'Dupattas & Others', value: 310000 },
        ],
      },
    ],
    insight: {
      why: 'Banarasi Silk and Kanjivaram Bridal together produced ₹19.5L — 42% of June profit — despite being only 11% of units sold. Their margins held at 38–41% because wedding-season demand let you sell at full price, while volume categories like kurtis averaged just 22%.',
      action: 'Shift 15% of the July purchase budget from low-margin kurti restocks into Banarasi and Kanjivaram inventory before the August wedding enquiries begin.',
      expected: 'Approximately ₹6.8L additional profit next quarter at the same sell-through rate.',
    },
    outcome: {
      metrics: [
        { label: 'Additional Profit Potential', display: '₹6.8L', num: 680000, format: 'inr', tone: 'gold' },
        { label: 'Potential Growth', display: '+14%', num: 14, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '94%', num: 94, format: 'pct', tone: 'gold' },
        { label: 'Margin Outlook', display: 'Strong', tone: 'good' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 2 ──────────────────────────────────────────────
  {
    id: 'top-customers',
    emoji: '👥',
    label: 'Top Customers',
    question: 'Who are my top customers?',
    thinking: ['Evaluating Customer Behaviour…', 'Ranking Buyer Value…', 'Generating Business Insights…'],
    kpis: [
      { label: 'Revenue from top 10', value: 9350000, format: 'inr', delta: 8.2, deltaLabel: 'vs May', chartId: 'tc-bar', live: true },
      { label: 'Top-10 revenue share', value: 38.4, format: 'pct', delta: 2.6, deltaLabel: 'vs May', chartId: 'tc-bar' },
      { label: 'Repeat purchase rate', value: 64.2, format: 'pct', delta: 5.0, deltaLabel: 'vs May', chartId: 'tc-line' },
      { label: 'Avg order value', value: 48400, format: 'inr', delta: 3.8, deltaLabel: 'vs May', chartId: 'tc-line' },
    ],
    charts: [
      {
        type: 'hbar', id: 'tc-bar', unit: 'inr',
        title: 'Revenue by customer — June', subtitle: 'Top 6 wholesale buyers',
        items: [
          { label: 'Shree Ram Textiles, Surat', value: 1840000 },
          { label: 'Meera Fashions, Jaipur', value: 1520000 },
          { label: 'Lakshmi Silks, Chennai', value: 1310000 },
          { label: 'Roopam Sarees, Kolkata', value: 1080000 },
          { label: 'Zainab Collections, Hyderabad', value: 940000 },
          { label: 'Punjab Cloth House, Ludhiana', value: 810000 },
        ],
      },
      {
        type: 'line', id: 'tc-line', unit: 'inr',
        title: 'Monthly purchases — top 3 buyers', subtitle: 'Jan – Jun',
        labels: MONTHS,
        series: [
          { name: 'Shree Ram Textiles', values: [1210000, 1290000, 1450000, 1380000, 1660000, 1840000] },
          { name: 'Meera Fashions', values: [980000, 1040000, 1120000, 1260000, 1400000, 1520000] },
          { name: 'Lakshmi Silks', values: [1150000, 1090000, 1180000, 1220000, 1260000, 1310000] },
        ],
      },
    ],
    insight: {
      why: 'Your top 10 buyers now contribute 38% of revenue, and Shree Ram Textiles alone has grown 52% since January. Meera Fashions is your fastest riser — up every single month — while Lakshmi Silks has plateaued, suggesting a competitor is taking share in Chennai.',
      action: 'Offer Shree Ram and Meera annual-volume pricing to lock in their growth, and schedule a visit to Lakshmi Silks with the new Kanjivaram catalogue this month.',
      expected: 'Protects roughly ₹1.5Cr of annual revenue and adds an estimated ₹22L from recovered Chennai momentum.',
    },
    outcome: {
      metrics: [
        { label: 'Revenue Protected', display: '₹1.5Cr', num: 15000000, format: 'inr', tone: 'gold' },
        { label: 'Upside from Chennai', display: '₹22L', num: 2200000, format: 'inr', tone: 'good' },
        { label: 'Risk Level', display: 'Medium', tone: 'warn' },
        { label: 'Confidence', display: '91%', num: 91, format: 'pct', tone: 'gold' },
        { label: 'Customer Health', display: 'Strong', tone: 'good' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 3 ──────────────────────────────────────────────
  {
    id: 'restock-inventory',
    emoji: '📦',
    label: 'Restocking Alerts',
    question: 'Which inventory needs restocking?',
    thinking: ['Checking Inventory…', 'Projecting Stock Cover…', 'Building Reorder Plan…'],
    kpis: [
      { label: 'SKUs below reorder point', value: 14, format: 'num', delta: -22.0, deltaLabel: 'vs last week', invertDelta: true, chartId: 'ri-progress' },
      { label: 'Revenue at risk', value: 3120000, format: 'inr', delta: 18.0, deltaLabel: 'if unstocked', invertDelta: true, chartId: 'ri-progress', live: true },
      { label: 'Avg stock cover', value: 19, format: 'days', delta: -9.5, deltaLabel: 'vs last month', invertDelta: true, chartId: 'ri-progress' },
      { label: 'Suggested reorder value', value: 2160000, format: 'inr', chartId: 'ri-column' },
    ],
    charts: [
      {
        type: 'progress', id: 'ri-progress', format: 'days',
        title: 'Stock cover by fabric', subtitle: 'Days of inventory left at current sales pace',
        max: 45,
        items: [
          { label: 'Cotton (91cm)', value: 4, status: 'bad' },
          { label: 'Georgette', value: 7, status: 'bad' },
          { label: 'Chiffon', value: 12, status: 'warn' },
          { label: 'Rayon', value: 18, status: 'warn' },
          { label: 'Linen', value: 29, status: 'good' },
          { label: 'Silk (Mulberry)', value: 38, status: 'good' },
        ],
      },
      {
        type: 'column', id: 'ri-column', unit: 'm',
        title: 'Recommended reorder quantity', subtitle: 'Metres, based on 45-day demand forecast',
        labels: ['Cotton', 'Georgette', 'Chiffon', 'Rayon', 'Linen'],
        series: [{ name: 'Reorder qty', values: [5200, 3400, 2100, 1500, 600] }],
      },
    ],
    insight: {
      why: 'Cotton 91cm will run out in 4 days — and it feeds your three fastest-selling saree lines. Georgette follows at 7 days. Together these two fabrics support ₹31.2L of monthly sales, so a stockout repeats June\'s cotton gap, which cost you an estimated ₹9.4L.',
      action: 'Place the cotton and georgette purchase orders today (5,200m and 3,400m) and increase the standing reorder point by 25% to absorb festive-season demand swings.',
      expected: 'Avoids roughly ₹12.4L in lost sales next month and keeps every running line in stock through July.',
    },
    outcome: {
      metrics: [
        { label: 'Estimated Revenue Protected', display: '₹12.4L', num: 1240000, format: 'inr', tone: 'gold' },
        { label: 'Stockout Risk After Action', display: '3%', num: 3, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'High — act now', tone: 'bad' },
        { label: 'Confidence', display: '96%', num: 96, format: 'pct', tone: 'gold' },
        { label: 'Inventory Health', display: 'Needs Attention', tone: 'warn' },
        { label: 'Recommended Priority', display: 'Urgent', tone: 'bad' },
      ],
    },
  },

  // ── 4 ──────────────────────────────────────────────
  {
    id: 'sales-drop',
    emoji: '💰',
    label: 'Why Did Sales Drop?',
    question: 'Why did sales drop this week?',
    thinking: ['Comparing Weekly Trends…', 'Scanning Inventory Signals…', 'Isolating the Root Cause…'],
    kpis: [
      { label: 'Sales this week', value: 5140000, format: 'inr', delta: -18.0, deltaLabel: 'vs last week', chartId: 'sd-line', live: true },
      { label: 'Cotton line sales', value: 890000, format: 'inr', delta: -46.0, deltaLabel: 'vs last week', chartId: 'sd-stack' },
      { label: 'Other categories', value: 4250000, format: 'inr', delta: -2.1, deltaLabel: 'vs last week', chartId: 'sd-stack' },
      { label: 'Days cotton unavailable', value: 3, format: 'days', chartId: 'sd-line' },
    ],
    charts: [
      {
        type: 'line', id: 'sd-line', unit: 'inr', area: true,
        title: 'Daily sales — last 14 days', subtitle: 'The dip aligns exactly with the cotton stockout (Jun 26–28)',
        labels: ['21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '1', '2', '3', '4'],
        annotate: { index: 6, text: 'Cotton out of stock' },
        series: [
          { name: 'Daily sales', values: [880000, 910000, 930000, 890000, 860000, 610000, 560000, 590000, 780000, 830000, 850000, 870000, 900000, 920000] },
        ],
      },
      {
        type: 'column', id: 'sd-stack', unit: 'inr', stacked: true,
        title: 'Weekly sales by category', subtitle: 'Only cotton-based lines fell',
        labels: ['Wk 23', 'Wk 24', 'Wk 25', 'Wk 26'],
        series: [
          { name: 'Cotton lines', values: [1580000, 1620000, 1650000, 890000] },
          { name: 'Silk lines', values: [2100000, 2160000, 2230000, 2190000] },
          { name: 'Synthetics', values: [1360000, 1410000, 1380000, 1340000] },
          { name: 'Others', values: [740000, 760000, 790000, 720000] },
        ],
      },
    ],
    insight: {
      why: 'Sales declined 18% because cotton inventory was unavailable for 3 days (Jun 26–28). Every other category held steady — the entire drop is explained by cotton-based lines falling 46%. This was a supply failure, not a demand problem: daily sales recovered to ₹9.2L as soon as stock returned.',
      action: 'Increase the cotton reorder quantity by 25% and add a second supplier for 91cm cotton so a single delayed truck can never empty the shelf again.',
      expected: 'Recover approximately ₹12.4L revenue next month and remove your single largest supply-side risk.',
    },
    outcome: {
      metrics: [
        { label: 'Estimated Revenue Recovery', display: '₹12.4L', num: 1240000, format: 'inr', tone: 'gold' },
        { label: 'Potential Growth', display: '+18%', num: 18, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '96%', num: 96, format: 'pct', tone: 'gold' },
        { label: 'Inventory Health', display: 'Recovering', tone: 'warn' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 5 ──────────────────────────────────────────────
  {
    id: 'best-factory',
    emoji: '🏭',
    label: 'Best Performing Factory',
    question: 'Which factory performed best?',
    thinking: ['Scanning Manufacturing Data…', 'Comparing Unit Output…', 'Building Efficiency Report…'],
    kpis: [
      { label: 'Total output — Jun', value: 84200, format: 'm', delta: 6.9, deltaLabel: 'vs May', chartId: 'bf-area', live: true },
      { label: 'Best unit efficiency', value: 92.4, format: 'pct', delta: 2.8, deltaLabel: 'Unit B, vs May', chartId: 'bf-bar' },
      { label: 'Avg defect rate', value: 2.1, format: 'pct', delta: -0.6, deltaLabel: 'vs May', invertDelta: true, chartId: 'bf-bar' },
      { label: 'Cost per metre', value: 46, format: 'inr', delta: -3.2, deltaLabel: 'vs May', invertDelta: true, chartId: 'bf-area' },
    ],
    charts: [
      {
        type: 'line', id: 'bf-area', unit: 'm', area: true,
        title: 'Monthly output — Unit B, Bhiwandi', subtitle: 'Your best performer, Jan – Jun',
        labels: MONTHS,
        series: [
          { name: 'Unit B output', values: [24800, 25900, 27400, 28800, 30600, 32400] },
        ],
      },
      {
        type: 'hbar', id: 'bf-bar', unit: 'pct',
        title: 'Efficiency by unit — June', subtitle: 'Output vs rated loom capacity',
        items: [
          { label: 'Unit B — Bhiwandi', value: 92.4 },
          { label: 'Unit A — Surat', value: 84.1 },
          { label: 'Unit D — Ichalkaranji', value: 79.6 },
          { label: 'Unit C — Erode', value: 71.2 },
        ],
      },
    ],
    insight: {
      why: 'Unit B (Bhiwandi) is your clear leader: 92.4% loom utilisation, output up 31% since January, and the lowest defect rate at 1.4%. Unit C (Erode) is the drag — 71.2% efficiency, mostly from unplanned loom downtime, which is costing you around 2,900 metres of lost production a month.',
      action: 'Replicate Unit B\'s preventive-maintenance schedule at Unit C, and move the two highest-volume cotton runs to Unit B until Unit C stabilises.',
      expected: 'Roughly 3,400 extra metres per month — about ₹15.6L in additional sellable output — without any new machinery.',
    },
    outcome: {
      metrics: [
        { label: 'Added Output Value / Month', display: '₹15.6L', num: 1560000, format: 'inr', tone: 'gold' },
        { label: 'Capacity Unlocked', display: '+4%', num: 4, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '93%', num: 93, format: 'pct', tone: 'gold' },
        { label: 'Manufacturing Health', display: 'Good', tone: 'good' },
        { label: 'Recommended Priority', display: 'Medium', tone: 'warn' },
      ],
    },
  },

  // ── 6 ──────────────────────────────────────────────
  {
    id: 'fabric-demand',
    emoji: '🧵',
    label: 'Fabric Demand',
    question: 'Which fabric category has the highest demand?',
    thinking: ['Analyzing Fabric Consumption…', 'Comparing Category Demand…', 'Generating Business Insights…'],
    kpis: [
      { label: 'Total consumption — Jun', value: 78300, format: 'm', delta: 9.1, deltaLabel: 'vs May', chartId: 'fd-stack', live: true },
      { label: 'Cotton share', value: 38.2, format: 'pct', delta: 4.3, deltaLabel: 'vs May', chartId: 'fd-donut' },
      { label: 'Fastest-growing fabric', value: 22.0, format: 'pct', deltaLabel: 'Linen, 6-month growth', chartId: 'fd-stack' },
      { label: 'Fabrics tracked', value: 6, format: 'num', chartId: 'fd-donut' },
    ],
    charts: [
      {
        type: 'column', id: 'fd-stack', unit: 'm', stacked: true,
        title: 'Fabric consumption by month', subtitle: 'Metres cut across all units, Jan – Jun',
        labels: MONTHS,
        series: [
          { name: 'Cotton', values: [21000, 22400, 23800, 25100, 27600, 29900] },
          { name: 'Silk', values: [14200, 14800, 15600, 16100, 17000, 17800] },
          { name: 'Georgette', values: [11800, 12100, 12600, 13400, 14100, 14700] },
          { name: 'Linen', values: [6400, 6900, 7600, 8300, 9100, 10200] },
        ],
      },
      {
        type: 'donut', id: 'fd-donut', unit: 'm',
        title: 'Demand share — June', subtitle: 'By metres consumed',
        slices: [
          { label: 'Cotton', value: 29900 },
          { label: 'Silk', value: 17800 },
          { label: 'Georgette', value: 14700 },
          { label: 'Linen', value: 10200 },
          { label: 'Others', value: 5700 },
        ],
      },
    ],
    insight: {
      why: 'Cotton remains your highest-demand fabric at 38% of consumption and is still accelerating (+42% since January). But the quiet story is linen: up 59% in six months from a small base, driven by office-wear kurti sets. Linen also carries an 8-point better margin than cotton.',
      action: 'Negotiate a quarterly cotton contract now to protect supply at scale, and double the linen buy for July — its demand curve says it becomes a top-3 fabric by Diwali.',
      expected: 'Secures your volume fabric at better rates and positions linen for an estimated ₹18L incremental revenue this festive season.',
    },
    outcome: {
      metrics: [
        { label: 'Festive Upside (Linen)', display: '₹18L', num: 1800000, format: 'inr', tone: 'gold' },
        { label: 'Cotton Cost Saving', display: '4–6%', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '92%', num: 92, format: 'pct', tone: 'gold' },
        { label: 'Supply Position', display: 'Strengthening', tone: 'good' },
        { label: 'Recommended Priority', display: 'Medium', tone: 'warn' },
      ],
    },
  },

  // ── 7 ──────────────────────────────────────────────
  {
    id: 'delayed-orders',
    emoji: '🚚',
    label: 'Delayed Orders',
    question: 'Which orders are delayed?',
    thinking: ['Tracking Shipments…', 'Checking Transporter SLAs…', 'Flagging At-Risk Orders…'],
    kpis: [
      { label: 'Orders delayed', value: 7, format: 'num', delta: -30.0, deltaLabel: 'vs last week', invertDelta: true, chartId: 'do-timeline' },
      { label: 'Value in delayed orders', value: 1860000, format: 'inr', chartId: 'do-timeline', live: true },
      { label: 'On-time dispatch rate', value: 91.4, format: 'pct', delta: 1.8, deltaLabel: 'vs last week', chartId: 'do-bar' },
      { label: 'Worst route delay', value: 4, format: 'days', deltaLabel: 'Surat → Kolkata', chartId: 'do-bar' },
    ],
    charts: [
      {
        type: 'timeline', id: 'do-timeline',
        title: 'Delayed shipments — live status', subtitle: '7 orders behind promised date',
        stages: ['Packed', 'Dispatched', 'In Transit', 'Out for Delivery', 'Delivered'],
        items: [
          { label: '#VA-2381 · Roopam Sarees, Kolkata', stage: 2, status: 'bad', note: '4 days late — transshipment held at Nagpur' },
          { label: '#VA-2394 · Meera Fashions, Jaipur', stage: 3, status: 'warn', note: '1 day late — arriving today' },
          { label: '#VA-2402 · Punjab Cloth House', stage: 2, status: 'warn', note: '2 days late — rerouted via Delhi' },
          { label: '#VA-2407 · Zainab Collections', stage: 1, status: 'bad', note: '3 days late — awaiting vehicle at Surat hub' },
          { label: '#VA-2411 · Lakshmi Silks, Chennai', stage: 2, status: 'warn', note: '1 day late — monsoon slowdown' },
        ],
      },
      {
        type: 'hbar', id: 'do-bar', unit: 'days',
        title: 'Average delay by route', subtitle: 'Last 30 days, delayed orders only',
        items: [
          { label: 'Surat → Kolkata', value: 3.8 },
          { label: 'Surat → Hyderabad', value: 2.6 },
          { label: 'Surat → Ludhiana', value: 2.1 },
          { label: 'Surat → Chennai', value: 1.4 },
          { label: 'Surat → Jaipur', value: 0.9 },
        ],
      },
    ],
    insight: {
      why: 'Seven orders worth ₹18.6L are running late, and the pattern is concentrated: the Kolkata route accounts for the two worst delays, both stuck at the same Nagpur transshipment hub used by your current transporter. Routes handled by direct-line carriers are averaging under 1 day of slippage.',
      action: 'Move Kolkata and Hyderabad consignments to a direct-route transporter this week, and call Roopam Sarees today with a revised delivery date before they call you.',
      expected: 'Cuts average delay on the worst routes from 3.8 to about 1 day and protects two of your top-10 customer relationships.',
    },
    outcome: {
      metrics: [
        { label: 'Order Value Protected', display: '₹18.6L', num: 1860000, format: 'inr', tone: 'gold' },
        { label: 'Expected On-Time Rate', display: '97%', num: 97, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Medium', tone: 'warn' },
        { label: 'Confidence', display: '90%', num: 90, format: 'pct', tone: 'gold' },
        { label: 'Customer Impact', display: 'Contained', tone: 'warn' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 8 ──────────────────────────────────────────────
  {
    id: 'top-dealer',
    emoji: '🏪',
    label: 'Top Dealer Revenue',
    question: 'Which dealer generated the highest revenue?',
    thinking: ['Evaluating Dealer Network…', 'Comparing Territory Sales…', 'Generating Business Insights…'],
    kpis: [
      { label: 'Dealer revenue — Jun', value: 13800000, format: 'inr', delta: 7.6, deltaLabel: 'vs May', chartId: 'td-bar', live: true },
      { label: 'Top dealer share', value: 21.7, format: 'pct', deltaLabel: 'Surat Central', chartId: 'td-bar' },
      { label: 'Active dealers', value: 34, format: 'num', delta: 6.3, deltaLabel: 'vs May', chartId: 'td-bar' },
      { label: 'Fastest-growing dealer', value: 34.0, format: 'pct', deltaLabel: 'Indore Bazaar, 3-month', chartId: 'td-line' },
    ],
    charts: [
      {
        type: 'hbar', id: 'td-bar', unit: 'inr',
        title: 'Revenue by dealer — June', subtitle: 'Top 6 of 34 active dealers',
        items: [
          { label: 'Surat Central Emporium', value: 3000000 },
          { label: 'Jaipur Heritage House', value: 2410000 },
          { label: 'Kolkata Saree Mandir', value: 1980000 },
          { label: 'Indore Bazaar Textiles', value: 1650000 },
          { label: 'Delhi Chandni Collections', value: 1490000 },
          { label: 'Nagpur Vastra Kendra', value: 1180000 },
        ],
      },
      {
        type: 'line', id: 'td-line', unit: 'inr',
        title: 'Growth race — established vs rising', subtitle: 'Monthly revenue, Jan – Jun',
        labels: MONTHS,
        series: [
          { name: 'Surat Central', values: [2620000, 2680000, 2740000, 2810000, 2900000, 3000000] },
          { name: 'Indore Bazaar', values: [880000, 960000, 1090000, 1230000, 1440000, 1650000] },
        ],
      },
    ],
    insight: {
      why: 'Surat Central Emporium is your biggest dealer at ₹30L for June, but growing just 2–3% a month. The real signal is Indore Bazaar Textiles: 88% growth since January on a standard dealer margin — they\'re outselling dealers with twice their catalogue access.',
      action: 'Upgrade Indore Bazaar to preferred-dealer terms with the full Banarasi catalogue, and use their playbook (WhatsApp catalogue drops twice a week) as the template for your mid-tier dealers.',
      expected: 'An estimated ₹9L additional monthly revenue within a quarter if even five mid-tier dealers reach half of Indore\'s growth rate.',
    },
    outcome: {
      metrics: [
        { label: 'Monthly Upside', display: '₹9L', num: 900000, format: 'inr', tone: 'gold' },
        { label: 'Network Growth Potential', display: '+11%', num: 11, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '89%', num: 89, format: 'pct', tone: 'gold' },
        { label: 'Dealer Network Health', display: 'Expanding', tone: 'good' },
        { label: 'Recommended Priority', display: 'Medium', tone: 'warn' },
      ],
    },
  },

  // ── 9 ──────────────────────────────────────────────
  {
    id: 'saree-collection',
    emoji: '👗',
    label: 'Saree Collection Analysis',
    question: 'Which saree collection performed best?',
    thinking: ['Analyzing Collection Sell-Through…', 'Comparing Launch Curves…', 'Generating Business Insights…'],
    kpis: [
      { label: 'Collection revenue — Jun', value: 7420000, format: 'inr', delta: 12.8, deltaLabel: 'vs May', chartId: 'sc-column', live: true },
      { label: 'Best sell-through', value: 87.0, format: 'pct', deltaLabel: 'Royal Banarasi, 8 weeks', chartId: 'sc-line' },
      { label: 'Units sold — Jun', value: 3140, format: 'num', delta: 9.4, deltaLabel: 'vs May', chartId: 'sc-column' },
      { label: 'Slowest sell-through', value: 41.0, format: 'pct', deltaLabel: 'Pastel Organza', chartId: 'sc-line' },
    ],
    charts: [
      {
        type: 'line', id: 'sc-line', unit: 'pct',
        title: 'Sell-through since launch', subtitle: '% of launch stock sold, by week',
        labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'],
        series: [
          { name: 'Royal Banarasi', values: [14, 27, 39, 51, 62, 71, 80, 87] },
          { name: 'Summer Chanderi', values: [11, 21, 32, 41, 50, 58, 65, 71] },
          { name: 'Pastel Organza', values: [8, 14, 19, 24, 29, 33, 37, 41] },
        ],
      },
      {
        type: 'column', id: 'sc-column', unit: 'num',
        title: 'Units sold by collection — June', subtitle: 'All channels',
        labels: ['Royal Banarasi', 'Summer Chanderi', 'Festive Kanjivaram', 'Pastel Organza', 'Daily Cotton'],
        series: [{ name: 'Units', values: [820, 690, 540, 310, 780] }],
      },
    ],
    insight: {
      why: 'Royal Banarasi is your best launch of the year — 87% sell-through in 8 weeks with zero discounting. Pastel Organza is the concern: at 41% after the same window, it will strand about ₹8.2L in stock. Its sales are concentrated in metro boutiques, so it\'s a placement problem more than a design one.',
      action: 'Reorder Royal Banarasi immediately (it sells out in about 2 weeks at this pace), and move Pastel Organza inventory to metro dealers with a 3-saree display bundle instead of a blanket discount.',
      expected: 'Captures an estimated ₹11L in Banarasi reorder revenue and recovers most of the organza stock at full margin.',
    },
    outcome: {
      metrics: [
        { label: 'Reorder Revenue Potential', display: '₹11L', num: 1100000, format: 'inr', tone: 'gold' },
        { label: 'Stock Recovery (Organza)', display: '₹8.2L', num: 820000, format: 'inr', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '93%', num: 93, format: 'pct', tone: 'gold' },
        { label: 'Collection Health', display: 'Strong', tone: 'good' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 10 ─────────────────────────────────────────────
  {
    id: 'stockout-7-days',
    emoji: '📦',
    label: 'Stock Finishing in 7 Days',
    question: 'Which inventory will finish within 7 days?',
    thinking: ['Checking Inventory…', 'Projecting Daily Burn Rate…', 'Flagging Stockouts…'],
    kpis: [
      { label: 'SKUs finishing in 7 days', value: 9, format: 'num', chartId: 'so-progress' },
      { label: 'Weekly sales at risk', value: 2340000, format: 'inr', chartId: 'so-progress', live: true },
      { label: 'Fastest burn', value: 3, format: 'days', deltaLabel: 'Cotton 91cm, Surat WH', chartId: 'so-heat' },
      { label: 'Warehouses affected', value: 3, format: 'num', deltaLabel: 'of 4', chartId: 'so-heat' },
    ],
    charts: [
      {
        type: 'progress', id: 'so-progress', format: 'days',
        title: 'Critical items — days to stockout', subtitle: 'At trailing 7-day sales pace',
        max: 7,
        items: [
          { label: 'Cotton 91cm — Surat WH', value: 3, status: 'bad' },
          { label: 'Georgette 60gm — Surat WH', value: 4, status: 'bad' },
          { label: 'Royal Banarasi #RB-04', value: 5, status: 'bad' },
          { label: 'Chiffon prints — Mumbai WH', value: 6, status: 'warn' },
          { label: 'Linen 60 lea — Delhi WH', value: 7, status: 'warn' },
        ],
      },
      {
        type: 'heatmap', id: 'so-heat', format: 'days',
        title: 'Stock cover by warehouse', subtitle: 'Days of cover — darker is safer',
        rows: ['Cotton', 'Georgette', 'Silk', 'Chiffon', 'Linen'],
        cols: ['Surat', 'Mumbai', 'Delhi', 'Kolkata'],
        values: [
          [3, 11, 14, 9],
          [4, 12, 16, 11],
          [21, 26, 31, 24],
          [13, 6, 18, 15],
          [17, 14, 7, 19],
        ],
      },
    ],
    insight: {
      why: 'Nine SKUs will be empty within a week, but the exposure is uneven: Surat warehouse — your highest-velocity location — holds the three most critical gaps, while Delhi has 14+ days of the same fabrics sitting idle. This is a distribution imbalance, not a purchasing failure.',
      action: 'Run an inter-warehouse transfer tonight: 1,800m cotton and 1,200m georgette from Delhi to Surat covers the gap before the purchase order lands.',
      expected: 'Keeps ₹23.4L of weekly sales uninterrupted at zero purchase cost — the transfer uses stock you already own.',
    },
    outcome: {
      metrics: [
        { label: 'Weekly Sales Protected', display: '₹23.4L', num: 2340000, format: 'inr', tone: 'gold' },
        { label: 'Purchase Cost of Fix', display: '₹0', tone: 'good' },
        { label: 'Risk Level', display: 'High — 72 hours', tone: 'bad' },
        { label: 'Confidence', display: '97%', num: 97, format: 'pct', tone: 'gold' },
        { label: 'Inventory Health', display: 'Imbalanced', tone: 'warn' },
        { label: 'Recommended Priority', display: 'Urgent', tone: 'bad' },
      ],
    },
  },

  // ── 11 ─────────────────────────────────────────────
  {
    id: 'slow-moving',
    emoji: '📉',
    label: 'Slow-Moving Products',
    question: 'Which products are slow moving?',
    thinking: ['Scanning Stock Age…', 'Measuring Sell-Through…', 'Estimating Locked Capital…'],
    kpis: [
      { label: 'Capital locked', value: 3870000, format: 'inr', chartId: 'sm-donut', live: true },
      { label: 'Slow SKUs (90+ days)', value: 23, format: 'num', delta: 9.5, deltaLabel: 'vs last quarter', invertDelta: true, chartId: 'sm-bar' },
      { label: 'Oldest stock', value: 168, format: 'days', deltaLabel: 'Velvet blouse pieces', chartId: 'sm-bar' },
      { label: 'Storage cost / month', value: 62000, format: 'inr', chartId: 'sm-donut' },
    ],
    charts: [
      {
        type: 'hbar', id: 'sm-bar', unit: 'days',
        title: 'Stock age — slowest products', subtitle: 'Days since last reorder cycle',
        items: [
          { label: 'Velvet blouse pieces', value: 168 },
          { label: 'Heavy brocade lehengas', value: 141 },
          { label: 'Woollen stole range', value: 126 },
          { label: 'Pastel Organza sarees', value: 98 },
          { label: 'Printed crepe (old design)', value: 92 },
        ],
      },
      {
        type: 'donut', id: 'sm-donut', unit: 'inr',
        title: 'Locked capital by category', subtitle: '₹38.7L across 23 slow SKUs',
        slices: [
          { label: 'Bridal & Heavy Wear', value: 1620000 },
          { label: 'Winter Range', value: 890000 },
          { label: 'Organza & Sheers', value: 820000 },
          { label: 'Old-Design Prints', value: 540000 },
        ],
      },
    ],
    insight: {
      why: '₹38.7L is sitting in 23 products that haven\'t cycled in 90+ days. Two-thirds of it is seasonal mismatch — bridal heavy wear and winter stock bought ahead of demand — not dead inventory. The genuinely stale portion is about ₹5.4L of old-design prints and velvet pieces.',
      action: 'Hold the bridal stock (wedding season starts in 8 weeks — discounting it now would burn margin you\'ll earn back), clear the ₹5.4L of stale prints through a dealer-only flash sale, and cap winter buying to October onwards.',
      expected: 'Frees roughly ₹4.6L cash within 3 weeks while protecting about ₹6L of margin on bridal stock you\'d otherwise have discounted.',
    },
    outcome: {
      metrics: [
        { label: 'Cash Freed', display: '₹4.6L', num: 460000, format: 'inr', tone: 'gold' },
        { label: 'Margin Protected', display: '₹6L', num: 600000, format: 'inr', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '91%', num: 91, format: 'pct', tone: 'gold' },
        { label: 'Inventory Health', display: 'Manageable', tone: 'warn' },
        { label: 'Recommended Priority', display: 'Medium', tone: 'warn' },
      ],
    },
  },

  // ── 12 ─────────────────────────────────────────────
  {
    id: 'month-compare',
    emoji: '📈',
    label: 'This Month vs Last Month',
    question: 'Compare this month with last month.',
    thinking: ['Comparing Monthly Trends…', 'Breaking Down Category Moves…', 'Building the Comparison…'],
    kpis: [
      { label: 'Revenue — Jun', value: 24350000, format: 'inr', delta: 9.8, deltaLabel: 'vs May', chartId: 'mc-column', live: true },
      { label: 'Profit — Jun', value: 4620000, format: 'inr', delta: 11.4, deltaLabel: 'vs May', chartId: 'mc-column' },
      { label: 'Orders — Jun', value: 1284, format: 'num', delta: 6.2, deltaLabel: 'vs May', chartId: 'mc-line' },
      { label: 'Avg order value', value: 18960, format: 'inr', delta: 3.4, deltaLabel: 'vs May', chartId: 'mc-line' },
    ],
    charts: [
      {
        type: 'column', id: 'mc-column', unit: 'inr',
        title: 'Category revenue — May vs June', subtitle: 'Side by side',
        labels: ['Silk Sarees', 'Cotton Sarees', 'Party Wear', 'Kurtis', 'Fabrics'],
        series: [
          { name: 'May', values: [7900000, 4800000, 3400000, 3100000, 2980000] },
          { name: 'June', values: [8800000, 5400000, 3900000, 3200000, 3050000] },
        ],
      },
      {
        type: 'line', id: 'mc-line', unit: 'inr',
        title: 'Cumulative revenue through the month', subtitle: 'June pulled ahead from day 9',
        labels: ['D3', 'D6', 'D9', 'D12', 'D15', 'D18', 'D21', 'D24', 'D27', 'D30'],
        series: [
          { name: 'June', values: [2200000, 4600000, 7300000, 9900000, 12400000, 15100000, 17800000, 20300000, 22500000, 24350000] },
          { name: 'May', values: [2100000, 4400000, 6800000, 9100000, 11500000, 13900000, 16300000, 18600000, 20700000, 22180000] },
        ],
      },
    ],
    insight: {
      why: 'June closed 9.8% ahead of May at ₹2.43Cr, and the quality of growth is good: profit grew faster than revenue (+11.4%), meaning the gain came from silk sarees and party wear — your high-margin lines — not from discounting. Kurtis and fabrics were flat, which is normal for June.',
      action: 'Nothing is broken — press the advantage. Lift the July silk purchase 10% and put the incremental marketing budget behind party wear, which is entering its strong season.',
      expected: 'Keeps you on track for a ₹2.7Cr July — about 21% ahead of last year\'s July.',
    },
    outcome: {
      metrics: [
        { label: 'July Revenue Forecast', display: '₹2.7Cr', num: 27000000, format: 'inr', tone: 'gold' },
        { label: 'YoY Growth Pace', display: '+21%', num: 21, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '95%', num: 95, format: 'pct', tone: 'gold' },
        { label: 'Business Momentum', display: 'Accelerating', tone: 'good' },
        { label: 'Recommended Priority', display: 'Steady Course', tone: 'good' },
      ],
    },
  },

  // ── 13 ─────────────────────────────────────────────
  {
    id: 'margin-category',
    emoji: '💰',
    label: 'Highest Margin Category',
    question: 'Which category has the highest margins?',
    thinking: ['Connecting Revenue Signals…', 'Separating Cost Layers…', 'Ranking Category Margins…'],
    kpis: [
      { label: 'Best category margin', value: 41.2, format: 'pct', deltaLabel: 'Bridal Silk', chartId: 'hm-bar' },
      { label: 'Blended margin — Jun', value: 31.8, format: 'pct', delta: 1.2, deltaLabel: 'vs May', chartId: 'hm-bar', live: true },
      { label: 'Weakest category margin', value: 18.4, format: 'pct', deltaLabel: 'Daily-wear kurtis', chartId: 'hm-column' },
      { label: 'Margin opportunity', value: 1340000, format: 'inr', deltaLabel: 'per month, from mix shift', chartId: 'hm-column' },
    ],
    charts: [
      {
        type: 'hbar', id: 'hm-bar', unit: 'pct',
        title: 'Gross margin by category — June', subtitle: 'After fabric, job-work and freight',
        items: [
          { label: 'Bridal Silk', value: 41.2 },
          { label: 'Designer Party Wear', value: 36.8 },
          { label: 'Handloom Cotton', value: 33.5 },
          { label: 'Dupattas & Accessories', value: 29.1 },
          { label: 'Synthetic Sarees', value: 23.7 },
          { label: 'Daily-Wear Kurtis', value: 18.4 },
        ],
      },
      {
        type: 'column', id: 'hm-column', unit: 'inr',
        title: 'Revenue vs profit by category', subtitle: 'Where the money actually lands',
        labels: ['Bridal Silk', 'Party Wear', 'Handloom', 'Synthetics', 'Kurtis'],
        series: [
          { name: 'Revenue', values: [6200000, 4700000, 3900000, 4400000, 3600000] },
          { name: 'Profit', values: [2550000, 1730000, 1310000, 1040000, 660000] },
        ],
      },
    ],
    insight: {
      why: 'Bridal Silk earns 41.2% gross margin — more than double daily-wear kurtis at 18.4%. Kurtis consume 24% of your working capital but produce only 14% of profit. The margin gap is structural: kurtis compete on price with power-loom sellers, while bridal silk competes on craft, where you win.',
      action: 'Rebalance the purchase mix 10 points from kurtis toward bridal silk and designer party wear ahead of the wedding season, and reprice the kurti line to stop chasing the lowest online price.',
      expected: 'Approximately ₹13.4L additional monthly profit at current volumes once the mix shift completes.',
    },
    outcome: {
      metrics: [
        { label: 'Monthly Profit Upside', display: '₹13.4L', num: 1340000, format: 'inr', tone: 'gold' },
        { label: 'Blended Margin Target', display: '35%', num: 35, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '92%', num: 92, format: 'pct', tone: 'gold' },
        { label: 'Capital Efficiency', display: 'Improving', tone: 'good' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 14 ─────────────────────────────────────────────
  {
    id: 'monthly-report',
    emoji: '📋',
    label: 'Monthly Business Report',
    question: 'Generate my monthly business report.',
    thinking: ['Building Executive Report…', 'Consolidating All Departments…', 'Writing the Summary…'],
    kpis: [
      { label: 'Revenue — Jun', value: 24350000, format: 'inr', delta: 9.8, deltaLabel: 'vs May', chartId: 'mr-line', live: true },
      { label: 'Net profit — Jun', value: 3410000, format: 'inr', delta: 12.1, deltaLabel: 'vs May', chartId: 'mr-line' },
      { label: 'New customers', value: 96, format: 'num', delta: 14.3, deltaLabel: 'vs May', chartId: 'mr-stack' },
      { label: 'Returns rate', value: 2.4, format: 'pct', delta: -0.4, deltaLabel: 'vs May', invertDelta: true, chartId: 'mr-stack' },
    ],
    charts: [
      {
        type: 'line', id: 'mr-line', unit: 'inr', area: true,
        title: 'Revenue — first half of 2026', subtitle: 'Six consecutive months of growth',
        labels: MONTHS,
        series: [
          { name: 'Revenue', values: [17800000, 18900000, 20400000, 21200000, 22180000, 24350000] },
        ],
      },
      {
        type: 'column', id: 'mr-stack', unit: 'inr', stacked: true,
        title: 'Revenue by channel', subtitle: 'Jan – Jun',
        labels: MONTHS,
        series: [
          { name: 'Wholesale', values: [9800000, 10300000, 11000000, 11400000, 11900000, 13100000] },
          { name: 'Dealers', values: [5200000, 5500000, 6100000, 6300000, 6600000, 7200000] },
          { name: 'Retail Counter', values: [1900000, 2000000, 2100000, 2200000, 2280000, 2450000] },
          { name: 'Online', values: [900000, 1100000, 1200000, 1300000, 1400000, 1600000] },
        ],
      },
    ],
    insight: {
      why: 'June was your best month of 2026: ₹2.43Cr revenue, ₹34.1L net profit, and growth in every channel. Wholesale remains the engine (54% of revenue), but online — though smallest — has grown 78% since January and carries your second-best margin. Returns fell again, confirming quality is holding through the volume increase.',
      action: 'The report is ready to share. One flag for July: receivables from two dealers have crossed 45 days — collect before extending their next consignment.',
      expected: 'On the current trajectory, H2 closes near ₹16.5Cr — roughly 19% ahead of last year.',
    },
    outcome: {
      metrics: [
        { label: 'H2 Revenue Forecast', display: '₹16.5Cr', num: 165000000, format: 'inr', tone: 'gold' },
        { label: 'Growth vs Last Year', display: '+19%', num: 19, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '94%', num: 94, format: 'pct', tone: 'gold' },
        { label: 'Business Health', display: 'Excellent', tone: 'good' },
        { label: 'Watch Item', display: 'Dealer Receivables', tone: 'warn' },
      ],
    },
  },

  // ── 15 ─────────────────────────────────────────────
  {
    id: 'employee-sales',
    emoji: '👥',
    label: 'Top Sales Employees',
    question: 'Which employees generated the highest sales?',
    thinking: ['Analyzing Team Performance…', 'Comparing Conversion Rates…', 'Generating Business Insights…'],
    kpis: [
      { label: 'Team sales — Jun', value: 11200000, format: 'inr', delta: 8.9, deltaLabel: 'vs May', chartId: 'es-bar', live: true },
      { label: 'Top performer', value: 2280000, format: 'inr', deltaLabel: 'Kavita Sharma', chartId: 'es-bar' },
      { label: 'Best conversion rate', value: 41.0, format: 'pct', deltaLabel: 'Kavita Sharma', chartId: 'es-line' },
      { label: 'Team average', value: 1120000, format: 'inr', delta: 4.1, deltaLabel: 'vs May', chartId: 'es-bar' },
    ],
    charts: [
      {
        type: 'hbar', id: 'es-bar', unit: 'inr',
        title: 'Sales by employee — June', subtitle: 'Counter + wholesale desk, top 6 of 10',
        items: [
          { label: 'Kavita Sharma', value: 2280000 },
          { label: 'Arjun Mehta', value: 1870000 },
          { label: 'Farhan Sheikh', value: 1540000 },
          { label: 'Priya Iyer', value: 1310000 },
          { label: 'Ramesh Patil', value: 1090000 },
          { label: 'Sunita Devi', value: 930000 },
        ],
      },
      {
        type: 'line', id: 'es-line', unit: 'inr',
        title: 'Monthly sales — top 3', subtitle: 'Jan – Jun',
        labels: MONTHS,
        series: [
          { name: 'Kavita', values: [1650000, 1720000, 1840000, 1960000, 2100000, 2280000] },
          { name: 'Arjun', values: [1580000, 1610000, 1660000, 1720000, 1800000, 1870000] },
          { name: 'Farhan', values: [980000, 1090000, 1190000, 1310000, 1420000, 1540000] },
        ],
      },
    ],
    insight: {
      why: 'Kavita Sharma leads on both volume (₹22.8L) and conversion (41% of walk-ins to billing) — her bridal-consult approach converts high-value customers others lose. Farhan is the trajectory story: up 57% in six months after moving to the wholesale desk. The bottom four sellers average just 19% conversion on identical footfall.',
      action: 'Have Kavita run two floor-training sessions on her bridal consultation method, and pair the two lowest converters with her counter for a fortnight.',
      expected: 'Lifting the bottom four to just 25% conversion adds roughly ₹7.5L in monthly sales without a single extra walk-in.',
    },
    outcome: {
      metrics: [
        { label: 'Monthly Sales Upside', display: '₹7.5L', num: 750000, format: 'inr', tone: 'gold' },
        { label: 'Conversion Target', display: '25%', num: 25, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '90%', num: 90, format: 'pct', tone: 'gold' },
        { label: 'Team Health', display: 'Top-Heavy', tone: 'warn' },
        { label: 'Recommended Priority', display: 'Medium', tone: 'warn' },
      ],
    },
  },

  // ── 16 ─────────────────────────────────────────────
  {
    id: 'fabric-wastage',
    emoji: '🧵',
    label: 'Fabric Wastage',
    question: 'Which fabric has the highest wastage?',
    thinking: ['Scanning Manufacturing Data…', 'Measuring Cutting Losses…', 'Locating the Waste Source…'],
    kpis: [
      { label: 'Wastage cost — Jun', value: 680000, format: 'inr', delta: 12.0, deltaLabel: 'vs May', invertDelta: true, chartId: 'fw-column', live: true },
      { label: 'Worst fabric', value: 7.8, format: 'pct', deltaLabel: 'Chiffon cutting loss', chartId: 'fw-column' },
      { label: 'Best unit', value: 2.6, format: 'pct', deltaLabel: 'Unit B overall wastage', chartId: 'fw-heat' },
      { label: 'Industry benchmark', value: 4.0, format: 'pct', chartId: 'fw-column' },
    ],
    charts: [
      {
        type: 'column', id: 'fw-column', unit: 'pct',
        title: 'Cutting wastage by fabric — June', subtitle: 'Benchmark: 4% (dashed reference in tooltip)',
        labels: ['Chiffon', 'Georgette', 'Organza', 'Silk', 'Cotton', 'Linen'],
        series: [{ name: 'Wastage %', values: [7.8, 6.4, 5.9, 3.8, 3.1, 2.7] }],
      },
      {
        type: 'heatmap', id: 'fw-heat', format: 'pct',
        title: 'Wastage % — fabric × unit', subtitle: 'Darker = more wastage',
        rows: ['Chiffon', 'Georgette', 'Silk', 'Cotton'],
        cols: ['Unit A', 'Unit B', 'Unit C', 'Unit D'],
        values: [
          [6.1, 4.2, 9.8, 7.4],
          [5.2, 3.6, 8.1, 6.3],
          [3.4, 2.8, 4.9, 3.9],
          [2.9, 2.4, 3.8, 3.2],
        ],
      },
    ],
    insight: {
      why: 'Chiffon wastage is 7.8% — nearly double the 4% benchmark — and the heatmap shows why: it\'s not the fabric, it\'s Unit C, where every fabric wastes 30–60% more than Unit B. Unit C is running slippery synthetics on older flat tables without vacuum hold-down, so layers shift during cutting.',
      action: 'Route chiffon and georgette cutting to Units B and A until Unit C\'s tables are fitted with vacuum hold-down (approx ₹3.5L one-time cost).',
      expected: 'Cuts wastage cost from ₹6.8L to about ₹4.1L a month — the table upgrade pays for itself in six weeks.',
    },
    outcome: {
      metrics: [
        { label: 'Monthly Saving', display: '₹2.7L', num: 270000, format: 'inr', tone: 'gold' },
        { label: 'Payback Period', display: '6 weeks', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '95%', num: 95, format: 'pct', tone: 'gold' },
        { label: 'Wastage Target', display: '4.2%', num: 4.2, format: 'pct', tone: 'good' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 17 ─────────────────────────────────────────────
  {
    id: 'inventory-health',
    emoji: '📦',
    label: 'Inventory Health',
    question: 'Show inventory health.',
    thinking: ['Checking Inventory…', 'Scoring Every Category…', 'Building the Health View…'],
    kpis: [
      { label: 'Total inventory value', value: 41800000, format: 'inr', delta: 3.2, deltaLabel: 'vs May', chartId: 'ih-donut', live: true },
      { label: 'Healthy stock share', value: 71.0, format: 'pct', delta: 4.0, deltaLabel: 'vs May', chartId: 'ih-progress' },
      { label: 'Avg inventory turns', value: 5.8, format: 'raw', delta: 7.4, deltaLabel: 'annualised, vs Q1', chartId: 'ih-progress' },
      { label: 'Dead stock', value: 540000, format: 'inr', delta: -18.0, deltaLabel: 'vs May', invertDelta: true, chartId: 'ih-donut' },
    ],
    charts: [
      {
        type: 'progress', id: 'ih-progress', format: 'pct',
        title: 'Health score by category', subtitle: 'Blend of turns, age and stock-cover fit',
        max: 100,
        items: [
          { label: 'Silk Sarees', value: 91, status: 'good' },
          { label: 'Cotton Sarees', value: 84, status: 'good' },
          { label: 'Party Wear', value: 76, status: 'good' },
          { label: 'Kurtis & Sets', value: 62, status: 'warn' },
          { label: 'Winter Range', value: 38, status: 'bad' },
        ],
      },
      {
        type: 'donut', id: 'ih-donut', unit: 'inr',
        title: 'Inventory value by state', subtitle: '₹4.18Cr total on hand',
        slices: [
          { label: 'Healthy (0–60 days)', value: 29700000 },
          { label: 'Watch (60–90 days)', value: 7700000 },
          { label: 'Slow (90+ days)', value: 3860000 },
          { label: 'Dead (no sales 6m)', value: 540000 },
        ],
      },
    ],
    insight: {
      why: 'Inventory is in its best shape this year: 71% of value is in healthy fast-cycling stock, turns improved to 5.8, and dead stock fell 18% after last month\'s clearance. The two soft spots are kurtis (over-assorted — 340 designs where your top 80 do 85% of sales) and the winter range bought too early.',
      action: 'Cut the kurti assortment to the top 120 designs at reorder time, and freeze winter purchases until October — both are working-capital leaks, not sales problems.',
      expected: 'Releases about ₹5.2L of working capital and pushes turns toward 6.5 by Q3 without hurting availability.',
    },
    outcome: {
      metrics: [
        { label: 'Working Capital Released', display: '₹5.2L', num: 520000, format: 'inr', tone: 'gold' },
        { label: 'Inventory Turns Target', display: '6.5', num: 6.5, format: 'raw', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '93%', num: 93, format: 'pct', tone: 'gold' },
        { label: 'Inventory Health', display: 'Excellent', tone: 'good' },
        { label: 'Recommended Priority', display: 'Routine', tone: 'good' },
      ],
    },
  },

  // ── 18 ─────────────────────────────────────────────
  {
    id: 'manufacturing-efficiency',
    emoji: '🏭',
    label: 'Manufacturing Efficiency',
    question: 'Manufacturing efficiency report.',
    thinking: ['Scanning Manufacturing Data…', 'Reading Loom Utilisation…', 'Compiling the Report…'],
    kpis: [
      { label: 'Overall efficiency', value: 81.8, format: 'pct', delta: 2.4, deltaLabel: 'vs May', chartId: 'me-area', live: true },
      { label: 'Output — Jun', value: 84200, format: 'm', delta: 6.9, deltaLabel: 'vs May', chartId: 'me-area' },
      { label: 'Downtime — Jun', value: 214, format: 'raw', delta: -11.0, deltaLabel: 'hours, vs May', invertDelta: true, chartId: 'me-bar' },
      { label: 'On-time job-work', value: 88.6, format: 'pct', delta: 1.9, deltaLabel: 'vs May', chartId: 'me-bar' },
    ],
    charts: [
      {
        type: 'line', id: 'me-area', unit: 'pct', area: true,
        title: 'Efficiency trend — all units', subtitle: 'Weighted loom utilisation, Jan – Jun',
        labels: MONTHS,
        series: [
          { name: 'Efficiency', values: [74.2, 75.8, 77.1, 78.9, 79.4, 81.8] },
        ],
      },
      {
        type: 'hbar', id: 'me-bar', unit: 'raw',
        title: 'Downtime hours by unit — June', subtitle: 'Planned + unplanned',
        items: [
          { label: 'Unit C — Erode', value: 96 },
          { label: 'Unit D — Ichalkaranji', value: 58 },
          { label: 'Unit A — Surat', value: 38 },
          { label: 'Unit B — Bhiwandi', value: 22 },
        ],
      },
    ],
    insight: {
      why: 'Efficiency has climbed 7.6 points since January to 81.8% — but the gains are unevenly earned. Unit C alone contributes 45% of all downtime (96 hours in June), and 70 of those hours were unplanned breakdowns on its four oldest looms. Excluding Unit C, your network already runs at 86%.',
      action: 'Approve the overhaul of Unit C\'s four oldest looms during the slow first week of August (approx ₹6L), rather than spreading repairs reactively through the festive quarter.',
      expected: 'Network efficiency reaches about 86% by September — worth around ₹11L a month in additional output when festive demand peaks.',
    },
    outcome: {
      metrics: [
        { label: 'Monthly Output Upside', display: '₹11L', num: 1100000, format: 'inr', tone: 'gold' },
        { label: 'Efficiency Target', display: '86%', num: 86, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '92%', num: 92, format: 'pct', tone: 'gold' },
        { label: 'Manufacturing Health', display: 'Improving', tone: 'good' },
        { label: 'Recommended Priority', display: 'High', tone: 'warn' },
      ],
    },
  },

  // ── 19 ─────────────────────────────────────────────
  {
    id: 'regional-sales',
    emoji: '📍',
    label: 'Regional Sales',
    question: 'Which regions are buying the most?',
    thinking: ['Mapping Regional Demand…', 'Comparing State Performance…', 'Generating Business Insights…'],
    kpis: [
      { label: 'Top state — Jun', value: 6100000, format: 'inr', deltaLabel: 'Gujarat', chartId: 'rs-bar', live: true },
      { label: 'States served', value: 14, format: 'num', delta: 7.7, deltaLabel: 'vs Q1', chartId: 'rs-heat' },
      { label: 'Fastest-growing state', value: 46.0, format: 'pct', deltaLabel: 'Telangana, 6-month', chartId: 'rs-heat' },
      { label: 'South India share', value: 24.6, format: 'pct', delta: 5.2, deltaLabel: 'vs Q1', chartId: 'rs-bar' },
    ],
    charts: [
      {
        type: 'heatmap', id: 'rs-heat', format: 'inr',
        title: 'Monthly revenue by state', subtitle: 'Jan – Jun, darker = higher revenue',
        rows: ['Gujarat', 'Rajasthan', 'West Bengal', 'Maharashtra', 'Telangana', 'Tamil Nadu'],
        cols: MONTHS,
        values: [
          [5200000, 5300000, 5500000, 5600000, 5900000, 6100000],
          [3800000, 3900000, 4100000, 4300000, 4400000, 4600000],
          [3400000, 3300000, 3600000, 3700000, 3800000, 3900000],
          [2900000, 3000000, 3200000, 3300000, 3500000, 3700000],
          [1300000, 1450000, 1600000, 1700000, 1800000, 1900000],
          [1200000, 1300000, 1350000, 1500000, 1600000, 1700000],
        ],
      },
      {
        type: 'hbar', id: 'rs-bar', unit: 'inr',
        title: 'Revenue by state — June', subtitle: 'Top 6 of 14 states',
        items: [
          { label: 'Gujarat', value: 6100000 },
          { label: 'Rajasthan', value: 4600000 },
          { label: 'West Bengal', value: 3900000 },
          { label: 'Maharashtra', value: 3700000 },
          { label: 'Telangana', value: 1900000 },
          { label: 'Tamil Nadu', value: 1700000 },
        ],
      },
    ],
    insight: {
      why: 'Gujarat still anchors the business at ₹61L a month, but the growth is coming from the south: Telangana is up 46% and Tamil Nadu 42% since January, and together the southern states now take a quarter of revenue — all of it served remotely, with no dealer on the ground.',
      action: 'Appoint a South India distributor in Hyderabad this quarter and localise the catalogue (Kanjivaram-forward, lighter cottons) for the southern assortment.',
      expected: 'A local partner typically doubles a remote region\'s run-rate within two quarters — roughly ₹3.6L a month of incremental revenue.',
    },
    outcome: {
      metrics: [
        { label: 'Monthly Upside (South)', display: '₹3.6L', num: 360000, format: 'inr', tone: 'gold' },
        { label: 'Regional Growth Pace', display: '+44%', num: 44, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Medium', tone: 'warn' },
        { label: 'Confidence', display: '88%', num: 88, format: 'pct', tone: 'gold' },
        { label: 'Market Coverage', display: 'Expanding', tone: 'good' },
        { label: 'Recommended Priority', display: 'Medium', tone: 'warn' },
      ],
    },
  },

  // ── 20 ─────────────────────────────────────────────
  {
    id: 'executive-summary',
    emoji: '📊',
    label: 'Executive Summary',
    question: 'Executive business summary.',
    thinking: ['Building Executive Report…', 'Connecting Revenue Signals…', 'Writing the Board View…'],
    kpis: [
      { label: 'H1 revenue', value: 124830000, format: 'inr', delta: 17.2, deltaLabel: 'vs H1 last year', chartId: 'ex-line', live: true },
      { label: 'H1 net profit', value: 17640000, format: 'inr', delta: 21.5, deltaLabel: 'vs H1 last year', chartId: 'ex-line' },
      { label: 'Active customers', value: 1840, format: 'num', delta: 12.6, deltaLabel: 'vs Jan', chartId: 'ex-donut' },
      { label: 'Cash position', value: 21600000, format: 'inr', delta: 9.3, deltaLabel: 'vs Q1 close', chartId: 'ex-donut' },
    ],
    charts: [
      {
        type: 'line', id: 'ex-line', unit: 'inr',
        title: 'Revenue & profit — H1 2026', subtitle: 'Profit growing faster than revenue',
        labels: MONTHS,
        series: [
          { name: 'Revenue', values: [17800000, 18900000, 20400000, 21200000, 22180000, 24350000] },
          { name: 'Net profit', values: [2410000, 2620000, 2890000, 3010000, 3050000, 3410000] },
        ],
      },
      {
        type: 'donut', id: 'ex-donut', unit: 'inr',
        title: 'H1 revenue mix', subtitle: 'By channel',
        slices: [
          { label: 'Wholesale', value: 67500000 },
          { label: 'Dealer Network', value: 36900000 },
          { label: 'Retail Counter', value: 12930000 },
          { label: 'Online', value: 7500000 },
        ],
      },
    ],
    insight: {
      why: 'The half closed at ₹12.48Cr revenue and ₹1.76Cr net profit, with profit growing faster than sales — your mix is shifting toward silk and party wear where the margins live. The three risks worth board attention: cotton supply concentration (one supplier), Unit C\'s downtime, and two dealer receivables past 45 days.',
      action: 'Carry three motions into H2: a second cotton supplier, the Unit C loom overhaul in August, and a receivables cap of 45 days on dealer consignments.',
      expected: 'A clean run at ₹16.5Cr for H2 — a ₹29Cr year, up 19% — with the three known risks closed before the festive quarter.',
    },
    outcome: {
      metrics: [
        { label: 'Full-Year Forecast', display: '₹29Cr', num: 290000000, format: 'inr', tone: 'gold' },
        { label: 'Profit Growth Pace', display: '+21%', num: 21, format: 'pct', tone: 'good' },
        { label: 'Risk Level', display: 'Low', tone: 'good' },
        { label: 'Confidence', display: '95%', num: 95, format: 'pct', tone: 'gold' },
        { label: 'Business Health', display: 'Excellent', tone: 'good' },
        { label: 'Recommended Priority', display: '3 Board Actions', tone: 'warn' },
      ],
    },
  },
]

// The Question Library — 15 of the 20 experiences, ordered as a story:
// sales → profit → customers → inventory → operations → the full report.
const LIBRARY_IDS = [
  'sales-drop',
  'month-compare',
  'profit-products',
  'margin-category',
  'top-customers',
  'top-dealer',
  'restock-inventory',
  'stockout-7-days',
  'fabric-demand',
  'saree-collection',
  'regional-sales',
  'employee-sales',
  'delayed-orders',
  'manufacturing-efficiency',
  'monthly-report',
]

export const LIBRARY_QUESTIONS = LIBRARY_IDS.map(id =>
  QUESTIONS.find(q => q.id === id)
)
