import type { RefObject } from 'react'
import { inr } from '../lib/format'
import type { CalculatorModel } from '../state/useLoanCalculator'

interface Props {
  model: CalculatorModel
  onOpen: () => void
  onFix: () => void
  buttonRef?: RefObject<HTMLButtonElement>
}

export default function MobileEmiBar({ model, onOpen, onFix, buttonRef }: Props) {
  const { result, barLabel } = model
  return (
    <div className="mbar">
      <div className="mbar-text">
        <p className="mbar-label">{barLabel}</p>
        <p className="mbar-emi num">{result ? inr(result.sim.emi) : '₹ —'}</p>
      </div>
      {result ? (
        <button ref={buttonRef} type="button" className="mbar-btn" aria-haspopup="dialog" onClick={onOpen}>Breakdown</button>
      ) : (
        <button ref={buttonRef} type="button" className="mbar-btn mbar-fix" onClick={onFix}>Fix now</button>
      )}
    </div>
  )
}
