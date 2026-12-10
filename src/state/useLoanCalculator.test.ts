import { expect, test } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useLoanCalculator } from './useLoanCalculator'

test('default insight and pill', () => {
  const { result: r } = renderHook(() => useLoanCalculator())
  expect(r.current.result!.insight).toBe('Interest adds ₹27,06,939, about 108% of your loan.')
  expect(r.current.result!.pill).toBe('240 EMIs'); expect(r.current.barLabel).toBe('Monthly EMI')
})
test('existing loan, no part-payment', () => {
  const { result: r } = renderHook(() => useLoanCalculator({ existing:true, paid:'36' }))
  expect(r.current.result!.insight).toBe('You have paid 36 of 240 EMIs. ₹20,88,748 of interest is still to come.')
  expect(r.current.result!.pill).toBe('204 EMIs left'); expect(r.current.barLabel).toBe('Monthly EMI · 204 left')
})
test('part-payment both modes', () => {
  const { result: r } = renderHook(() => useLoanCalculator({ existing:true, paid:'36', pre:'2,00,000' }))
  expect(r.current.result!.insight).toBe('Paying ₹2,00,000 now ends your loan 34 EMIs sooner and saves ₹5,48,120 in interest.')
  expect(r.current.result!.finishSooner).toMatchObject({ sooner:34, best:true }); expect(r.current.result!.pill).toBe('170 EMIs left')
  act(() => r.current.setMode('emi'))
  expect(r.current.result!.insight).toBe('Paying ₹2,00,000 now lowers your EMI to ₹19,839 and saves ₹1,78,743 in interest.')
  expect(r.current.result!.emiWas).toBe('was ₹21,696')
  expect(r.current.result!.lowerEmi).toMatchObject({ sooner:0, best:false })
  expect(r.current.result!.interestSaved).toBe(r.current.result!.lowerEmi!.saves)
})
test('zero rate insight', () => {
  const { result: r } = renderHook(() => useLoanCalculator({ rate:'0' }))
  expect(r.current.result!.insight).toBe('No interest: you repay only the loan amount.')
})
test('errors hidden until touched, result cleared at once', () => {
  const { result: r } = renderHook(() => useLoanCalculator())
  act(() => r.current.setField('amount', ''))
  expect(r.current.result).toBeNull(); expect(r.current.visibleErrors).toEqual({})
  expect(r.current.barLabel).toBe('Fix 1 field to see your EMI')
  act(() => r.current.touch('amount'))
  expect(r.current.visibleErrors).toEqual({ amount:'Enter a loan amount' })
})
test('unit switch converts value', () => {
  const { result: r } = renderHook(() => useLoanCalculator({ tenure:'45' }))
  act(() => r.current.setUnit('months')); expect(r.current.values.tenure).toBe('540')
  act(() => r.current.setUnit('years')); expect(r.current.values.tenure).toBe('45')
})
test('setField cleans input', () => {
  const { result: r } = renderHook(() => useLoanCalculator())
  act(() => r.current.setField('amount', '2500000.75')); expect(r.current.values.amount).toBe('25,00,000')
})
test('setFromControl sets and touches', () => {
  const { result: r } = renderHook(() => useLoanCalculator())
  act(() => r.current.setFromControl('amount', 5000000)); expect(r.current.values.amount).toBe('50,00,000')
  act(() => r.current.setFromControl('tenure', 500)); expect(r.current.values.tenure).toBe('500')
  expect(r.current.visibleErrors).toEqual({ tenure:'Tenure can be at most 40 years' })
})
test('setUnit touches tenure; errorList and plural label', () => {
  const { result: r } = renderHook(() => useLoanCalculator({ tenure:'500' }))
  expect(r.current.visibleErrors).toEqual({})
  act(() => r.current.setUnit('months'))
  expect(r.current.values.tenure).toBe('6000')
  expect(r.current.visibleErrors.tenure).toBeDefined()
  act(() => r.current.setField('rate', ''))
  expect(r.current.errorList.map(e => e.field)).toEqual(['rate', 'tenure'])
  expect(r.current.errorList[0].label).toBe('Interest rate')
  expect(r.current.barLabel).toBe('Fix 2 fields to see your EMI')
})
test('reset restores defaults', () => {
  const { result: r } = renderHook(() => useLoanCalculator())
  act(() => { r.current.setExisting(true); r.current.setField('paid', '5'); r.current.setMode('emi'); r.current.setFromControl('rate', 9) })
  act(() => r.current.reset())
  expect(r.current.values).toEqual({ amount:'25,00,000', rate:'8.5', tenure:'20', unit:'years', existing:false, paid:'', pre:'' })
  expect(r.current.mode).toBe('tenure')
})
