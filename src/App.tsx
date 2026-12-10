import LoanForm from './components/LoanForm'
import ResultPanel from './components/ResultPanel'
import { useLoanCalculator } from './state/useLoanCalculator'
import './styles/app.css'

export default function App() {
  const model = useLoanCalculator()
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
    </div>
  )
}
