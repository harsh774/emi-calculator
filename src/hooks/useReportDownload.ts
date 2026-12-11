import { useCallback, useRef, useState } from 'react'
import type { ReportData } from '../pdf/reportData'

export function useReportDownload(build: () => ReportData | null) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const running = useRef(false)

  const start = useCallback(async () => {
    if (running.current) return
    const data = build()
    if (!data) return
    running.current = true
    setBusy(true)
    setError(null)
    try {
      const { downloadReport } = await import('../pdf/downloadReport')
      await downloadReport(data)
    } catch {
      setError('Couldn’t create the PDF. Try again.')
    } finally {
      running.current = false
      setBusy(false)
    }
  }, [build])

  return { busy, error, start }
}
