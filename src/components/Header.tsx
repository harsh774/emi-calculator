import Logo from './Logo'
import '../styles/shell.css'

export default function Header() {
  return (
    <header className="shell-header">
      <div aria-hidden="true" className="shell-header-orb" />
      <div className="shell-header-inner">
        <a href="#" aria-label="Kistly home" className="shell-brand">
          <Logo />
          <span className="shell-brand-name">Kistly</span>
        </a>
        <nav aria-label="Breadcrumb" className="shell-crumbs">
          <a href="#">Home</a>
          <span aria-hidden="true">›</span>
          <a href="#">Calculators</a>
          <span aria-hidden="true">›</span>
          <span aria-current="page">Loan EMI</span>
        </nav>
        <p className="shell-eyebrow">LOANS</p>
        <h1 className="shell-title">Loan EMI Calculator</h1>
        <p className="shell-lede">
          See your monthly instalment, the total interest over the loan, and how every payment splits
          between principal and interest.
        </p>
      </div>
    </header>
  )
}
