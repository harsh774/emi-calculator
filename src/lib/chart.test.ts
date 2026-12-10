import { expect, test } from 'vitest'
import { simulateLoan } from './loan'
import { chartModel } from './chart'

test('sample ticks and cross text', () => {
  const b = simulateLoan(2500000, 8.5, 240, 0, 0, 'tenure'), c = chartModel(b, b, false)
  expect(c.crossText).toBe('From year 8, you will have paid more than you still owe.')
  expect(c.basePath).toBeNull(); expect(c.todayLeft).toBeNull()
  expect(c.xTicks[0].label).toBe('Start'); expect(c.xTicks[c.xTicks.length - 1].label).toBe('Yr 20')
})
test('part-payment markers', () => {
  const b = simulateLoan(2500000, 8.5, 240, 0, 0, 'tenure'), s = simulateLoan(2500000, 8.5, 240, 36, 200000, 'tenure')
  const c = chartModel(s, b, true)
  expect(c.endLabel).toBe('Now ends 17y 2m'); expect(c.todayLeft).toBeCloseTo(15, 1)
  expect(c.basePath!.startsWith('M150.0')).toBe(true)
  expect(c.points[c.defaultIndex].today).toBe(true)
})
test('short loan ticks', () => {
  const s = simulateLoan(100000, 12, 12, 0, 0, 'tenure'), c = chartModel(s, s, false)
  expect(c.xTicks.map(t => t.label)).toEqual(['Start', 'Yr 1']); expect(c.yTicks.map(t => t.label)).toEqual(['₹0','₹50K','₹1L','₹1.5L','₹2L'])
})
