import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { downloadReport } from './pdf/downloadReport'

vi.mock('./pdf/downloadReport', () => ({ downloadReport: vi.fn() }))
const dl = vi.mocked(downloadReport)
beforeEach(() => { dl.mockReset(); dl.mockResolvedValue(undefined) })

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
  expect(screen.getByRole('slider', { name: 'Drag to any point in the loan' })).toBeInTheDocument()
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

test('download click builds the report once', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('button', { name: 'Download PDF' }))
  await waitFor(() => expect(dl).toHaveBeenCalledTimes(1))
  expect(typeof dl.mock.calls[0][0].generatedOn).toBe('string')
})

test('button shows Preparing PDF… while pending, then recovers', async () => {
  let done!: () => void
  dl.mockReturnValue(new Promise<void>((r) => { done = r }))
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('button', { name: 'Download PDF' }))
  const busy = await screen.findByRole('button', { name: 'Preparing PDF…' })
  expect(busy).toBeDisabled()
  expect(busy).toHaveAttribute('aria-busy', 'true')
  fireEvent.click(busy)
  expect(dl).toHaveBeenCalledTimes(1)
  await act(async () => { done() })
  const back = await screen.findByRole('button', { name: 'Download PDF' })
  expect(back).toBeEnabled()
  expect(back).not.toHaveAttribute('aria-busy', 'true')
})

test('failed download shows an alert and retry clears it', async () => {
  dl.mockRejectedValueOnce(new Error('boom'))
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('button', { name: 'Download PDF' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t create the PDF. Try again.')
  expect(screen.getByRole('button', { name: 'Download PDF' })).toBeEnabled()
  let done!: () => void
  dl.mockReturnValue(new Promise<void>((r) => { done = r }))
  await user.click(screen.getByRole('button', { name: 'Download PDF' }))
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  await act(async () => { done() })
})
