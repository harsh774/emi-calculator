import { useRef, useState } from 'react'
import BreakdownSheet from './components/BreakdownSheet'
import LoanForm from './components/LoanForm'
import MobileEmiBar from './components/MobileEmiBar'
import ResultPanel from './components/ResultPanel'
import { useLoanCalculator } from './state/useLoanCalculator'
import './styles/app.css'
import './styles/mobile.css'

export default function App() {
  const model = useLoanCalculator()
  const [sheetOpen, setSheetOpen] = useState(false)
  const barBtn = useRef<HTMLButtonElement>(null)
  const closeSheet = () => { setSheetOpen(false); barBtn.current?.focus() }
  const toSchedule = () => {
    setSheetOpen(false)
    document.getElementById('schedule')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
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
      <main className="main">
        <section aria-label="Calculator" className="glass calc">
          <LoanForm model={model} />
          <ResultPanel model={model} />
        </section>
      </main>
      <MobileEmiBar model={model} onOpen={() => setSheetOpen(true)} onFix={fixNow} buttonRef={barBtn} />
      <BreakdownSheet open={sheetOpen} model={model} onClose={closeSheet} onSchedule={toSchedule} />
    </div>
  )
}
