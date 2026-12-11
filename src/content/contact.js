// Single source of truth for the "Book a Demo" phone CTA used across the
// site (Navbar, feature sections, launch page). Number confirmed by Vikash
// 2026-07-17. The Footer's registered-office contact (Vikas Rajpurohit,
// +91 88494 98178) is a separate, verified detail and lives in Footer.jsx.
export const BOOK_DEMO_PHONE_DISPLAY = '+91 73838 77238'
export const BOOK_DEMO_HREF = 'tel:+917383877238'

// VastraApp MCP enquiries (number from the MCP launch brief).
export const MCP_PHONE_DISPLAY = '80 87 21 22 23'
export const MCP_PHONE_HREF = 'tel:+918087212223'
export const VASTRAAPP_SITE_DISPLAY = 'www.vastraapp.com'
export const VASTRAAPP_SITE_HREF = 'https://www.vastraapp.com/'

// WhatsApp is the live sales channel. The booking modal delivers every lead
// here with the fields pre-filled — real delivery, no backend required on a
// static host. ponytail: swap buildWhatsappBookingUrl() for a POST to a real
// endpoint (Formspree/own API) if/when server-side capture is wanted.
export const WHATSAPP_NUMBER = '917383877238'
export const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}`

export function buildWhatsappBookingUrl({ name, company, businessType, whatsapp, email, message }) {
  const lines = [
    "Hello VastraApp.ai team — I'd like to book a live demo.",
    '',
    `Name: ${name}`,
    `Company: ${company}`,
    `Business type: ${businessType}`,
    `WhatsApp: ${whatsapp}`,
  ]
  if (email) lines.push(`Email: ${email}`)
  if (message) lines.push('', `Message: ${message}`)
  return `${WHATSAPP_HREF}?text=${encodeURIComponent(lines.join('\n'))}`
}
