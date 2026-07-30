/* ── AI Calling Agent (Sam) — experience script ───────────────────────────
   All copy that drives the living stage and the communication panel lives
   here, the imageSearchData / experienceScript pattern: components stay
   pure choreography, the words stay editable in one place. */

// Rotating idle speech bubbles (Scene 3) — cycled every ~4.5s while Sam
// is between calls.
export const IDLE_BUBBLES = [
  { emoji: '👋', text: "Hey there! I'm Sam." },
  { emoji: '📞', text: 'Calling your customers…' },
  { emoji: '✨', text: 'Introducing your latest collection.' },
  { emoji: '📝', text: "I've noted their feedback." },
  { emoji: '📦', text: "Confirming today's orders." },
  { emoji: '💬', text: 'Answering customer questions.' },
  { emoji: '📅', text: 'Scheduling follow-up calls.' },
  { emoji: '✅', text: 'Your follow-up list is ready.' },
  { emoji: '📊', text: 'Call summary generated.' },
  { emoji: '🤝', text: 'Another customer successfully assisted.' },
]

// Live call simulation scripts (Scene 5) — each cycle plays one scenario:
// ring → Sam speaks → customer responds → outcome logged → success.
export const CALL_SCENARIOS = [
  {
    customer: 'Mehta Textiles',
    samLine: "Hello! We'd like to introduce our latest festive collection.",
    customerLine: 'Sounds great — send me the highlights.',
    outcome: 'Customer interested',
    followUp: 'Follow-up requested',
  },
  {
    customer: 'Shree Fabrics',
    samLine: 'Would you like to receive our updated catalogue?',
    customerLine: 'Yes, please share the PDF.',
    outcome: 'Catalogue PDF requested',
    followUp: 'Recorded successfully',
  },
  {
    customer: 'Anand Garments',
    samLine: 'Checking if your recent order arrived safely.',
    customerLine: 'Arrived yesterday — quality is excellent!',
    outcome: 'Positive feedback received',
    followUp: 'Thank-you recorded',
  },
  {
    customer: 'Roopam Sarees',
    samLine: 'Your preferred fabric is back in stock.',
    customerLine: 'Perfect timing — what are the rates?',
    outcome: 'Customer wants pricing',
    followUp: 'Sales team notified',
  },
]

// Feature checklist (Scene 7) — left column.
export const FEATURES = [
  'Notify customers about new collections',
  'Handle repetitive business calls',
  'Answer customer questions',
  'Capture valuable feedback',
  'Schedule follow-ups',
  'Save every conversation',
]

// "Talk to Sam" panel — each question plays its own real recording from
// public/assets/audio/ (file names are the question numbers).
export const CALL_QUESTIONS = [
  { q: 'How does VastraApp remind customers about pending payments?', src: '/assets/audio/1.mp3' },
  { q: 'How does VastraApp confirm dispatch with customers?', src: '/assets/audio/2.mp3' },
  { q: 'How does VastraApp inform customers about new collections?', src: '/assets/audio/3.mp3' },
  { q: 'How does VastraApp remind karigars about pending job slips?', src: '/assets/audio/4.mp3' },
]
