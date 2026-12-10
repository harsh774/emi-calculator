import { expect, test } from 'vitest'
import { validateLoan, type Field, type FormValues } from './validation'

const ok: FormValues = { amount:'25,00,000', rate:'8.5', tenure:'20', unit:'years', existing:false, paid:'', pre:'' }
test('defaults are valid', () => { const v = validateLoan(ok); expect(v.errors).toEqual({}); expect(v.n).toBe(240) })
test.each<[Partial<FormValues>, Field, string]>([
  [{ amount:'' }, 'amount', 'Enter a loan amount'],
  [{ amount:'0' }, 'amount', 'Loan amount must be more than ₹0'],
  [{ amount:'1,00,00,00,001' }, 'amount', 'Loan amount can be at most ₹100 crore'],
  [{ rate:'' }, 'rate', 'Enter an interest rate'],
  [{ rate:'8.' }, 'rate', 'Enter a rate like 8.5'],
  [{ rate:'50.5' }, 'rate', 'Interest rate can be at most 50%'],
  [{ tenure:'' }, 'tenure', 'Enter a loan tenure'],
  [{ tenure:'0' }, 'tenure', 'Tenure must be at least 1 year'],
  [{ tenure:'0', unit:'months' }, 'tenure', 'Tenure must be at least 1 month'],
  [{ tenure:'41' }, 'tenure', 'Tenure can be at most 40 years'],
  [{ tenure:'481', unit:'months' }, 'tenure', 'Tenure can be at most 480 months'],
  [{ existing:true, paid:'240' }, 'paid', 'EMIs paid must be less than 240'],
  [{ existing:true, paid:'36', pre:'30,00,000' }, 'pre', 'Part-payment must be less than your balance of ₹23,37,150'],
  [{ existing:true, paid:'36', pre:'23,37,150' }, 'pre', 'Part-payment must be less than your balance of ₹23,37,150'],
])('%o', (patch, field, msg) => expect(validateLoan({ ...ok, ...patch }).errors).toEqual({ [field]: msg }))
test('high rate warns without error', () => { const v = validateLoan({ ...ok, rate:'26' }); expect(v.errors).toEqual({}); expect(v.warning).toBe('That is higher than most loan rates. Double-check it.') })
test('existing-loan checks skipped while base fields invalid', () => expect(validateLoan({ ...ok, amount:'', existing:true, paid:'999' }).errors).toEqual({ amount:'Enter a loan amount' }))
test('existing off ignores paid and pre', () => expect(validateLoan({ ...ok, paid:'999', pre:'99,99,99,999' }).errors).toEqual({}))
