import { useState } from 'react'
import type { ScheduleRow } from '../lib/loan'
import { inr } from '../lib/format'
import '../styles/schedule.css'

interface Props {
  rows: ScheduleRow[]
  hasPre: boolean
  online: boolean
  onDownload: () => void
  busy?: boolean
  error?: string | null
}

const FIRST = 5

export function Schedule({ rows, hasPre, online, onDownload, busy = false, error = null }: Props) {
  const [expanded, setExpanded] = useState(false)
  const canExpand = rows.length > FIRST
  const shown = expanded ? rows : rows.slice(0, FIRST)
  const moreLabel = expanded ? 'Show first 5 years' : `Show all ${rows.length} years`

  return (
    <section aria-labelledby="sch-h" className="glass schedule">
      <div className="sch-head">
        <div className="sch-intro">
          <h2 id="sch-h" tabIndex={-1}>Repayment schedule</h2>
          <p>Early EMIs are mostly interest. As the balance falls, more of each payment goes to principal.</p>
        </div>
        <div className="sch-dl">
          <button type="button" className="sch-btn" disabled={!online || busy} aria-busy={busy ? true : undefined} onClick={onDownload} aria-describedby={online ? undefined : 'dl-note'}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            {busy ? 'Preparing PDF…' : 'Download PDF'}
          </button>
          {error && <span role="alert" className="sch-note sch-error">{error}</span>}
          {!online && <span id="dl-note" className="sch-note">Available when you are online</span>}
        </div>
      </div>

      <div className="sch-table-wrap">
        <table className="sch-table">
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Principal</th>
              <th scope="col">Interest</th>
              <th scope="col">Total paid</th>
              <th scope="col">Balance</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.year}>
                <th scope="row">{r.year}</th>
                <td>{inr(r.principal)}</td>
                <td>{inr(r.interest)}</td>
                <td>{inr(r.total)}</td>
                <td className="bal">{inr(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="sch-list">
        {shown.map((r) => (
          <li key={r.year}>
            <div>
              <b>{r.year}</b>
              <span>Principal {inr(r.principal)}</span>
              <span>Interest {inr(r.interest)}</span>
            </div>
            <div className="right">
              <span>Balance</span>
              <b>{inr(r.balance)}</b>
            </div>
          </li>
        ))}
      </ul>

      {hasPre && <p className="sch-pre">The year with your part-payment includes it under Principal.</p>}
      {canExpand && (
        <div>
          <button type="button" className="sch-btn" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}>
            {moreLabel}
          </button>
        </div>
      )}
    </section>
  )
}
