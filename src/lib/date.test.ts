import { describe, expect, it } from 'vitest'
import { formatDate, formatTyping, parseDate } from './date'

const today = { year: 2024, month: 1, day: 2 }

describe('birth date input', () => {
  it.each([
    '01051990', '1.5.1990', '01 05 1990', '01-05-1990', '01/05/1990', ' 1/05/1990 ',
  ])('accepts and normalizes %j', input => {
    const expected = { year: 1990, month: 5, day: 1 }
    const result = parseDate(input, today)
    expect(result).toEqual({ date: expected })
    if ('date' in result) expect(formatDate(result.date)).toBe('01/05/1990')
  })

  it.each([
    ['', 'empty'], ['   ', 'empty'], ['garbage', 'format'], ['1990-05-01', 'format'],
    ['31/04/2001', 'nonexistent'], ['29/02/1900', 'nonexistent'],
    ['01/13/2000', 'nonexistent'], ['00/01/2000', 'nonexistent'],
    ['03/01/2024', 'future'], ['31/12/1899', 'tooEarly'],
  ])('rejects %j as %s', (value, error) => {
    expect(parseDate(value, today)).toEqual({ error })
  })

  it.each([
    ['28/02/1900', { year: 1900, month: 2, day: 28 }],
    ['29/02/2000', { year: 2000, month: 2, day: 29 }],
    ['02/01/2024', today],
  ] as const)('accepts the calendar boundary %s', (input, date) => {
    expect(parseDate(input, today)).toEqual({ date })
  })

  it.each([
    ['01', true, '01/'], ['01/05', true, '01/05/'], ['01051990', true, '01/05/1990'],
    ['1/5/1990', true, '1/5/1990'], ['1.5.1990', true, '1.5.1990'],
    ['01', false, '01'], ['01/0', false, '01/0'],
  ] as const)('formats %j when inserting is %s', (value, inserting, expected) => {
    expect(formatTyping(value, inserting)).toBe(expected)
  })
})
