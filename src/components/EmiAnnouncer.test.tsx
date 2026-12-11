import { act, fireEvent, render, screen } from '@testing-library/react'
import App from '../App'

afterEach(() => vi.useRealTimers())

test('announces the EMI once typing pauses', () => {
  vi.useFakeTimers()
  render(<App />)
  const live = document.querySelector('p[aria-live="polite"]')!
  expect(live).toHaveTextContent('Monthly EMI ₹21,696')
  const amount = screen.getByLabelText('Loan amount')
  fireEvent.change(amount, { target: { value: '30,00,000' } })
  act(() => { vi.advanceTimersByTime(300) })
  expect(live).toHaveTextContent('Monthly EMI ₹21,696')
  act(() => { vi.advanceTimersByTime(300) })
  expect(live).not.toHaveTextContent('₹21,696')
  expect(live).toHaveTextContent(/^Monthly EMI ₹/)
  fireEvent.change(amount, { target: { value: '' } })
  act(() => { vi.advanceTimersByTime(600) })
  expect(live).toHaveTextContent('Fix 1 field to see your EMI')
})
