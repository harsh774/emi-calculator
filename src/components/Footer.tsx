import '../styles/shell.css'

export default function Footer() {
  return (
    <footer className="shell-footer">
      <p>
        <b>How it is calculated.</b> EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the loan amount, r
        the monthly rate (annual rate ÷ 12 ÷ 100) and n the number of monthly instalments.
      </p>
      <p>
        <b>Disclaimer.</b> This calculator gives an estimate for information only. It is not a loan offer,
        an approval or financial advice. Your actual EMI, interest and eligibility depend on your lender’s
        terms, fees, credit assessment and disbursement date.
      </p>
      <p>© 2026 Kistly. All rights reserved.</p>
    </footer>
  )
}
