import { expect, test } from 'vitest'
import { cleanAmount, cleanCount, cleanRate, cleanTenure } from './input'

test.each([['2500000.75','25,00,000'],['25,00,000.5','25,00,000'],['00012','12'],['abc',''],['12345678901','1,23,45,67,890']])('amount %s', (i, o) => expect(cleanAmount(i)).toBe(o))
test.each([['8.555','8.55'],['8..5','8.5'],['a9','9'],['1234567','123456']])('rate %s', (i, o) => expect(cleanRate(i)).toBe(o))
test('tenure keeps 3 digits', () => expect(cleanTenure('12a34')).toBe('123'))
test('count strips leading zeros', () => expect(cleanCount('036')).toBe('36'))
