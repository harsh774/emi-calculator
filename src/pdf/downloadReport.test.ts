import { afterEach, beforeEach, vi } from 'vitest'
import type { ReportData } from './reportData'

const toBlob = vi.fn()
vi.mock('@react-pdf/renderer', () => ({ pdf: () => ({ toBlob }) }))
vi.mock('./EmiReport', () => ({ default: () => null }))

import { downloadReport, REPORT_FILE } from './downloadReport'

const data = {} as ReportData

beforeEach(() => {
  vi.useFakeTimers()
  URL.createObjectURL = vi.fn(() => 'blob:report')
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  toBlob.mockReset()
})

test('saves the PDF through a temporary link', async () => {
  toBlob.mockResolvedValue(new Blob(['%PDF']))
  const clicked: HTMLAnchorElement[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    clicked.push(this)
    expect(document.body.contains(this)).toBe(true)
  })

  await downloadReport(data)

  expect(clicked).toHaveLength(1)
  expect(clicked[0].download).toBe(REPORT_FILE)
  expect(clicked[0].href).toBe('blob:report')
  expect(document.body.contains(clicked[0])).toBe(false)
  vi.runAllTimers()
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:report')
})

test('rejects when the PDF cannot be built', async () => {
  toBlob.mockRejectedValue(new Error('render failed'))
  await expect(downloadReport(data)).rejects.toThrow('render failed')
  expect(URL.createObjectURL).not.toHaveBeenCalled()
})
