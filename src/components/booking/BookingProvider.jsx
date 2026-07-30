import { createContext, useContext, useState, useCallback } from 'react'
import BookDemoModal from './BookDemoModal'

// One booking modal for the whole site. Any component calls useBooking()
// .openBooking() to raise it (hero, section CTAs, closing band). Keeping a
// single instance at app root means the form, its states, and the WhatsApp
// hand-off live in exactly one place.
const BookingContext = createContext(null)

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within <BookingProvider>')
  return ctx
}

export default function BookingProvider({ children }) {
  const [open, setOpen] = useState(false)
  const openBooking = useCallback(() => setOpen(true), [])
  const closeBooking = useCallback(() => setOpen(false), [])

  return (
    <BookingContext.Provider value={{ openBooking, closeBooking }}>
      {children}
      <BookDemoModal open={open} onClose={closeBooking} />
    </BookingContext.Provider>
  )
}
