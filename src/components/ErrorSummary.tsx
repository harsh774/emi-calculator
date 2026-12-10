import type { ErrorItem } from '../state/useLoanCalculator'
import type { Field } from '../lib/validation'

interface Props { items: ErrorItem[]; onGo: (f: Field) => void }

export default function ErrorSummary({ items, onGo }: Props) {
  const go = (f: Field) => {
    onGo(f)
    const el = document.getElementById('f-' + f)
    if (el) {
      el.focus()
      el.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
    }
  }
  return (
    <ul className="fix-list">
      {items.map(item => (
        <li key={item.field}>
          <button type="button" className="fix" onClick={() => go(item.field)}>
            {/* one text element so the message never stands alone as a copy of the field error */}
            <span className="fix-text">{item.label}<br />{item.text}</span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="fix-arrow"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </li>
      ))}
    </ul>
  )
}
