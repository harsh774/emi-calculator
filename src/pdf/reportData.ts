import { chartModel, type ChartModel } from '../lib/chart'
import { amountInWords, groupIn } from '../lib/format'
import type { PrepayMode } from '../lib/loan'
import type { FormValues } from '../lib/validation'
import type { Result } from '../state/useLoanCalculator'

export interface ReportData {
  generatedOn: string
  inputs: { label: string; value: string; sub: string }[]
  emi: string; summary: string; principal: string; interest: string; saved: string | null; total: string; principalPct: number
  options: { name: string; emi: string; left: number; saves: string; chosen: boolean }[] | null
  rows: { year: string; principal: string; interest: string; total: string; balance: string }[]
  totals: { principal: string; interest: string; total: string }
  chart: ChartModel
  // Extra copy for the layout; null or empty when it does not apply.
  today: { label: string; value: string }[] | null
  scheduleNote: string
}

// The standard PDF fonts have no rupee glyph, so money is written as "Rs. 21,696".
export function pdfMoney(n: number): string {
  return 'Rs. ' + groupIn(Math.round(n))
}

const noRupee = (s: string): string => s.replace(/₹/g, 'Rs. ')

export function reportDate(d: Date): string {
  const parts = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).formatToParts(d)
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? ''
  return get('day') + ' ' + get('month') + ' ' + get('year')
}

const yearsMonths = (m: number): string =>
  m % 12 ? Math.floor(m / 12) + 'y ' + (m % 12) + 'm' : m / 12 + (m === 12 ? ' year' : ' years')

export function buildReportData(values: FormValues, result: Result, mode: PrepayMode, today: Date): ReportData {
  const { sim, base, active, hasPre } = result
  const n = base.n, k = sim.k, pre = sim.pre
  const left = sim.end - k

  const inputs: ReportData['inputs'] = [
    { label: 'Loan amount', value: pdfMoney(sim.P), sub: noRupee(amountInWords(sim.P)) || 'Principal' },
    { label: 'Interest rate', value: values.rate + '% p.a.', sub: 'Reducing balance' },
    {
      label: 'Tenure',
      value: values.tenure + ' ' + (values.unit === 'years' ? (values.tenure === '1' ? 'year' : 'years') : values.tenure === '1' ? 'month' : 'months'),
      sub: groupIn(n) + ' monthly EMIs',
    },
  ]
  if (active) {
    inputs.push({ label: 'EMIs paid', value: groupIn(k) + ' of ' + groupIn(n), sub: hasPre ? 'Part-payment ' + pdfMoney(pre) : 'No part-payment' })
  }

  let summary: string
  if (hasPre && mode === 'emi') {
    summary = groupIn(left) + ' EMIs left after the part-payment. Your EMI drops from ' + pdfMoney(base.emi0) + ' to ' + pdfMoney(sim.emi) + '.'
  } else if (hasPre) {
    summary = groupIn(left) + ' EMIs left after the part-payment. Your loan now ends at ' + yearsMonths(sim.end) + ', ' + groupIn(n - sim.end) + ' EMIs sooner.'
  } else {
    summary = noRupee(result.insight)
  }

  const opts = [
    result.finishSooner && { name: 'Finish sooner', o: result.finishSooner, chosen: mode === 'tenure' },
    result.lowerEmi && { name: 'Lower EMI', o: result.lowerEmi, chosen: mode === 'emi' },
  ].filter(x => !!x)
  const options = opts.length
    ? opts.map(({ name, o, chosen }) => ({ name, emi: pdfMoney(o.emi), left: n - k - o.sooner, saves: pdfMoney(o.saves), chosen }))
    : null

  const preYear = pre > 0 ? Math.max(1, Math.ceil(k / 12)) : 0
  const rows = sim.rows.map((r, i) => ({
    year: r.year + (i + 1 === preYear ? ' · incl. ' + pdfMoney(pre) + ' part-payment' : ''),
    principal: pdfMoney(r.principal), interest: pdfMoney(r.interest), total: pdfMoney(r.total), balance: pdfMoney(r.balance),
  }))

  const c = chartModel(sim, base, active)
  const chart: ChartModel = {
    ...c,
    yTicks: c.yTicks.map(t => ({ ...t, label: noRupee(t.label) })),
    endLabel: c.endLabel.replace(/^Now ends/, 'Ends'),
  }

  const today_: ReportData['today'] = active
    ? [
        { label: 'EMIs paid', value: groupIn(k) + ' of ' + groupIn(n) },
        { label: 'Interest paid so far', value: pdfMoney(sim.intSoFar) },
        { label: hasPre ? 'Balance before part-payment' : 'Balance today', value: pdfMoney(sim.B) },
        ...(hasPre ? [{ label: 'Part-payment', value: pdfMoney(pre) }] : []),
      ]
    : null

  let scheduleNote: string
  if (hasPre) {
    scheduleNote = 'Year by year, with the ' + pdfMoney(pre) + ' part-payment after EMI ' + groupIn(k) + ' and ' +
      (mode === 'emi' ? 'the EMI lowered to ' + pdfMoney(sim.emi) : 'the EMI kept at ' + pdfMoney(sim.emi)) + '.'
  } else {
    scheduleNote = 'Year by year, at ' + pdfMoney(sim.emi) + ' a month for ' + groupIn(n) + ' EMIs.'
  }

  return {
    generatedOn: reportDate(today),
    inputs,
    emi: pdfMoney(sim.emi),
    summary,
    principal: pdfMoney(sim.P),
    interest: pdfMoney(sim.totalInterest),
    saved: hasPre ? pdfMoney(result.interestSaved) : null,
    total: pdfMoney(sim.P + sim.totalInterest),
    principalPct: result.principalPct,
    options,
    rows,
    totals: {
      principal: pdfMoney(sim.rows.reduce((s, r) => s + r.principal, 0)),
      interest: pdfMoney(sim.totalInterest),
      total: pdfMoney(sim.P + sim.totalInterest),
    },
    chart,
    today: today_,
    scheduleNote,
  }
}
