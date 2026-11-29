import { describe, expect, it } from 'vitest'
import { formatTimeTyping, parseTime } from './time'

describe('optional time input', () => {
  it.each(['', '   '])('treats %j as missing', input => {
    expect(parseTime(input)).toEqual({ kind: 'empty' })
  })

  it.each(['24:00', '12:60', 'abc', '12:6', '14.30', '14:', '12:00 PM', '003:05'])('rejects %j', input => {
    expect(parseTime(input)).toEqual({ kind: 'invalid' })
  })

  it.each([
    ['7:05', 7, 5, '07:05'],
    ['23:59', 23, 59, '23:59'],
    ['00:00', 0, 0, '00:00'],
    [' 14:30 ', 14, 30, '14:30'],
  ])('normalizes %j', (input, hour, minute, formatted) => {
    expect(parseTime(input)).toEqual({ kind: 'valid', hour, minute, formatted })
  })

  it.each([
    ['14', '14'],
    ['143', '14:3'],
    ['1430', '14:30'],
    ['7:05', '7:05'],
  ])('formats numeric entry %j', (input, expected) => {
    expect(formatTimeTyping(input)).toBe(expected)
  })
})
