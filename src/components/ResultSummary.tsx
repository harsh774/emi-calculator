import { inr } from '../lib/format'
import type { Result } from '../state/useLoanCalculator'

function Row({ label, value, swatch, tone }: { label: string; value: string; swatch?: string; tone?: 'saved' | 'total' }) {
  return (
    <div className={'bd-row' + (tone ? ' bd-' + tone : '')}>
      <dt className="bd-label">
        {swatch ? <span aria-hidden="true" className="bd-swatch" style={{ background: swatch }} /> : null}
        {label}
      </dt>
      <dd className="bd-value">{value}</dd>
    </div>
  )
}

// Hero card and breakdown, shared by the result panel and the phone sheet
export default function ResultSummary({ result }: { result: Result }) {
  return (
    <>
    <div className="hero">
      <div aria-hidden="true" className="hero-glow" />
      <div className="hero-top">
        <span className="hero-label">Monthly EMI</span>
        <span className="pill num">{result.pill}</span>
      </div>
      <p className="hero-emi num">
        <span className="hero-value">{inr(result.sim.emi)}</span>
        <span className="hero-unit">/ month</span>
      </p>
      {result.emiWas ? <p className="hero-was num">{result.emiWas}</p> : null}
      <p className="hero-insight">{result.insight}</p>
    </div>

    <div className="breakdown">
      <div role="img" className="split"
        aria-label={`Principal ${result.principalPct}%, interest ${100 - result.principalPct}%`}>
        <div className="split-principal" style={{ width: result.principalPct + '%' }} />
        <div className="split-interest" />
      </div>
      <dl className="bd num">
        <Row label={`Principal · ${result.principalPct}%`} value={inr(result.sim.P)} swatch="var(--split-principal)" />
        <Row label={`Interest · ${100 - result.principalPct}%`} value={inr(result.sim.totalInterest)} swatch="var(--split-interest)" />
        {result.active ? (
          <>
            <Row label="Interest paid so far" value={inr(result.sim.intSoFar)} />
            <Row label="Balance today" value={inr(result.sim.B)} />
          </>
        ) : null}
        {result.hasPre ? <Row label="Interest saved" value={inr(result.interestSaved)} tone="saved" /> : null}
        <Row label="Total payable" value={inr(result.sim.P + result.sim.totalInterest)} tone="total" />
      </dl>
    </div>
    </>
  )
}
