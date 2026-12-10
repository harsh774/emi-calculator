import { useCallback, useMemo, useState } from 'react'
import { groupIn, inr } from '../lib/format'
import { cleanAmount, cleanCount, cleanRate, cleanTenure } from '../lib/input'
import { simulateLoan, type LoanSimulation, type PrepayMode } from '../lib/loan'
import { validateLoan, type Field, type FormValues, type Validation } from '../lib/validation'

export interface ErrorItem { field: Field; label: string; text: string }
export interface Option { emi: number; saves: number; sooner: number; best: boolean }
export interface Result {
  sim: LoanSimulation; base: LoanSimulation; active: boolean; hasPre: boolean
  insight: string; pill: string; emiWas: string | null; interestSaved: number; principalPct: number
  finishSooner: Option | null; lowerEmi: Option | null
}
export interface CalculatorModel {
  values: FormValues; mode: PrepayMode
  validation: Validation
  visibleErrors: Partial<Record<Field, string>>
  errorList: ErrorItem[]
  warning: string; result: Result | null; barLabel: string
  setField(f: Field, raw: string): void; touch(f: Field): void
  setFromControl(f: 'amount' | 'rate' | 'tenure' | 'paid', value: number): void
  setUnit(u: 'years' | 'months'): void; setExisting(on: boolean): void; setMode(m: PrepayMode): void
  reset(): void
}

const FIELDS: Field[] = ['amount', 'rate', 'tenure', 'paid', 'pre']
const LABELS: Record<Field, string> = {
  amount: 'Loan amount', rate: 'Interest rate', tenure: 'Loan tenure', paid: 'EMIs paid so far', pre: 'Part-payment',
}
const DEFAULTS: FormValues = {
  amount: '25,00,000', rate: '8.5', tenure: '20', unit: 'years', existing: false, paid: '', pre: '',
}
const CLEANERS: Record<Field, (raw: string) => string> = {
  amount: cleanAmount, rate: cleanRate, tenure: cleanTenure, paid: cleanCount, pre: cleanAmount,
}

export function deriveResult(values: FormValues, mode: PrepayMode): Result | null {
  const { errors, P, R, n, k, pre } = validateLoan(values)
  if (Object.keys(errors).length) return null

  const base = simulateLoan(P, R, n, 0, 0, 'tenure')
  const active = values.existing && (k > 0 || pre > 0)
  const hasPre = active && pre > 0
  const saved = (s: LoanSimulation) => base.totalInterest - s.totalInterest

  let sim = base
  let tOpt: LoanSimulation | null = null
  let eOpt: LoanSimulation | null = null
  if (active) {
    tOpt = simulateLoan(P, R, n, k, pre, 'tenure')
    eOpt = hasPre ? simulateLoan(P, R, n, k, pre, 'emi') : tOpt
    sim = mode === 'emi' && hasPre ? eOpt : tOpt
  }

  const sv = saved(sim) >= 0.5 ? ' and saves ' + inr(saved(sim)) + ' in interest' : ''
  let insight: string
  if (hasPre && mode === 'emi') insight = 'Paying ' + inr(pre) + ' now lowers your EMI to ' + inr(sim.emi) + sv + '.'
  else if (hasPre) insight = 'Paying ' + inr(pre) + ' now ends your loan ' + groupIn(base.n - sim.end) + ' EMIs sooner' + sv + '.'
  else if (active) insight = 'You have paid ' + groupIn(k) + ' of ' + groupIn(base.n) + ' EMIs. ' + inr(sim.intAfter) + ' of interest is still to come.'
  else if (sim.totalInterest < 0.5) insight = 'No interest: you repay only the loan amount.'
  else insight = 'Interest adds ' + inr(sim.totalInterest) + ', about ' + Math.round((sim.totalInterest / sim.P) * 100) + '% of your loan.'

  let finishSooner: Option | null = null
  let lowerEmi: Option | null = null
  if (hasPre && tOpt && eOpt) {
    const tBest = saved(tOpt) >= saved(eOpt)
    finishSooner = { emi: base.emi0, saves: saved(tOpt), sooner: base.n - tOpt.end, best: tBest }
    lowerEmi = { emi: eOpt.emi, saves: saved(eOpt), sooner: 0, best: !tBest }
  }

  return {
    sim, base, active, hasPre, insight,
    pill: active ? groupIn(sim.end - k) + ' EMIs left' : groupIn(sim.n) + ' EMIs',
    emiWas: hasPre && mode === 'emi' ? 'was ' + inr(base.emi0) : null,
    interestSaved: hasPre ? saved(sim) : 0,
    principalPct: Math.round((sim.P / (sim.P + sim.totalInterest)) * 100),
    finishSooner, lowerEmi,
  }
}

export function useLoanCalculator(initial?: Partial<FormValues>): CalculatorModel {
  const [values, setValues] = useState<FormValues>({ ...DEFAULTS, ...initial })
  const [mode, setModeState] = useState<PrepayMode>('tenure')
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})

  const validation = useMemo(() => validateLoan(values), [values])
  const result = useMemo(() => deriveResult(values, mode), [values, mode])

  const errorList = useMemo<ErrorItem[]>(
    () => FIELDS.filter(f => validation.errors[f]).map(f => ({ field: f, label: LABELS[f], text: validation.errors[f]! })),
    [validation],
  )
  const visibleErrors = useMemo(() => {
    const out: Partial<Record<Field, string>> = {}
    for (const f of FIELDS) if (touched[f] && validation.errors[f]) out[f] = validation.errors[f]
    return out
  }, [validation, touched])

  const touch = useCallback((f: Field) => setTouched(t => ({ ...t, [f]: true })), [])
  const setField = useCallback((f: Field, raw: string) => setValues(v => ({ ...v, [f]: CLEANERS[f](raw) })), [])
  const setFromControl = useCallback((f: 'amount' | 'rate' | 'tenure' | 'paid', value: number) => {
    setValues(v => ({ ...v, [f]: f === 'amount' ? groupIn(value) : String(value) }))
    setTouched(t => ({ ...t, [f]: true }))
  }, [])
  const setUnit = useCallback((u: 'years' | 'months') => {
    setValues(v => {
      if (v.unit === u) return v
      const t = Number(v.tenure)
      const tenure = !t ? '' : u === 'months' ? String(t * 12) : String(Math.max(1, Math.round(t / 12)))
      return { ...v, unit: u, tenure }
    })
    setTouched(t => ({ ...t, tenure: true }))
  }, [])
  const setExisting = useCallback((on: boolean) => setValues(v => ({ ...v, existing: on })), [])
  const setMode = useCallback((m: PrepayMode) => setModeState(m), [])
  const reset = useCallback(() => {
    setValues({ ...DEFAULTS }); setModeState('tenure'); setTouched({})
  }, [])

  const barLabel = result
    ? result.active ? 'Monthly EMI · ' + groupIn(result.sim.end - validation.k) + ' left' : 'Monthly EMI'
    : 'Fix ' + errorList.length + (errorList.length > 1 ? ' fields' : ' field') + ' to see your EMI'

  return {
    values, mode, validation, visibleErrors, errorList, warning: validation.warning, result, barLabel,
    setField, touch, setFromControl, setUnit, setExisting, setMode, reset,
  }
}
