import { groupIn, inr } from './format'
import { balanceAfter } from './loan'

export type Field = 'amount' | 'rate' | 'tenure' | 'paid' | 'pre'

export interface FormValues {
  amount: string; rate: string; tenure: string; unit: 'years' | 'months'
  existing: boolean; paid: string; pre: string
}

export interface Validation {
  errors: Partial<Record<Field, string>>; warning: string
  P: number; R: number; n: number; k: number; pre: number; B: number
}

const num = (s: string): number => Number(s.replace(/,/g, '')) || 0

export function validateLoan(v: FormValues): Validation {
  const errors: Partial<Record<Field, string>> = {}
  const yrs = v.unit === 'years'

  const P = num(v.amount)
  if (!v.amount) errors.amount = 'Enter a loan amount'
  else if (P <= 0) errors.amount = 'Loan amount must be more than ₹0'
  else if (P > 1e9) errors.amount = 'Loan amount can be at most ₹100 crore'

  const R = Number(v.rate)
  if (!v.rate) errors.rate = 'Enter an interest rate'
  else if (!/^\d+(\.\d+)?$/.test(v.rate)) errors.rate = 'Enter a rate like 8.5'
  else if (R > 50) errors.rate = 'Interest rate can be at most 50%'

  const T = Number(v.tenure)
  const max = yrs ? 40 : 480
  if (!v.tenure) errors.tenure = 'Enter a loan tenure'
  else if (T < 1) errors.tenure = yrs ? 'Tenure must be at least 1 year' : 'Tenure must be at least 1 month'
  else if (T > max) errors.tenure = yrs ? 'Tenure can be at most 40 years' : 'Tenure can be at most 480 months'

  const warning = !errors.rate && R > 20 ? 'That is higher than most loan rates. Double-check it.' : ''
  const n = yrs ? T * 12 : T

  let k = 0, pre = 0, B = P
  if (v.existing && !errors.amount && !errors.rate && !errors.tenure) {
    k = Number(v.paid) || 0
    if (k >= n) errors.paid = 'EMIs paid must be less than ' + groupIn(n)
    else {
      B = balanceAfter(P, R, n, k)
      pre = num(v.pre)
      // half a rupee of slack so a balance shown rounded up still counts as "the whole balance"
      if (pre >= B - 0.5) errors.pre = 'Part-payment must be less than your balance of ' + inr(B)
    }
  }
  return { errors, warning, P, R, n, k, pre, B }
}
