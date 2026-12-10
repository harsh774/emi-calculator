import { inr } from './format'
import { simulateLoan, balanceAfter } from './loan'

const base = () => simulateLoan(2500000, 8.5, 240, 0, 0, 'tenure')
test('sample loan', () => {
  const s = base()
  expect(inr(s.emi)).toBe('₹21,696'); expect(inr(s.totalInterest)).toBe('₹27,06,939')
  expect(s.rows).toHaveLength(20)
  expect(s.rows[0]).toMatchObject({ year: 'Year 1' }); expect(inr(s.rows[0].interest)).toBe('₹2,10,591'); expect(inr(s.rows[0].balance)).toBe('₹24,50,244')
})
test('existing loan after 36 EMIs', () => {
  const s = simulateLoan(2500000, 8.5, 240, 36, 0, 'tenure')
  expect(inr(s.B)).toBe('₹23,37,150'); expect(inr(s.intSoFar)).toBe('₹6,18,191'); expect(inr(s.intAfter)).toBe('₹20,88,748')
  expect(inr(balanceAfter(2500000, 8.5, 240, 36))).toBe('₹23,37,150')
})
test('part-payment, finish sooner', () => {
  const s = simulateLoan(2500000, 8.5, 240, 36, 200000, 'tenure')
  expect(s.end).toBe(206); expect(s.rows).toHaveLength(18)
  expect(inr(base().totalInterest - s.totalInterest)).toBe('₹5,48,120')
  expect(s.points.filter(p => p.today)).toHaveLength(1)
})
test('part-payment, lower EMI', () => {
  const s = simulateLoan(2500000, 8.5, 240, 36, 200000, 'emi')
  expect(inr(s.emi)).toBe('₹19,839'); expect(s.end).toBe(240)
  expect(inr(base().totalInterest - s.totalInterest)).toBe('₹1,78,743')
})
test('zero rate', () => {
  expect(inr(simulateLoan(2500000, 0, 12, 0, 0, 'tenure').emi)).toBe('₹2,08,333')
  for (const mode of ['tenure', 'emi'] as const) {
    const s = simulateLoan(120000, 0, 12, 3, 30000, mode)
    expect(Number.isFinite(s.emi) && Number.isFinite(s.totalInterest)).toBe(true); expect(s.totalInterest).toBe(0)
  }
})
test('one-year loan has a single row', () => {
  const s = simulateLoan(100000, 12, 12, 0, 0, 'tenure')
  expect(inr(s.emi)).toBe('₹8,885'); expect(inr(s.totalInterest)).toBe('₹6,619'); expect(s.rows).toHaveLength(1)
})
