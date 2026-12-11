import { useCallback, useRef, useState } from 'react'
import Footer from './components/Footer'
import Header from './components/Header'
import BreakdownSheet from './components/BreakdownSheet'
import LoanForm from './components/LoanForm'
import MobileEmiBar from './components/MobileEmiBar'
import { OfflineBanner } from './components/OfflineBanner'
import { ProgressChart } from './components/ProgressChart'
import ResultPanel from './components/ResultPanel'
import { Schedule } from './components/Schedule'
import { useOnline } from './hooks/useOnline'
import { useReportDownload } from './hooks/useReportDownload'
import { buildReportData } from './pdf/reportData'
import { useLoanCalculator } from './state/useLoanCalculator'
import './styles/app.css'
import './styles/mobile.css'

export default function App() {
  const model = useLoanCalculator()
  const online = useOnline()
  const result = model.result
  const { values, mode } = model
  const buildReport = useCallback(
    () => (result ? buildReportData(values, result, mode, new Date()) : null),
    [values, result, mode],
  )
  const report = useReportDownload(buildReport)
  const [sheetOpen, setSheetOpen] = useState(false)
  const barBtn = useRef<HTMLButtonElement>(null)
  const closeSheet = () => { setSheetOpen(false); barBtn.current?.focus() }
  const toSchedule = () => {
    setSheetOpen(false)
    document.getElementById('schedule')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    document.getElementById('sch-h')?.focus({ preventScroll: true })
  }
  const fixNow = () => {
    const first = model.errorList[0]
    if (!first) return
    model.touch(first.field)
    const el = document.getElementById('f-' + first.field)
    el?.focus()
    el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }
  return (
    <div className="page">
      <div aria-hidden="true" className="page-blob page-blob-blue" />
      <div aria-hidden="true" className="page-blob page-blob-green" />
      <Header />
      <main className="main">
        {!online && <OfflineBanner />}
        <section aria-label="Calculator" className="glass calc">
          <LoanForm model={model} />
          <ResultPanel model={model} />
        </section>
        {result ? (
          <ProgressChart sim={result.sim} base={result.base} active={result.active} />
        ) : (
          <p className="glass page-placeholder">The graph appears once your loan details are valid.</p>
        )}
        <div id="schedule">
          {result ? (
            <Schedule rows={result.sim.rows} hasPre={result.hasPre} online={online} onDownload={report.start} busy={report.busy} error={report.error} />
          ) : (
            <p className="glass page-placeholder">The schedule appears once your loan details are valid.</p>
          )}
        </div>
      </main>
      <Footer />
      <MobileEmiBar model={model} onOpen={() => setSheetOpen(true)} onFix={fixNow} buttonRef={barBtn} />
      <BreakdownSheet open={sheetOpen} model={model} onClose={closeSheet} onSchedule={toSchedule} />
    </div>
  )
}
