const inrFmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const groupFmt = new Intl.NumberFormat('en-IN')

const trim = (n: number): string => String(Number(n.toFixed(2)))

export function inr(n: number): string {
  return inrFmt.format(Math.round(n))
}

export function groupIn(n: number): string {
  return groupFmt.format(n)
}

export function amountInWords(n: number): string {
  if (n >= 1e7) return '₹' + trim(n / 1e7) + ' crore'
  if (n >= 1e5) return '₹' + trim(n / 1e5) + ' lakh'
  if (n >= 1e3) return '₹' + trim(n / 1e3) + ' thousand'
  return ''
}

export function shortInr(n: number): string {
  if (n >= 1e7) return '₹' + trim(n / 1e7) + 'Cr'
  if (n >= 1e5) return '₹' + trim(n / 1e5) + 'L'
  if (n >= 1e3) return '₹' + trim(n / 1e3) + 'K'
  return '₹' + Math.round(n)
}
