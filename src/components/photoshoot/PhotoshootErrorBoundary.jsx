import { Component } from 'react'

// ─────────────────────────────────────────────────────────────────────────────
// PhotoshootErrorBoundary
//
// A render error anywhere in the section (canvas/mask generation, asset
// resolution, a lazy-chunk load failure) previously had no boundary above it,
// so React would unmount the entire app, not just this section. Class
// component is required here — React has no hook-based error boundary API.
//
// Scoped to this section only, consistent with the architecture's "no child
// reaches into global state / section is fully self-contained" rule — Hero
// and Navbar are unaffected by a Photoshoot render failure and vice versa.
// ─────────────────────────────────────────────────────────────────────────────
export default class PhotoshootErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          className="relative py-24 lg:py-32"
          style={{ backgroundColor: 'var(--bg-secondary)' }}
        >
          <div className="w-full max-w-7xl mx-auto px-6 lg:px-10 text-center">
            <p
              className="text-[15px]"
              style={{ color: 'var(--text-muted)' }}
            >
              The AI Photoshoot Studio couldn't load. Please refresh the page.
            </p>
          </div>
        </section>
      )
    }

    return this.props.children
  }
}
