import { Component, type ErrorInfo, type ReactNode } from 'react'
import OtherCalculators from './OtherCalculators'
import Header from './Header'
import Footer from './Footer'
import '../styles/shell.css'

type State = { failed: boolean }

export default class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="shell-page">
        <Header />
        <main className="shell-main">
          <section className="shell-card shell-failed">
            <div aria-hidden="true" className="shell-failed-icon">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.01" />
              </svg>
            </div>
            <div role="alert" className="shell-failed-msg">
              <h2>We couldn’t load the calculator</h2>
            <p>Something went wrong on our side. Try again, and if it keeps happening, come back in a few minutes.</p>
            </div>
            <button type="button" className="shell-retry" onClick={() => window.location.reload()}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
              </svg>
              Try again
            </button>
          </section>
          <OtherCalculators />
        </main>
        <Footer />
      </div>
    )
  }
}
