import type { CalculatorModel } from '../state/useLoanCalculator'
import EmiAnnouncer from './EmiAnnouncer'
import ErrorSummary from './ErrorSummary'
import ResultSummary from './ResultSummary'

interface Props { model: CalculatorModel }

export default function ResultPanel({ model }: Props) {
  const { result } = model
  return (
    <>
    <EmiAnnouncer model={model} />
    <section className="res" aria-label="Result">
      <div aria-hidden="true" className="res-ring res-ring-lg" />
      <div aria-hidden="true" className="res-ring res-ring-sm" />
      {result ? (
        <div className="res-body">
          <ResultSummary result={result} />
        </div>
      ) : (
        <div className="res-body">
          <div className="invalid">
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
    </>
  )
}
