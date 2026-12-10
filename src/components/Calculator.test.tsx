import { fireEvent, render, screen, within } from '@testing-library/react'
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

test('the better mode card carries the Saves more badge', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.click(screen.getByRole('switch', { name:'Already paying this loan?' }))
  await user.type(screen.getByLabelText('EMIs paid so far'), '36'); await user.type(screen.getByLabelText('Part-payment'), '200000')
  const badges = screen.getAllByText('Saves more')
  expect(badges).toHaveLength(1)
  const card = badges[0].closest('label')!
  expect(within(card).getByRole('radio')).toBe(screen.getByRole('radio', { name:'Finish sooner' }))
})
test('tenure chips show which is pressed and set the value', async () => {
  const user = userEvent.setup(); render(<App />)
  expect(screen.getByRole('button', { name:'20y' })).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name:'10y' }))
  expect(screen.getByLabelText('Loan tenure')).toHaveValue('10')
  expect(screen.getByRole('button', { name:'10y' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name:'20y' })).toHaveAttribute('aria-pressed', 'false')
})
test('moving a slider updates the field', () => {
  render(<App />)
  fireEvent.change(screen.getByLabelText('Loan amount slider'), { target:{ value:'5000000' } })
  expect(screen.getByLabelText('Loan amount')).toHaveValue('50,00,000')
  fireEvent.change(screen.getByLabelText('Interest rate slider'), { target:{ value:'12' } })
  expect(screen.getByLabelText('Interest rate')).toHaveValue('12')
})
test('an invalid input is described by its error', async () => {
  const user = userEvent.setup(); render(<App />)
  const amount = screen.getByLabelText('Loan amount')
  expect(amount).not.toHaveAttribute('aria-describedby')
  await user.clear(amount); await user.tab()
  const id = amount.getAttribute('aria-describedby')!
  expect(document.getElementById(id)).toHaveTextContent('Enter a loan amount')
})
test('the invalid state shows an empty EMI placeholder', async () => {
  const user = userEvent.setup(); render(<App />)
  await user.clear(screen.getByLabelText('Interest rate')); await user.tab()
  expect(screen.getByRole('region', { name:'Result' })).toHaveTextContent('₹ —')
})
