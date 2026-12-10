import { groupIn } from './format'

const stripZeros = (d: string): string => d.replace(/^0+(?=\d)/, '')

// Everything after the first '.' is dropped, so pasted decimals never become part of the amount.
function cleanMoney(raw: string): string {
  const d = stripZeros(raw.split('.')[0].replace(/\D/g, '')).slice(0, 10)
  return d ? groupIn(Number(d)) : ''
}

export function cleanAmount(raw: string): string {
  return cleanMoney(raw)
}

export function cleanRate(raw: string): string {
  let v = raw.replace(/[^\d.]/g, '')
  const i = v.indexOf('.')
  if (i >= 0) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, '').slice(0, 2)
  return v.slice(0, 6)
}

export function cleanTenure(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 3)
}

export function cleanCount(raw: string): string {
  return stripZeros(raw.replace(/\D/g, '')).slice(0, 3)
}
