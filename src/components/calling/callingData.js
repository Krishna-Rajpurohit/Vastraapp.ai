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

// "Listen to Sam" narration — the real recording at public/assets/audio/.
// Sentences are highlighted in sync with playback, paced proportionally to
// each sentence's length across the audio's actual duration.
// ponytail: placeholder transcript — replace with the recording's real
// sentences (same array shape); sync adapts automatically.
export const SAM_AUDIO_SRC = '/assets/audio/sam_audio.mp3'

export const SAM_INTRO = [
  "Hey there! I'm Sam, your AI calling agent at VastraApp.",
  'Think of me as the newest member of your sales team — one who never gets tired of making calls.',
  'Every day, I reach out to your customers and wholesalers with a warm, professional voice.',
  'I introduce your latest collections, share catalogues, and confirm orders.',
  'When customers have questions, I answer them right away.',
  'And while we talk, I carefully note every response — feedback, requests, and follow-ups.',
  'Nothing ever gets lost. Every conversation is saved and organized for your team.',
  'By the end of the day, your call summaries and follow-up lists are ready in your dashboard.',
  'So your team can focus on growing the business, while I handle the repetitive calls.',
  "Ready to hear how I can help? Book a live demo — let's talk.",
]

// Text mode — suggestion chips and Sam's canned replies.
export const TEXT_PROMPTS = [
  {
    prompt: 'Call all premium wholesalers',
    reply:
      "Starting now — 24 premium wholesalers are on today's list. You'll get a summary card for every conversation.",
  },
  {
    prompt: "Follow up with yesterday's leads",
    reply:
      "Calling yesterday's 9 leads. Two already confirmed interest — I've flagged them for your sales team.",
  },
  {
    prompt: 'Introduce our new saree collection',
    reply:
      "I'll walk each customer through the new saree collection and record who wants photos, prices or samples.",
  },
  {
    prompt: "Generate today's call summary",
    reply:
      "Today: 26 calls, 19 answered. 12 interested in the festive range, 5 follow-ups booked, 2 orders confirmed. Full report is in your dashboard.",
  },
]

// Fallback when the visitor types their own prompt.
export const GENERIC_REPLY =
  "Consider it done — I'll make those calls, keep every conversation organized, and hand you a clean summary when I'm finished."
