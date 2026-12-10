import { inr } from '../lib/format'
import type { CalculatorModel } from '../state/useLoanCalculator'
import ErrorSummary from './ErrorSummary'

interface Props { model: CalculatorModel }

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

export default function ResultPanel({ model }: Props) {
  const { result } = model
  return (
    <section className="res" aria-label="Result" aria-live="polite">
      <div aria-hidden="true" className="res-ring res-ring-lg" />
      <div aria-hidden="true" className="res-ring res-ring-sm" />
      {result ? (
        <div className="res-body">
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
        </div>
      ) : (
        <div className="res-body">
          <div role="status" className="invalid">
            <div className="invalid-head">
              <span aria-hidden="true" className="invalid-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h2M12 11h0M14 11h2M8 15h2M12 15h0M14 15h2" /></svg>
              </span>
              <div>
                <p className="invalid-title">Check your loan details</p>
                <p className="invalid-sub">Your EMI appears here once every field is valid.</p>
              </div>
            </div>
            <ErrorSummary items={model.errorList} onGo={model.touch} />
          </div>
          <div aria-hidden="true" className="placeholder">
            <p className="placeholder-label">Monthly EMI</p>
            <p className="placeholder-value">₹ —</p>
          </div>
        </div>
      )}
    </section>
  )
}
