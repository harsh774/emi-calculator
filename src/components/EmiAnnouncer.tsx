import { useEffect, useState } from 'react'
import { inr } from '../lib/format'
import type { CalculatorModel } from '../state/useLoanCalculator'

const DELAY = 500

function announcement(model: CalculatorModel): string {
  return model.result ? 'Monthly EMI ' + inr(model.result.sim.emi) : model.barLabel
}

// Screen-reader only: speaks the outcome once typing pauses.
export default function EmiAnnouncer({ model }: { model: CalculatorModel }) {
  const next = announcement(model)
  const [spoken, setSpoken] = useState(next)
  useEffect(() => {
    const t = setTimeout(() => setSpoken(next), DELAY)
    return () => clearTimeout(t)
  }, [next])
  return <p className="sr-only" aria-live="polite">{spoken}</p>
}
