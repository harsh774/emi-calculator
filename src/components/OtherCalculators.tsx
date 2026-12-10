import type { ReactNode } from 'react'
import '../styles/shell.css'

type Item = { name: string; text: string; tint: string; icon: ReactNode }

const stroke = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

const items: Item[] = [
  {
    name: 'Car Depreciation',
    text: 'Your car’s value as it ages',
    tint: '#EAF0FA',
    icon: (
      <svg {...stroke} stroke="#1E4E9A">
        <path d="M5 16l1.5-5h11L19 16M5 16h14v3H5zM7.5 19v1.5M16.5 19v1.5" />
        <circle cx="8" cy="16" r=".6" />
        <circle cx="16" cy="16" r=".6" />
      </svg>
    ),
  },
  {
    name: 'Loan Eligibility',
    text: 'How much you may be able to borrow',
    tint: '#E6F4EC',
    icon: (
      <svg {...stroke} stroke="#187A44">
        <path d="M4 20V10l8-6 8 6v10H4zM9 20v-6h6v6" />
      </svg>
    ),
  },
  {
    name: 'Credit Card Interest',
    text: 'Interest on an unpaid card balance',
    tint: '#FDF1E2',
    icon: (
      <svg {...stroke} stroke="#8A5300">
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M3 10h18M7 15h4" />
      </svg>
    ),
  },
  {
    name: 'Fixed Deposit Returns',
    text: 'What your deposit earns by maturity',
    tint: '#EAF0FA',
    icon: (
      <svg {...stroke} stroke="#1E4E9A">
        <path d="M4 18l5-5 4 3 7-8M15 8h5v5" />
      </svg>
    ),
  },
]

export default function OtherCalculators() {
  return (
    <section className="shell-card shell-other" aria-labelledby="oc-h">
      <div className="shell-other-head">
        <div>
          <h2 id="oc-h">Try another calculator</h2>
          <p>While we fix this one, you can use these.</p>
        </div>
        <a href="#" className="shell-other-all">
          See all calculators
        </a>
      </div>
      <ul className="shell-other-list">
        {items.map((it) => (
          <li key={it.name}>
            <a href="#" className="shell-oc">
              <span className="shell-oc-icon" style={{ background: it.tint }}>
                {it.icon}
              </span>
              <span className="shell-oc-row">
                <b>{it.name}</b>
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </span>
              <span className="shell-oc-text">{it.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
