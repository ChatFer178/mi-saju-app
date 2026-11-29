import { describe, expect, it } from 'vitest'
import { dayPillar, hourPillar, julianDayNumber, sexagenaryIndex } from './saju'

describe('Julian day and original day pillar', () => {
  it.each([
    [1900, 1, 1, 2415021],
    [1970, 1, 1, 2440588],
    [2000, 1, 1, 2451545],
  ])('%i-%i-%i has JDN %i', (year, month, day, jdn) => {
    expect(julianDayNumber({ year, month, day })).toBe(jdn)
  })

  it.each([
    [1900, 1, 1, '甲戌', 'wood', 10],
    [1949, 10, 1, '甲子', 'wood', 0],
    [1990, 5, 1, '丙寅', 'fire', 2],
    [1995, 5, 1, '壬辰', 'water', 28],
    [1995, 5, 3, '甲午', 'wood', 30],
    [1995, 5, 5, '丙申', 'fire', 32],
    [1995, 5, 7, '戊戌', 'earth', 34],
    [1995, 5, 9, '庚子', 'metal', 36],
    [2000, 1, 1, '戊午', 'earth', 54],
    [2000, 1, 2, '己未', 'earth', 55],
    [2000, 1, 3, '庚申', 'metal', 56],
    [2000, 1, 4, '辛酉', 'metal', 57],
    [2000, 1, 5, '壬戌', 'water', 58],
    [2000, 1, 6, '癸亥', 'water', 59],
    [2000, 1, 7, '甲子', 'wood', 0],
    [2000, 1, 8, '乙丑', 'wood', 1],
    [2000, 1, 9, '丙寅', 'fire', 2],
    [2000, 1, 10, '丁卯', 'fire', 3],
    [2024, 1, 1, '甲子', 'wood', 0],
    [2024, 1, 2, '乙丑', 'wood', 1],
  ])('%i-%i-%i is %s (%s), index %i', (year, month, day, hanja, elementKey, index) => {
    const result = dayPillar({ year, month, day })
    expect(result.stem.hanja + result.branch.hanja).toBe(hanja)
    expect(result.elementKey).toBe(elementKey)
    expect(result.cycleIndex).toBe(index)
  })

  it.each([[1900, 28], [2000, 29]])('advances one day across February in %i', (year, lastDay) => {
    expect(sexagenaryIndex({ year, month: 3, day: 1 }))
      .toBe((sexagenaryIndex({ year, month: 2, day: lastDay }) + 1) % 60)
  })

  it('returns to the same index after exactly 60 days', () => {
    const start = { year: 2000, month: 1, day: 1 }
    const end = { year: 2000, month: 3, day: 1 }
    expect(julianDayNumber(end) - julianDayNumber(start)).toBe(60)
    expect(sexagenaryIndex(end)).toBe(sexagenaryIndex(start))
  })
})

describe('hour pillar (五鼠遁)', () => {
  it.each([
    [2024, 1, 1, 22, 59, '乙亥', 'wood', false],
    [2024, 1, 1, 23, 0, '丙子', 'fire', true],
    [2024, 1, 1, 23, 59, '丙子', 'fire', true],
    [2024, 1, 1, 0, 0, '甲子', 'wood', false],
    [2024, 1, 1, 0, 59, '甲子', 'wood', false],
    [2024, 1, 1, 1, 0, '乙丑', 'wood', false],
    [2024, 1, 1, 12, 0, '庚午', 'metal', false],
    [2000, 1, 1, 0, 30, '壬子', 'water', false],
    [2000, 1, 1, 23, 30, '甲子', 'wood', true],
    [2000, 1, 1, 13, 0, '己未', 'earth', false],
    [1990, 5, 1, 8, 0, '壬辰', 'water', false],
    [2024, 1, 2, 23, 59, '戊子', 'earth', true],
  ])('%i-%i-%i at %i:%i yields %s (%s), next-day stem %s', (year, month, day, hour, minute, hanja, elementKey, usesNextDayStem) => {
    const civilDay = dayPillar({ year, month, day })
    const result = hourPillar(civilDay.cycleIndex % 10, hour, minute)
    expect(result.stem.hanja + result.branch.hanja).toBe(hanja)
    expect(result).toMatchObject({ elementKey, usesNextDayStem })
  })

  it.each([
    [0, 5, '甲子'],
    [1, 6, '丙子'],
    [2, 7, '戊子'],
    [3, 8, '庚子'],
    [4, 9, '壬子'],
  ])('maps day stems %i and %i to %s at midnight', (first, second, hanja) => {
    for (const dayStemIndex of [first, second]) {
      const { stem, branch } = hourPillar(dayStemIndex, 0, 0)
      expect(stem.hanja + branch.hanja).toBe(hanja)
    }
  })

  it.each([
    [0, '丙子'], [1, '戊子'], [2, '庚子'], [3, '壬子'], [4, '甲子'],
    [5, '丙子'], [6, '戊子'], [7, '庚子'], [8, '壬子'], [9, '甲子'],
  ])('maps day stem %i to %s at 23:30', (dayStemIndex, expected) => {
    const { stem, branch } = hourPillar(dayStemIndex, 23, 30)
    expect(stem.hanja + branch.hanja).toBe(expected)
  })
})
