import { deriveResult } from '../state/useLoanCalculator'
import type { FormValues } from '../lib/validation'
import { buildReportData, pdfMoney } from './reportData'

const ex: FormValues = { amount: '25,00,000', rate: '8.5', tenure: '20', unit: 'years', existing: true, paid: '36', pre: '2,00,000' }
const today = new Date(2026, 11, 10)

test('pdfMoney uses Rs. with Indian grouping', () => {
  expect(pdfMoney(2500000)).toBe('Rs. 25,00,000')
  expect(pdfMoney(21695.6)).toBe('Rs. 21,696')
  expect(pdfMoney(0)).toBe('Rs. 0')
})

test('existing-loan report', () => {
  const d = buildReportData(ex, deriveResult(ex, 'tenure')!, 'tenure', today)
  expect(d.generatedOn).toBe('10 Dec 2026')
  expect(d.emi).toBe('Rs. 21,696')
  expect(d.saved).toBe('Rs. 5,48,120')
  expect(d.options).toEqual([
    { name: 'Finish sooner', emi: 'Rs. 21,696', left: 170, saves: 'Rs. 5,48,120', chosen: true },
    { name: 'Lower EMI', emi: 'Rs. 19,839', left: 204, saves: 'Rs. 1,78,743', chosen: false },
  ])
  expect(d.rows).toHaveLength(18)
  expect(d.totals.total).toBe('46,58,819')
  expect(d.rows[0].principal).toMatch(/^[\d,]+$/)
  expect(d.inputs.map(i => i.label)).toEqual(['Loan amount', 'Interest rate', 'Tenure', 'EMIs paid'])
  expect(d.inputs[0]).toEqual({ label: 'Loan amount', value: 'Rs. 25,00,000', sub: 'Rs. 25 lakh' })
  expect(d.inputs[3]).toEqual({ label: 'EMIs paid', value: '36 of 240', sub: 'Part-payment Rs. 2,00,000' })
  expect(d.summary).toBe('170 EMIs left after the part-payment. Your loan now ends at 17y 2m, 34 EMIs sooner.')
  expect(d.rows[2].year).toBe('Year 3*')
  expect(d.scheduleNote).toBe('Year by year. *Includes the Rs. 2,00,000 part-payment after EMI 36.')
  expect(d.principalPct).toBe(54)
})

test('lower-EMI mode picks the other option', () => {
  const d = buildReportData(ex, deriveResult(ex, 'emi')!, 'emi', today)
  expect(d.emi).toBe('Rs. 19,839')
  expect(d.options!.map(o => o.chosen)).toEqual([false, true])
})

test('new loan has no options', () => {
  const v = { ...ex, existing: false, paid: '', pre: '' }
  const d = buildReportData(v, deriveResult(v, 'tenure')!, 'tenure', today)
  expect(d.options).toBeNull()
  expect(d.saved).toBeNull()
  expect(d.inputs).toHaveLength(3)
})

test('no rupee glyph anywhere in the report data', () => {
  const d = buildReportData(ex, deriveResult(ex, 'tenure')!, 'tenure', today)
  expect(JSON.stringify(d)).not.toContain('₹')
})
