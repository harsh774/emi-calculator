import { render, screen, within, renderHook, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Schedule } from './Schedule'
import { OfflineBanner } from './OfflineBanner'
import { useOnline } from '../hooks/useOnline'
import { simulateLoan } from '../lib/loan'

const rows = () => simulateLoan(2500000, 8.5, 240, 0, 0, 'tenure').rows

test('shows 5 years then all', async () => {
  const user = userEvent.setup()
  render(<Schedule rows={rows()} hasPre={false} online onDownload={() => {}} />)
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(6)
  await user.click(screen.getByRole('button', { name: 'Show all 20 years' }))
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(21)
  expect(screen.getByRole('button', { name: 'Show first 5 years' })).toBeInTheDocument()
})

test('offline keeps the table and disables download', () => {
  render(<Schedule rows={rows()} hasPre={false} online={false} onDownload={() => {}} />)
  expect(screen.getByRole('table')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Download PDF/ })).toBeDisabled()
  expect(screen.getByText('Available when you are online')).toBeInTheDocument()
})

test('online download calls handler and shows no note', async () => {
  const user = userEvent.setup()
  const onDownload = vi.fn()
  render(<Schedule rows={rows()} hasPre={false} online onDownload={onDownload} />)
  await user.click(screen.getByRole('button', { name: /Download PDF/ }))
  expect(onDownload).toHaveBeenCalled()
  expect(screen.queryByText('Available when you are online')).toBeNull()
})

test('part-payment note only when hasPre', () => {
  const { rerender } = render(<Schedule rows={rows()} hasPre={false} online onDownload={() => {}} />)
  expect(screen.queryByText(/includes it under Principal/)).toBeNull()
  rerender(<Schedule rows={rows()} hasPre online onDownload={() => {}} />)
  expect(screen.getByText(/includes it under Principal/)).toBeInTheDocument()
})

test('useOnline follows events', () => {
  const { result } = renderHook(() => useOnline())
  const setOnline = (v: boolean) => Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => v })
  act(() => { setOnline(false); window.dispatchEvent(new Event('offline')) })
  expect(result.current).toBe(false)
  act(() => { setOnline(true); window.dispatchEvent(new Event('online')) })
  expect(result.current).toBe(true)
})

test('banner copy', () => {
  render(<OfflineBanner />)
  expect(screen.getByRole('status')).toHaveTextContent('You are offline.')
  expect(screen.getByRole('status')).toHaveTextContent('Downloading the schedule comes back when you reconnect.')
})
