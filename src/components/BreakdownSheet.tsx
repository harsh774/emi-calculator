import { useEffect, useRef } from 'react'
import type { CalculatorModel } from '../state/useLoanCalculator'
import ResultSummary from './ResultSummary'

interface Props { open: boolean; model: CalculatorModel; onClose: () => void; onSchedule: () => void }

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export default function BreakdownSheet({ open, model, onClose, onSchedule }: Props) {
  const sheet = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  const hasResult = !!model.result

  // Close if the result goes away or the viewport becomes wide.
  useEffect(() => {
    if (open && !hasResult) closeRef.current()
  }, [open, hasResult])
  useEffect(() => {
    if (!open || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(min-width: 768px)')
    const onChange = () => { if (mq.matches) closeRef.current() }
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [open])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return }
      if (e.key !== 'Tab' || !sheet.current) return
      const items = Array.from(sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!sheet.current.contains(active)) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  if (!open || !model.result) return null
  return (
    <div className="sheet-wrap">
      <div className="sheet-backdrop" data-testid="sheet-backdrop" onClick={onClose} />
      <div ref={sheet} className="sheet res" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="sheet-head">
          <h2 id="sheet-title" className="sheet-title">EMI breakdown</h2>
          <button ref={closeBtn} type="button" className="sheet-close" aria-label="Close breakdown" onClick={onClose}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="res-body">
          <ResultSummary result={model.result} />
          <button type="button" className="sheet-sched" onClick={onSchedule}>See year-by-year schedule</button>
        </div>
      </div>
    </div>
  )
}
