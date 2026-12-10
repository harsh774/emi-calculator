export type PrepayMode = 'tenure' | 'emi'
export interface ScheduleRow { year: string; principal: number; interest: number; total: number; balance: number }
export interface LinePoint { m: number; bal: number; paid: number }
export interface KeyPoint extends LinePoint { today?: true }
export interface LoanSimulation {
  emi0: number; emi: number; n: number; P: number; k: number; pre: number
  end: number; B: number; totalInterest: number; intSoFar: number; intAfter: number
  rows: ScheduleRow[]; points: KeyPoint[]; line: LinePoint[]
}

export function annuity(P: number, monthlyRate: number, n: number): number {
  const r = monthlyRate
  return r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

export function balanceAfter(P: number, annualPct: number, n: number, k: number): number {
  const r = annualPct / 1200
  const emi = annuity(P, r, n)
  return r === 0 ? P - emi * k : P * Math.pow(1 + r, k) - (emi * (Math.pow(1 + r, k) - 1)) / r
}

// Month by month: k EMIs paid, then an optional part-payment `pre`, then either keep the EMI
// (finish sooner) or keep the tenure (lower EMI).
export function simulateLoan(P: number, annualPct: number, n: number, k: number, pre: number, mode: PrepayMode): LoanSimulation {
  const r = annualPct / 1200
  const emi0 = annuity(P, r, n)
  let bal = P, paid = 0, emi = emi0, intSoFar = 0, intAfter = 0, yp = 0, yi = 0, B = P, m = 0
  const points: KeyPoint[] = [{ m: 0, bal: P, paid: 0 }]
  const line: LinePoint[] = [{ m: 0, bal: P, paid: 0 }]
  const rows: ScheduleRow[] = []
  const applyPre = () => {
    bal -= pre; paid += pre; yp += pre
    line.push({ m: k, bal, paid })
    if (mode === 'emi') emi = annuity(bal, r, n - k)
  }
  if (k === 0 && pre > 0) { applyPre(); points[0] = { m: 0, bal, paid, today: true } }
  while (bal > 0.005 && m < 2000) {
    m++
    const int = bal * r, pay = Math.min(emi, bal + int), prin = pay - int
    bal -= prin; paid += pay; yp += prin; yi += int
    if (m <= k) intSoFar += int; else intAfter += int
    line.push({ m, bal: Math.max(bal, 0), paid })
    let pushed = false
    if (m === k) { B = bal; if (pre > 0) applyPre(); points.push({ m, bal, paid, today: true }); pushed = true }
    if (m % 12 === 0 || bal <= 0.005) {
      const y = Math.ceil(m / 12), part = m % 12
      rows.push({ year: 'Year ' + y + (part ? ' · ' + part + ' mo' : ''), principal: yp, interest: yi, total: yp + yi, balance: Math.max(bal, 0) })
      if (!pushed) points.push({ m, bal: Math.max(bal, 0), paid })
      yp = 0; yi = 0
    }
  }
  return { emi0, emi, n, P, k, pre, end: m, B, totalInterest: intSoFar + intAfter, intSoFar, intAfter, rows, points, line }
}
