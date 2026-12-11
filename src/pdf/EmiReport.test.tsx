// @vitest-environment node
import { pdf } from '@react-pdf/renderer'
import { deriveResult } from '../state/useLoanCalculator'
import type { PrepayMode } from '../lib/loan'
import type { FormValues } from '../lib/validation'
import EmiReport from './EmiReport'
import { buildReportData } from './reportData'

const ex: FormValues = { amount: '25,00,000', rate: '8.5', tenure: '20', unit: 'years', existing: true, paid: '36', pre: '2,00,000' }

async function render(v: FormValues, mode: PrepayMode = 'tenure'): Promise<string> {
  const data = buildReportData(v, deriveResult(v, mode)!, mode, new Date(2026, 11, 10))
  const stream = await pdf(<EmiReport data={data} />).toBuffer()
  const chunks: Buffer[] = []
  for await (const c of stream as AsyncIterable<Buffer>) chunks.push(Buffer.from(c))
  return Buffer.concat(chunks).toString('latin1')
}

test('renders a 2-page PDF', async () => {
  const out = await render(ex)
  expect(out.startsWith('%PDF')).toBe(true)
  expect(out.match(/\/Type \/Page\b/g)).toHaveLength(2)
}, 30000)

test('a new loan still renders 2 pages', async () => {
  const out = await render({ ...ex, existing: false, paid: '', pre: '' })
  expect(out.match(/\/Type \/Page\b/g)).toHaveLength(2)
}, 30000)

test('a 40-year schedule fits on page 2', async () => {
  const out = await render({ ...ex, tenure: '40', existing: false, paid: '', pre: '' })
  expect(out.match(/\/Type \/Page\b/g)).toHaveLength(2)
}, 30000)

const long: FormValues = { ...ex, tenure: '40', paid: '36', pre: '2,00,000' }

test('a 40-year existing loan with a part-payment fits in lower-EMI mode', async () => {
  const out = await render(long, 'emi')
  expect(out.match(/\/Type \/Page\b/g)).toHaveLength(2)
}, 30000)

test('a 40-year existing loan with a part-payment fits in finish-sooner mode', async () => {
  const out = await render(long, 'tenure')
  expect(out.match(/\/Type \/Page\b/g)).toHaveLength(2)
}, 30000)

const big = (amount: string, tenure: string): FormValues => ({ ...ex, amount, tenure, existing: false, paid: '', pre: '' })
const pages = (out: string) => out.match(/\/Type \/Page\b/g)

test('2 crore over 30 years stays on 2 pages', async () => {
  expect(pages(await render(big('2,00,00,000', '30')))).toHaveLength(2)
}, 30000)

test('2 crore over 40 years stays on 2 pages', async () => {
  expect(pages(await render(big('2,00,00,000', '40')))).toHaveLength(2)
}, 30000)

test('100 crore over 40 years at 50% stays on 2 pages', async () => {
  expect(pages(await render({ ...big('1,00,00,00,000', '40'), rate: '50' }))).toHaveLength(2)
}, 30000)

test('100 crore, 40 years, with a part-payment in lower-EMI mode stays on 2 pages', async () => {
  const v = { ...ex, amount: '1,00,00,00,000', tenure: '40', pre: '10,00,00,000' }
  expect(pages(await render(v, 'emi'))).toHaveLength(2)
}, 30000)
