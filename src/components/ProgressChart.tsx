import { useMemo, useState } from 'react'
import { chartModel, pointLabel, yUnit } from '../lib/chart'
import { inr } from '../lib/format'
import type { LoanSimulation } from '../lib/loan'
import '../styles/chart.css'

interface Props { sim: LoanSimulation; base: LoanSimulation; active: boolean }

export function ProgressChart({ sim, base, active }: Props) {
  const c = useMemo(() => chartModel(sim, base, active), [sim, base, active])
  const [state, setState] = useState<{ model: typeof c; sel: number | null }>({ model: c, sel: null })
  // Reset to the default point whenever the loan changes.
  if (state.model !== c) setState({ model: c, sel: null })
  const last = c.points.length - 1
  const sel = Math.min(state.sel ?? c.defaultIndex, last)
  const pick = (i: number) => setState({ model: c, sel: i })

  const sp = c.points[sel]
  const label = pointLabel(sp)
  const repaid = Math.round((1 - sp.bal / sim.P) * 100)
  const n = base.n
  const xPct = (m: number) => (m / n) * 100
  const yMax = yUnit(sim, base) * 4
  const yPct = (v: number) => ((300 - (v / yMax) * 290) / 300) * 100
  const xs = c.points.map(p => xPct(p.m))
  const selLeft = xs[sel]
  const summary = `${label}: paid ${inr(sp.paid)}, still owed ${inr(sp.bal)}`
  const selPct = (sel / Math.max(last, 1)) * 100
  const endShift = c.endLeft !== null && c.endLeft > 85 ? '-100%' : '-50%'

  return (
    <section className="glass pc" aria-labelledby="pc-h">
      <div className="pc-head">
        <div className="pc-title">
          <h2 id="pc-h">Loan progress</h2>
          <p>Your balance falls as the amount you have paid grows.{c.crossText ? ' ' + c.crossText : ''}</p>
        </div>
        <ul className="pc-legend" aria-label="Legend">
          <li><span className="pc-key" style={{ background: 'var(--balance, #1E4E9A)' }} aria-hidden="true" />Balance owed</li>
          <li><span className="pc-key" style={{ background: 'var(--paid, #187A44)' }} aria-hidden="true" />Total paid so far</li>
          {c.basePath !== null && (
            <li><span className="pc-key pc-key-dash" aria-hidden="true" />Without part-payment</li>
          )}
        </ul>
      </div>

      <dl className="pc-stats">
        <div className="pc-stat"><dt>Paid by {label}</dt><dd className="num">{inr(sp.paid)}</dd></div>
        <div className="pc-stat"><dt>Still owed</dt><dd className="num">{inr(sp.bal)}</dd></div>
        <div className="pc-stat pc-stat-bar">
          <dt>Loan repaid <b className="num">{repaid}%</b></dt>
          <dd className="pc-bar"><div style={{ width: repaid + '%' }} /></dd>
        </div>
      </dl>

      <div className="pc-frame">
        <div className="pc-plot" role="img" aria-label={`Line chart of balance owed and total paid over the loan. ${summary}.`}>
          {c.yTicks.map((tk, i) => (
            <div key={i} className="pc-grid" aria-hidden="true" style={{ top: tk.top + '%' }}>
              <span className="num">{tk.label}</span>
            </div>
          ))}
          <svg aria-hidden="true" viewBox="0 0 1000 300" preserveAspectRatio="none">
            <path d={c.balArea} fill="rgba(30,78,154,.10)" />
            {c.basePath !== null && (
              <path d={c.basePath} fill="none" stroke="#7A8699" strokeWidth="2" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
            )}
            <path d={c.balPath} fill="none" stroke="#1E4E9A" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={c.paidPath} fill="none" stroke="#187A44" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {c.todayLeft !== null && (
            <>
              <div className="pc-tint" aria-hidden="true" style={{ width: c.todayLeft + '%' }} />
              <span className="pc-pill pc-today" aria-hidden="true" style={{ left: c.todayLeft + '%' }}>Today</span>
            </>
          )}
          {c.endLeft !== null && (
            <>
              <div className="pc-endline" aria-hidden="true" style={{ left: c.endLeft + '%' }} />
              <span className="pc-pill pc-end" aria-hidden="true" style={{ left: c.endLeft + '%', transform: `translateX(${endShift})` }}>{c.endLabel}</span>
            </>
          )}
          <div className="pc-cursor" aria-hidden="true" style={{ left: selLeft + '%' }} />
          <div className="pc-dot pc-dot-bal" aria-hidden="true" style={{ left: selLeft + '%', top: yPct(sp.bal) + '%' }} />
          <div className="pc-dot pc-dot-paid" aria-hidden="true" style={{ left: selLeft + '%', top: yPct(sp.paid) + '%' }} />
          {c.points.map((_, i) => {
            const a = i ? (xs[i - 1] + xs[i]) / 2 : 0
            const b = i < last ? (xs[i] + xs[i + 1]) / 2 : 100
            return (
              <div
                key={i}
                className="pc-col"
                aria-hidden="true"
                data-testid="pc-col"
                style={{ left: a + '%', width: Math.max(b - a, 0) + '%' }}
                onMouseEnter={() => pick(i)}
              />
            )
          })}
        </div>
        <div className="pc-xaxis" aria-hidden="true">
          {c.xTicks.map((xt, i) => (
            <span key={i} className="num" style={{ left: xt.left + '%' }}>{xt.label}</span>
          ))}
        </div>
      </div>

      <div className="pc-scrub">
        <label htmlFor="pc-range">Drag to any point in the loan</label>
        <input
          id="pc-range"
          type="range"
          min={0}
          max={last}
          step={1}
          value={sel}
          aria-label="Move through the loan"
          aria-valuetext={summary}
          onChange={e => pick(Number(e.target.value))}
          style={{ background: `linear-gradient(90deg, var(--balance, #1E4E9A) ${selPct}%, #DCE3EE ${selPct}%)` }}
        />
      </div>
    </section>
  )
}
