// Single source of truth for every route's SEO metadata. Consumed twice:
//  - at runtime by <Seo/> (src/seo/Seo.jsx) — title/description/canonical/
//    robots on client-side navigation;
//  - at build time by scripts/generate-route-html.js — emits a real
//    dist/<route>/index.html per route with the full head (incl. Open Graph,
//    Twitter Card, JSON-LD) baked in, because social scrapers don't run JS.
//
// Adding a route to App.jsx? Add its entry here too — the build script emits
// only the paths listed here, so a missing entry means the deep link 404s in
// production. Plain JS only (no JSX): Node imports this file directly.

// Canonical origin — the one place the production domain is defined.
// robots.txt and sitemap.xml (public/) repeat it as literals; if the domain
// ever changes, update those two files as well.
export const SITE_ORIGIN = 'https://vastraapp.ai'
export const SITE_NAME = 'VastraApp.ai'
export const DEFAULT_OG_IMAGE = '/og/og-default.jpg'

const ORGANIZATION = {
  '@type': 'Organization',
  name: 'VastraApp.ai',
  legalName: 'Charmeuse Technologies Pvt. Ltd.',
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/favicon-512.png`,
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-73838-77238',
    contactType: 'sales',
    areaServed: 'IN',
  },
  sameAs: ['https://www.linkedin.com/company/vastraapp/'],
}

const service = (name, description) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name,
  description,
  provider: ORGANIZATION,
  areaServed: 'IN',
})

// FAQ copy for the dedicated feature pages — single source of truth: rendered
// on the page by <FeatureDetails> AND emitted as FAQPage schema. Keep answers
// honest (pre-launch product): no pricing, no delivery-time promises.
export const PHOTOSHOOT_FAQ = [
  {
    q: 'Do I need to hire models or book a studio?',
    a: 'No. A clear photo of your fabric is all the AI needs — it styles the fabric onto a photorealistic model in a professional studio setting, so there is no model booking, no studio rental, and no shoot day.',
  },
  {
    q: 'What images do I get from one fabric?',
    a: 'A full campaign set from a single fabric: hero shot, editorial, lifestyle, marketplace listing, Instagram portrait, close-up detail, walking pose and rear view — the shots a catalog, website, and social feed all need.',
  },
  {
    q: 'What do I need to provide?',
    a: 'Just a plain, well-lit photo of the fabric itself. The AI reads the weave, print, and drape from that one image.',
  },
  {
    q: 'Can I try it before booking a demo?',
    a: 'Yes — the interactive studio runs right in your browser. Pick a fabric, choose a camera angle, and watch the gallery generate.',
  },
]

export const MIS_FAQ = [
  {
    q: 'What kinds of questions can I ask?',
    a: 'Everyday business questions in plain language — sales and profit trends, stock and dispatch status, payment collections, best-selling designs, agent performance. If you would ask your accountant or manager, you can ask the assistant.',
  },
  {
    q: 'Do I need to know Excel or BI software?',
    a: 'No. You ask in plain words; the assistant builds the charts, KPIs, and tables itself and explains what they mean and what to do next.',
  },
  {
    q: 'What reports does it produce?',
    a: 'Live dashboards for any question you ask, plus a compiled monthly MIS report covering sales, profitability, stock, dispatch, and receivables.',
  },
  {
    q: 'Can I see it working right now?',
    a: 'Yes — the interactive demo runs in your browser. Choose a question from the library and watch the assistant think, build the dashboard, and compile the report.',
  },
]

export const MCP_FAQ = [
  {
    q: 'Which AI assistants does VastraApp MCP work with?',
    a: 'ChatGPT and Claude. You connect your VastraApp account using MCP and then ask your questions inside the AI chat you already use.',
  },
  {
    q: 'What can I ask about?',
    a: 'Everyday business questions in simple language — sales orders, design stock availability, pieces in stock, and your top customers.',
  },
  {
    q: 'How do I get started?',
    a: 'Call us on 80 87 21 22 23 or visit www.vastraapp.com and our team will help you connect your VastraApp account.',
  },
]

const faqPage = faqs => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
})

// Keyed by pathname (no trailing slash). '*' is the not-found fallback.
export const SEO_CONFIG = {
  '/': {
    title: 'VastraApp.ai — AI Workforce for Textile Businesses',
    description:
      'From data entry to business insights, photoshoots to customer communication, VastraApp.ai helps textile businesses automate operations, save time, and grow faster.',
    jsonLd: [
      { '@context': 'https://schema.org', ...ORGANIZATION },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_ORIGIN,
      },
      // VastraApp MCP lives as a homepage section (#vastraapp-mcp).
      service(
        'VastraApp MCP',
        'Connects a VastraApp account to ChatGPT or Claude via the Model Context Protocol for conversational textile business insights.'
      ),
      faqPage(MCP_FAQ),
    ],
  },
  '/ai-model-photoshoot': {
    title: 'AI Model Photoshoot for Textile Businesses | VastraApp.ai',
    description:
      'Turn a plain fabric photo into a professional on-model photoshoot in minutes — no models, no studio. AI-generated campaign imagery for textile and apparel businesses.',
    jsonLd: [
      service(
        'AI Model Photoshoot',
        'AI-generated fashion model photoshoots from fabric photos for textile businesses.'
      ),
      faqPage(PHOTOSHOOT_FAQ),
    ],
  },
  '/ai-model-photoshoot/studio': {
    title: 'AI Photoshoot Studio — Live Interactive Demo | VastraApp.ai',
    description:
      'Pick a fabric, choose a camera angle, and watch the AI style a model and generate a full campaign gallery — live in your browser.',
  },
  '/ai-mis-assistant': {
    title: 'AI MIS Assistant — Business Insights for Textile Businesses | VastraApp.ai',
    description:
      'Ask business questions in plain language and get live dashboards, KPIs, and monthly MIS reports — an AI business analyst for your textile trade.',
    jsonLd: [
      service(
        'AI MIS Assistant',
        'AI business-intelligence assistant that answers plain-language questions with live dashboards and MIS reports.'
      ),
      faqPage(MIS_FAQ),
    ],
  },
  '/mis-assistant-demo': {
    title: 'AI MIS Assistant — Interactive Demo | VastraApp.ai',
    description:
      'Choose a business question and watch the AI think, build a live dashboard, and compile your monthly MIS report.',
  },
  '/ai-data-entry-demo': {
    title: 'AI Data Entry Operator — Live Demo | VastraApp.ai',
    description:
      'Watch the AI read a plain-language order and complete an ERP sales order end to end — documents generated, hours saved.',
  },
  '/launch-assistant': {
    title: 'Launch the Live AI Assistant | VastraApp.ai',
    description:
      'The live VastraApp.ai assistant is onboarding early textile businesses now. Book a demo to be among the first.',
    // Placeholder page — keep out of the index until the real product ships.
    robots: 'noindex',
  },
  '*': {
    title: 'Page Not Found | VastraApp.ai',
    description: 'This page does not exist on VastraApp.ai.',
    robots: 'noindex',
  },
}

/** Config entry for a pathname, tolerating a trailing slash. */
export function seoFor(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return { path, entry: SEO_CONFIG[path] ?? SEO_CONFIG['*'], known: Boolean(SEO_CONFIG[path]) }
}
