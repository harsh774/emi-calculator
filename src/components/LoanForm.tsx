import { useMemo, type ChangeEvent, type CSSProperties, type ReactNode } from 'react'
import { amountInWords, groupIn, inr } from '../lib/format'
import { validateLoan, type Field } from '../lib/validation'
import type { CalculatorModel, Option } from '../state/useLoanCalculator'

interface Props { model: CalculatorModel }

const AMOUNT_MIN = 100000
const AMOUNT_MAX = 20000000
const RATE_MIN = 1
const RATE_MAX = 30

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)
const pct = (v: number, lo: number, hi: number) => (hi > lo ? ((v - lo) / (hi - lo)) * 100 : 0)
const fill = (p: number) => ({ '--fill': p.toFixed(1) + '%' }) as CSSProperties
const ids = (...list: (string | false)[]) => list.filter(Boolean).join(' ') || undefined

function ErrorIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="msg-icon">
      <circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" />
    </svg>
  )
}

function WarnIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="msg-icon">
      <path d="M12 3 2 20h20L12 3zM12 10v4M12 17v.01" />
    </svg>
  )
}

function FieldError({ field, text }: { field: Field; text?: string }) {
  if (!text) return null
  return <p id={`f-${field}-err`} role="alert" className="msg msg-err"><ErrorIcon />{text}</p>
}

function FieldHead({ field, label, hint }: { field: Field; label: string; hint?: ReactNode }) {
  return (
    <div className="field-head">
      <label htmlFor={`f-${field}`} className="field-label">{label}</label>
      {hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  )
}

function ModeCard({ value, title, checked, option, lines, onPick }: {
  value: 'tenure' | 'emi'; title: string; checked: boolean; option: Option; lines: [string, string]; onPick: () => void
}) {
  const id = `mode-${value}`
  return (
    <label className="opt" data-checked={checked}>
      <input type="radio" name="prepay-mode" className="sr-only" value={value} checked={checked} onChange={onPick}
        aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} />
      <span className="opt-top">
        <b id={`${id}-t`} className="opt-title">{title}</b>
        {option.best ? <span className="badge">Saves more</span> : null}
      </span>
      <span id={`${id}-d`} className="opt-body">
        <span className="opt-line">{lines[0]}</span>
        <span className="opt-save num">Saves {inr(option.saves)}</span>
        <span className="opt-line">{lines[1]}</span>
      </span>
    </label>
  )
}

export default function LoanForm({ model }: Props) {
  const { values, visibleErrors: err, warning, result, mode } = model
  const v = useMemo(() => validateLoan(values), [values])
  const yrs = values.unit === 'years'
  const baseOk = !v.errors.amount && !v.errors.rate && !v.errors.tenure

  const amountVal = clamp(v.P || 0, AMOUNT_MIN, AMOUNT_MAX)
  const rateVal = clamp(v.R || RATE_MIN, RATE_MIN, RATE_MAX)
  const tMax = yrs ? 30 : 360
  const tenureVal = clamp(Number(values.tenure) || 1, 1, tMax)
  const paidMax = Math.max(v.n - 1, 1)
  const paidVal = Math.min(Number(values.paid) || 0, paidMax)
  const chips = yrs ? [5, 10, 15, 20, 30] : [12, 36, 60, 120, 240]

  const showWarn = !err.rate && !!warning
  const preNum = Number(values.pre.replace(/,/g, '')) || 0
  const balanceHint = baseOk && !v.errors.paid ? 'Balance today ' + inr(v.B) : ''
  const fs = result?.finishSooner
  const le = result?.lowerEmi

  const input = (f: Field) => ({
    id: `f-${f}`,
    type: 'text',
    autoComplete: 'off',
    value: values[f],
    onChange: (e: ChangeEvent<HTMLInputElement>) => model.setField(f, e.target.value),
    onBlur: () => model.touch(f),
    'aria-invalid': !!err[f],
  })

  return (
    <form className="loan-form" onSubmit={e => e.preventDefault()} noValidate>
      <div className="form-head">
        <div>
          <h2 className="form-title">Your loan</h2>
          <p className="form-sub">Type a figure or drag the slider</p>
        </div>
        <button type="button" className="link-btn" onClick={model.reset}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 5v5h5" /></svg>
          Reset
        </button>
      </div>

      <div className="tile" data-invalid={!!err.amount}>
        <FieldHead field="amount" label="Loan amount" hint={v.P > 0 ? amountInWords(v.P) : 'Up to ₹100 crore'} />
        <div className="box" data-invalid={!!err.amount}>
          <span aria-hidden="true" className="box-prefix">₹</span>
          <input {...input('amount')} inputMode="numeric" enterKeyHint="next" aria-describedby="f-amount-err" />
        </div>
        <input type="range" className="range" min={AMOUNT_MIN} max={AMOUNT_MAX} step={50000} value={amountVal}
          onChange={e => model.setFromControl('amount', Number(e.target.value))}
          aria-label="Loan amount slider" style={fill(pct(amountVal, AMOUNT_MIN, AMOUNT_MAX))} />
        <div aria-hidden="true" className="range-ends"><span>₹1 lakh</span><span>₹2 crore</span></div>
        <FieldError field="amount" text={err.amount} />
      </div>

      <div className="tile" data-invalid={!!err.rate}>
        <FieldHead field="rate" label="Interest rate" hint="Per year, reducing balance" />
        <div className="box" data-invalid={!!err.rate} data-warn={showWarn}>
          <input {...input('rate')} inputMode="decimal" enterKeyHint="next" aria-describedby="f-rate-err" />
          <span aria-hidden="true" className="box-suffix">% p.a.</span>
        </div>
        <input type="range" className="range" min={RATE_MIN} max={RATE_MAX} step={0.05} value={rateVal}
          onChange={e => model.setFromControl('rate', Number(e.target.value))}
          aria-label="Interest rate slider" style={fill(pct(rateVal, RATE_MIN, RATE_MAX))} />
        <div aria-hidden="true" className="range-ends"><span>1%</span><span>30%</span></div>
        <FieldError field="rate" text={err.rate} />
        {showWarn ? <p id="f-rate-err" className="msg msg-warn"><WarnIcon />{warning}</p> : null}
      </div>

      <div className="tile" data-invalid={!!err.tenure}>
        <FieldHead field="tenure" label="Loan tenure" hint={!v.errors.tenure && v.n ? groupIn(v.n) + ' monthly EMIs' : ''} />
        <div className="row-wrap">
          <div className="box box-grow" data-invalid={!!err.tenure}>
            <input {...input('tenure')} inputMode="numeric" enterKeyHint="done" aria-describedby="f-tenure-err" />
            <span aria-hidden="true" className="box-suffix">{yrs ? 'years' : 'months'}</span>
          </div>
          <div className="seg" role="group" aria-label="Tenure unit">
            <button type="button" aria-pressed={yrs} onClick={() => model.setUnit('years')}>Years</button>
            <button type="button" aria-pressed={!yrs} onClick={() => model.setUnit('months')}>Months</button>
          </div>
        </div>
        <div role="group" aria-label="Common tenures" className="chips">
          {chips.map(c => (
            <button key={c} type="button" className="chip" aria-pressed={String(c) === values.tenure}
              onClick={() => model.setFromControl('tenure', c)}>
              {c}{yrs ? 'y' : 'm'}
            </button>
          ))}
        </div>
        <input type="range" className="range" min={1} max={tMax} step={1} value={tenureVal}
          onChange={e => model.setFromControl('tenure', Number(e.target.value))}
          aria-label="Loan tenure slider" style={fill(pct(tenureVal, 1, tMax))} />
        <div aria-hidden="true" className="range-ends">
          <span>{yrs ? '1 year' : '1 month'}</span><span>{yrs ? '30 years' : '360 months'}</span>
        </div>
        <FieldError field="tenure" text={err.tenure} />
      </div>

      <div className="tile tile-existing" data-invalid={!!(err.paid || err.pre)}>
        <button type="button" role="switch" className="disc" aria-checked={values.existing}
          aria-labelledby="ex-title" aria-describedby="ex-desc"
          aria-controls={values.existing ? 'ex-fields' : undefined}
          onClick={() => model.setExisting(!values.existing)}>
          <span className="disc-text">
            <span id="ex-title" className="disc-title">Already paying this loan?</span>
            <span id="ex-desc" className="disc-desc">Add EMIs paid and a part-payment to see interest saved</span>
          </span>
          <span className="sw" aria-hidden="true"><span /></span>
        </button>

        {values.existing ? (
          <div id="ex-fields" className="ex-fields">
            <div className="field">
              <FieldHead field="paid" label="EMIs paid so far" hint={v.n && !v.errors.tenure ? 'of ' + groupIn(v.n) + ' EMIs' : ''} />
              <div className="box" data-invalid={!!err.paid}>
                <input {...input('paid')} inputMode="numeric" enterKeyHint="next" placeholder="0"
                  aria-describedby={ids('f-paid-err', !!balanceHint && 'f-paid-bal')} />
                <span aria-hidden="true" className="box-suffix">EMIs</span>
              </div>
              <input type="range" className="range" min={0} max={paidMax} step={1} value={paidVal}
                onChange={e => model.setFromControl('paid', Number(e.target.value))}
                aria-label="EMIs paid slider" style={fill(pct(paidVal, 0, paidMax))} />
              {balanceHint ? <p id="f-paid-bal" className="field-note num">{balanceHint}</p> : null}
              <FieldError field="paid" text={err.paid} />
            </div>

            <div className="field">
              <FieldHead field="pre" label="Part-payment" hint={preNum > 0 ? amountInWords(preNum) : 'Optional'} />
              <div className="box" data-invalid={!!err.pre}>
                <span aria-hidden="true" className="box-prefix">₹</span>
                <input {...input('pre')} inputMode="numeric" enterKeyHint="done" placeholder="0"
                  aria-describedby="f-pre-err f-pre-note" />
              </div>
              <p id="f-pre-note" className="field-note">
                A one-time lump sum paid now, after your latest EMI. Check your lender’s part-payment rules and any fees.
              </p>
              <FieldError field="pre" text={err.pre} />
            </div>

            {fs && le ? (
              <fieldset className="modes">
                <legend className="field-label">After the part-payment</legend>
                <div className="opts">
                  <ModeCard value="tenure" title="Finish sooner" checked={mode !== 'emi'} option={fs}
                    lines={['Keep EMI at ' + inr(fs.emi), groupIn(fs.sooner) + ' EMIs sooner']}
                    onPick={() => model.setMode('tenure')} />
                  <ModeCard value="emi" title="Lower my EMI" checked={mode === 'emi'} option={le}
                    lines={['New EMI ' + inr(le.emi), 'Same end date']}
                    onPick={() => model.setMode('emi')} />
                </div>
              </fieldset>
            ) : null}
          </div>
        ) : null}
      </div>
    </form>
  )
}
