import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

test('defaults show the EMI', () => {
  render(<App />)
  expect(screen.getByRole('region', { name:'Result' })).toHaveTextContent('₹21,696')
})
test('error appears after blur and replaces the result', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.clear(screen.getByLabelText('Loan amount'))
  expect(screen.queryByText('Enter a loan amount', { selector:'p' })).toBeNull()
  await user.tab()
  expect(screen.getByLabelText('Loan amount')).toHaveAttribute('aria-invalid', 'true')
  const result = screen.getByRole('region', { name:'Result' })
  expect(result).toHaveTextContent('Check your loan details'); expect(result).not.toHaveTextContent('₹21,696')
})
test('error item focuses its field', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.clear(screen.getByLabelText('Loan amount')); await user.tab()
  await user.click(screen.getByRole('button', { name:/Loan amount/ }))
  expect(screen.getByLabelText('Loan amount')).toHaveFocus()
})
test('years to months with an out-of-range value', async () => {
  const user = userEvent.setup(); render(<App />)
  const t = screen.getByLabelText('Loan tenure'); await user.clear(t); await user.type(t, '45'); await user.tab()
  await user.click(screen.getByRole('button', { name:'Months' }))
  expect(t).toHaveValue('540'); expect(screen.getByText('Tenure can be at most 480 months')).toBeInTheDocument()
})
test('existing loan and part-payment', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('switch', { name:'Already paying this loan?' }))
  await user.type(screen.getByLabelText('EMIs paid so far'), '36'); await user.type(screen.getByLabelText('Part-payment'), '200000')
  expect(screen.getByRole('region', { name:'Result' })).toHaveTextContent('Interest saved')
  await user.click(screen.getByRole('radio', { name:/Lower my EMI/ }))
  expect(screen.getByRole('region', { name:'Result' })).toHaveTextContent('₹19,839')
})
