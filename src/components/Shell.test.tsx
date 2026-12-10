import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import Header from './Header'
import Footer from './Footer'
import AppErrorBoundary from './AppErrorBoundary'

describe('shell', () => {
  afterEach(() => vi.restoreAllMocks())

  test('header, footer and brand', () => {
    render(
      <>
        <Header />
        <Footer />
      </>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Loan EMI Calculator' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kistly home' })).toBeInTheDocument()
    expect(screen.getByText('© 2026 Kistly. All rights reserved.')).toBeInTheDocument()
    expect(screen.getByText(/This calculator gives an estimate for information only/)).toBeInTheDocument()
  })

  test('error boundary shows failure screen with other calculators', () => {
    const Boom = () => {
      throw new Error('x')
    }
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <AppErrorBoundary>
        <Boom />
      </AppErrorBoundary>,
    )
    expect(screen.getByRole('heading', { name: 'We couldn’t load the calculator' })).toBeInTheDocument()
    for (const name of ['Car Depreciation', 'Loan Eligibility', 'Credit Card Interest', 'Fixed Deposit Returns']) {
      expect(screen.getByRole('link', { name: new RegExp(name) })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See all calculators' })).toBeInTheDocument()
  })

  test('renders children when nothing throws', () => {
    render(
      <AppErrorBoundary>
        <p>fine</p>
      </AppErrorBoundary>,
    )
    expect(screen.getByText('fine')).toBeInTheDocument()
  })
})
