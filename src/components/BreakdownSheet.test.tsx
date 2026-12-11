import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

test('opens, closes on Escape, returns focus', async () => {
  const user = userEvent.setup(); render(<App />)
  const btn = screen.getByRole('button', { name:'Breakdown' }); await user.click(btn)
  expect(screen.getByRole('dialog', { name:'EMI breakdown' })).toHaveTextContent('Total payable')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull(); expect(btn).toHaveFocus()
})
test('invalid form shows Fix now', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.clear(screen.getByLabelText('Loan amount'))
  await user.click(screen.getByRole('button', { name:'Fix now' }))
  expect(screen.getByLabelText('Loan amount')).toHaveFocus()
})
test('focus moves to close button and Tab stays inside', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('button', { name:'Breakdown' }))
  const close = screen.getByRole('button', { name:'Close breakdown' })
  expect(close).toHaveFocus()
  await user.tab()
  expect(screen.getByRole('button', { name:'See year-by-year schedule' })).toHaveFocus()
  await user.tab()
  expect(close).toHaveFocus()
  await user.tab({ shift:true })
  expect(screen.getByRole('button', { name:'See year-by-year schedule' })).toHaveFocus()
})
test('backdrop click closes and body scroll is restored', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('button', { name:'Breakdown' }))
  expect(document.body.style.overflow).toBe('hidden')
  await user.click(screen.getByTestId('sheet-backdrop'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.body.style.overflow).toBe('')
})
test('schedule button closes the sheet', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('button', { name:'Breakdown' }))
  await user.click(screen.getByRole('button', { name:'See year-by-year schedule' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('heading', { name:'Repayment schedule' })).toHaveFocus()
})
