import { inr, groupIn, amountInWords, shortInr } from './format'

test('inr rounds to whole rupees', () => { expect(inr(21695.6)).toBe('₹21,696') })
test('groupIn uses lakh grouping', () => { expect(groupIn(2500000)).toBe('25,00,000') })
test.each([[2500000,'₹25 lakh'],[15000000,'₹1.5 crore'],[50000,'₹50 thousand'],[999,'']])('words %d', (n, w) => expect(amountInWords(n)).toBe(w))
test.each([[200000,'₹2L'],[15000000,'₹1.5Cr'],[50000,'₹50K'],[0,'₹0']])('short %d', (n, s) => expect(shortInr(n)).toBe(s))
