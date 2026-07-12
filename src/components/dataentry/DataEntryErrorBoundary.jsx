import { Component } from 'react'

// Same pattern as MISErrorBoundary — a render error inside the experience
// must not white-screen the tab.
export default class DataEntryErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section
          className="relative py-24 lg:py-32 min-h-screen flex items-center"
          style={{ backgroundColor: 'var(--bg-primary)' }}
        >
          <div className="w-full max-w-7xl mx-auto px-6 lg:px-10 text-center">
            <p className="text-[15px]" style={{ color: 'var(--text-muted)' }}>
              The AI Data Entry Operator couldn't load. Please refresh the page.
            </p>
          </div>
        </section>
      )
    }

    return this.props.children
  }
}
