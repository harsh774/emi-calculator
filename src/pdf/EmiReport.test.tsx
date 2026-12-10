// @vitest-environment node
import { pdf } from '@react-pdf/renderer'
import { deriveResult } from '../state/useLoanCalculator'
import type { FormValues } from '../lib/validation'
import EmiReport from './EmiReport'
import { buildReportData } from './reportData'

const ex: FormValues = { amount: '25,00,000', rate: '8.5', tenure: '20', unit: 'years', existing: true, paid: '36', pre: '2,00,000' }

async function render(v: FormValues): Promise<string> {
  const data = buildReportData(v, deriveResult(v, 'tenure')!, 'tenure', new Date(2026, 11, 10))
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
