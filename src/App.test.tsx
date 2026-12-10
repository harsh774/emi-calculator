import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

const setOnline = (v: boolean) => {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => v })
  act(() => { window.dispatchEvent(new Event(v ? 'online' : 'offline')) })
}

afterEach(() => setOnline(true))

test('renders header, brand link and footer', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1, name: 'Loan EMI Calculator' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Kistly home' })).toBeInTheDocument()
  expect(screen.getByText('© 2026 Kistly. All rights reserved.')).toBeInTheDocument()
})

test('defaults show the chart scrubber and a 5-year schedule', () => {
  render(<App />)
  expect(screen.getByRole('slider', { name: 'Move through the loan' })).toBeInTheDocument()
  expect(screen.getAllByRole('row')).toHaveLength(6)
})

test('clearing the amount shows placeholders and no table', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.clear(screen.getByLabelText('Loan amount'))
  expect(screen.getByText('The graph appears once your loan details are valid.')).toBeInTheDocument()
  expect(screen.getByText('The schedule appears once your loan details are valid.')).toBeInTheDocument()
  expect(screen.queryByRole('table')).toBeNull()
})

test('offline shows banner, disables download, keeps table', () => {
  render(<App />)
  setOnline(false)
  expect(screen.getByText(/You are offline\./)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Download PDF/ })).toBeDisabled()
  expect(screen.getByRole('table')).toBeInTheDocument()
})

test('schedule section has id', () => {
  const { container } = render(<App />)
  const el = container.querySelector('#schedule')
  expect(el).not.toBeNull()
  expect(container.querySelectorAll('#schedule')).toHaveLength(1)
  expect(within(el as HTMLElement).getByRole('table')).toBeInTheDocument()
})

test('breakdown sheet closes when the amount is cleared', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('button', { name: 'Breakdown' }))
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('Loan amount'), { target: { value: '' } })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.body.style.overflow).not.toBe('hidden')
})
