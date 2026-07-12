// The demo's single source of truth: the instruction that types itself into
// the conversation, and the entities the AI recognizes *while* it is being
// typed. Each recognition fires the moment its token finishes typing
// (`at` = character index where the token completes), so understanding
// happens during reading, never after it.
export const PROMPT_TEXT = [
  'Create an order for Rahul Textiles.',
  '• 500 Kurtis',
  '• Blue',
  '• Sizes M & XL',
  '• Delivery Date: 15 December',
].join('\n')

export const RECOGNITIONS = [
  { token: 'Rahul Textiles', label: 'Customer' },
  { token: '500', label: 'Quantity' },
  { token: 'Blue', label: 'Color' },
  { token: '15 December', label: 'Delivery Date' },
].map(r => ({ ...r, at: PROMPT_TEXT.indexOf(r.token) + r.token.length }))

// The AI's working memory — every extracted value becomes a floating chip
// that orbits the core while the engine reasons, then flies into the ERP
// workspace once the documents are ready.
export const MEMORY_TOKENS = ['Rahul Textiles', '500', 'Blue', 'M', 'XL', '15 December']

// The reasoning chain the AI walks once the instruction is understood —
// exactly one node active at a time. Durations vary slightly so the engine
// reads as genuine thought, never a uniform loading tick.
export const REASONING_STEPS = [
  { label: 'Receiving Request', ms: 260 },
  { label: 'Understanding Intent', ms: 290 },
  { label: 'Finding Customer', ms: 270 },
  { label: 'Checking Product', ms: 260 },
  { label: 'Checking Inventory', ms: 330 },
  { label: 'Validating Information', ms: 290 },
  { label: 'Preparing Documents', ms: 320 },
]

// The Sales Order the AI operates once its memory lands in the workspace.
// Field order = the order the AI cursor visits them. Control types drive
// the interaction: text fields type, selects open real dropdowns and walk
// their options, checks tick sizes one by one, date opens a calendar.
// IDs stay consistent with the memory chips and document names used
// earlier in the experience (SO-1042 / INV-2210).
// The automation sequence: once the Sales Order is created, the AI chains
// the rest of the paperwork one document at a time. Summaries reuse the
// exact values filled into the order (500 × ₹450 + 5% GST = ₹2,36,250).
// `details` power the final success stack, where visitors can open each
// document and inspect what the AI wrote.
export const DOCUMENT_CASCADE = [
  {
    key: 'so',
    title: 'Sales Order',
    id: 'SO-1042',
    summary: 'Rahul Textiles · 500 Kurtis · Blue',
    icon: 'order',
    details: [
      ['Customer', 'Rahul Textiles'],
      ['Product', 'Kurti — Blue'],
      ['Quantity', '500 pcs'],
      ['Sizes', 'M, XL'],
      ['Rate', '₹450 / pc'],
      ['Delivery', '15 December 2026'],
    ],
  },
  {
    key: 'job',
    title: 'Job Slip',
    id: 'JS-0873',
    summary: 'Cutting & stitching · 500 pcs · M, XL',
    icon: 'job',
    details: [
      ['Process', 'Cutting & stitching'],
      ['Quantity', '500 pcs'],
      ['Sizes', 'M, XL'],
      ['Due', '10 December 2026'],
    ],
  },
  {
    key: 'inv',
    title: 'Invoice',
    id: 'INV-2210',
    summary: '₹2,36,250 incl. 5% GST',
    icon: 'invoice',
    details: [
      ['Subtotal', '₹2,25,000'],
      ['GST (5%)', '₹11,250'],
      ['Total', '₹2,36,250'],
      ['Terms', 'Net 15'],
    ],
  },
  {
    key: 'cust',
    title: 'Customer Record',
    id: 'CUST-0917',
    summary: 'Rahul Textiles · Surat · GSTIN linked',
    icon: 'customer',
    details: [
      ['Business', 'Rahul Textiles'],
      ['City', 'Surat'],
      ['GSTIN', '24ABCDE1234F1Z5'],
      ['Status', 'Synced to CRM'],
    ],
  },
  {
    key: 'del',
    title: 'Delivery Record',
    id: 'DL-0448',
    summary: '15 December · Surat Main Warehouse',
    icon: 'delivery',
    details: [
      ['Ship from', 'Surat Main Warehouse'],
      ['Ship by', '13 December 2026'],
      ['Delivery', '15 December 2026'],
      ['Mode', 'Road — FTL'],
    ],
  },
]

// Manual entry of five linked records vs one typed sentence.
export const TIME_SAVED_SECONDS = 163 // 2m 43s

// Ambient ERP life: quiet background notifications that drip in while the
// AI operates — side effects of the automation happening off-screen. Shown
// one at a time in the workspace's corner; never competing with the main
// animation.
export const BACKGROUND_NOTIFICATIONS = [
  'Inventory Reserved',
  'Invoice Saved',
  'GST Applied',
  'Customer Synced',
  'Email Prepared',
  'Barcode Generated',
  'Payment Terms Added',
]

// `validation` marks the important fields: the moment the AI finishes one,
// a circular confidence indicator draws in beside its label while the
// cursor moves on — verification in parallel, never interrupting the flow.
export const SALES_ORDER_FIELDS = [
  {
    key: 'customer',
    label: 'Customer',
    type: 'select',
    value: 'Rahul Textiles',
    options: ['Kanchan Sarees', 'Meera Fabrics', 'Rahul Textiles'],
    validation: { label: 'Customer Found', percent: 98 },
  },
  {
    key: 'product',
    label: 'Product',
    type: 'select',
    value: 'Kurti',
    options: ['Anarkali', 'Kurti', 'Saree'],
    validation: { label: 'Product Matched', percent: 99 },
  },
  {
    key: 'quantity',
    label: 'Quantity',
    type: 'text',
    value: '500 pcs',
    validation: { label: 'Inventory Available', percent: 100 },
  },
  { key: 'color', label: 'Color', type: 'text', value: 'Blue', swatch: '#4A6FA5' },
  {
    key: 'sizes',
    label: 'Sizes',
    type: 'checks',
    span: 2,
    options: ['S', 'M', 'L', 'XL', 'XXL'],
    value: ['M', 'XL'],
  },
  {
    key: 'delivery',
    label: 'Delivery Date',
    type: 'date',
    value: '15 December 2026',
    day: 15,
    year: 2026,
    monthIndex: 11,
    monthLabel: 'December 2026',
    validation: { label: 'Schedule Confirmed', percent: 97 },
  },
  {
    key: 'warehouse',
    label: 'Warehouse',
    type: 'select',
    value: 'Surat Main',
    options: ['Surat Main', 'Mumbai Depot'],
  },
  {
    key: 'gst',
    label: 'GST',
    type: 'text',
    value: '5% — ₹11,250',
    validation: { label: 'GST Calculated', percent: 100 },
  },
  {
    key: 'invoice',
    label: 'Invoice Number',
    type: 'text',
    value: 'INV-2210',
    validation: { label: 'Pricing Verified', percent: 99 },
  },
  { key: 'orderId', label: 'Order ID', type: 'text', value: 'SO-1042' },
  {
    key: 'employee',
    label: 'Assigned Employee',
    type: 'select',
    value: 'Priya Sharma',
    options: ['Amit Verma', 'Priya Sharma'],
    dropUp: true,
  },
]
