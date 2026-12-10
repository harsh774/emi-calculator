import type { DocumentProps } from '@react-pdf/renderer'
import type { ReactElement } from 'react'
import type { ReportData } from './reportData'

export const REPORT_FILE = 'kistly-emi-report.pdf'

// Loads the PDF renderer only when asked, so it stays out of the main bundle.
// Rejects if the PDF can't be built; the caller shows the error state.
export async function downloadReport(data: ReportData): Promise<void> {
  const [{ pdf }, { default: EmiReport }, { createElement }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('./EmiReport'),
    import('react'),
  ])
  const doc = createElement(EmiReport, { data }) as unknown as ReactElement<DocumentProps>
  const blob = await pdf(doc).toBlob()
  const url = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = REPORT_FILE
    document.body.appendChild(a)
    a.click()
    a.remove()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
