import { shortInr } from './format'
import type { KeyPoint, LinePoint, LoanSimulation } from './loan'

export interface ChartModel {
  balPath: string; balArea: string; paidPath: string; basePath: string | null
  yPct: (v: number) => number
  yTicks: { label: string; top: number }[]; xTicks: { label: string; left: number }[]
  todayLeft: number | null; endLeft: number | null; endLabel: string
  points: KeyPoint[]; defaultIndex: number; crossText: string
}

export function pointLabel(p: KeyPoint): string {
  return p.today ? 'Today' : p.m === 0 ? 'Start' : p.m % 12 ? p.m + ' months' : 'Year ' + p.m / 12
}

// Round y-axis unit (four steps up to the top of the plot).
export function yUnit(sim: LoanSimulation, base: LoanSimulation): number {
  const ln = sim.line
  const top = Math.max(base.P, base.emi0 * base.n, ln[ln.length - 1].paid)
  const step = Math.pow(10, Math.floor(Math.log10(top / 4)))
  return [1, 2, 2.5, 5, 10].map(v => v * step).find(v => v * 4 >= top) ?? step * 10
}

export function chartModel(sim: LoanSimulation, base: LoanSimulation, active: boolean): ChartModel {
  const pts = sim.points, n = base.n, ln = sim.line
  const unit = yUnit(sim, base)
  const yMax = unit * 4
  const X = (m: number) => (m / n) * 1000
  const Y = (v: number) => 300 - (v / yMax) * 290
  const yPct = (v: number) => Y(v) / 3
  const path = (list: LinePoint[], key: 'bal' | 'paid') =>
    list.map((p, i) => (i ? 'L' : 'M') + X(p.m).toFixed(1) + ' ' + Y(p[key]).toFixed(1)).join(' ')

  const balPath = path(ln, 'bal')
  const endX = X(ln[ln.length - 1].m).toFixed(1)
  const yTicks = [0, 1, 2, 3, 4].map(v => ({ label: shortInr(unit * v), top: yPct(unit * v) }))

  const yrs = Math.ceil(n / 12), xs = [1, 2, 5, 10].find(v => yrs / v <= 6) ?? 10
  const xTicks: ChartModel['xTicks'] = [{ label: 'Start', left: 0 }]
  for (let v = xs; v * 12 < n; v += xs) xTicks.push({ label: 'Yr ' + v, left: X(v * 12) / 10 })
  xTicks.push({ label: n % 12 ? n + ' mo' : 'Yr ' + yrs, left: 100 })

  const todayIdx = active ? pts.findIndex(p => p.today) : -1
  const defaultIndex = todayIdx >= 0
    ? (pts[todayIdx + 1]?.today ? todayIdx + 1 : todayIdx)
    : Math.min(5, pts.length - 1)

  const cross = pts.find((p, i) => p.paid >= p.bal && p.m > 0 && i < pts.length - 1)
  const hasPre = sim.pre > 0
  const showEnd = hasPre && sim.end < n

  return {
    balPath,
    balArea: balPath + ' L' + endX + ' 300 L0 300 Z',
    paidPath: path(ln, 'paid'),
    basePath: hasPre ? path(base.line.filter(p => p.m >= sim.k), 'bal') : null,
    yPct, yTicks, xTicks,
    todayLeft: active && sim.k > 0 ? X(sim.k) / 10 : null,
    endLeft: showEnd ? X(sim.end) / 10 : null,
    endLabel: showEnd ? 'Now ends ' + (sim.end % 12 ? Math.floor(sim.end / 12) + 'y ' + (sim.end % 12) + 'm' : 'Yr ' + sim.end / 12) : '',
    points: pts, defaultIndex,
    crossText: cross ? 'From ' + pointLabel(cross).toLowerCase() + ', you will have paid more than you still owe.' : '',
  }
}
