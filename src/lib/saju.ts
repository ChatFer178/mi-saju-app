export interface CivilDate {
  year: number
  month: number
  day: number
}

const stems = [
  ['갑', '甲', 'Gap'], ['을', '乙', 'Eul'], ['병', '丙', 'Byeong'],
  ['정', '丁', 'Jeong'], ['무', '戊', 'Mu'], ['기', '己', 'Gi'],
  ['경', '庚', 'Gyeong'], ['신', '辛', 'Sin'], ['임', '壬', 'Im'], ['계', '癸', 'Gye'],
].map(([ko, hanja, roman]) => ({ ko, hanja, roman }))

const branches = [
  ['자', '子', 'ja'], ['축', '丑', 'chuk'], ['인', '寅', 'in'],
  ['묘', '卯', 'myo'], ['진', '辰', 'jin'], ['사', '巳', 'sa'],
  ['오', '午', 'o'], ['미', '未', 'mi'], ['신', '申', 'sin'],
  ['유', '酉', 'yu'], ['술', '戌', 'sul'], ['해', '亥', 'hae'],
].map(([ko, hanja, roman]) => ({ ko, hanja, roman }))

const stemElements = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'] as const

export function julianDayNumber({ year, month, day }: CivilDate): number {
  const shift = Math.floor((14 - month) / 12)
  const y = year + 4800 - shift
  const m = month + 12 * shift - 3
  return day + Math.floor((153 * m + 2) / 5) + 365 * y
    + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045
}

export function sexagenaryIndex(date: CivilDate): number {
  return ((julianDayNumber(date) + 49) % 60 + 60) % 60
}

export function dayPillar(date: CivilDate) {
  const cycleIndex = sexagenaryIndex(date)
  return {
    cycleIndex,
    stem: stems[cycleIndex % 10],
    branch: branches[cycleIndex % 12],
    elementKey: stemElements[cycleIndex % 10],
  }
}

export function hourPillar(dayStemIndex: number, hour: number, minute: number) {
  const branchIndex = Math.floor((hour + 1) / 2) % 12
  // 五鼠遁 uses the next day's stem during the late 子 hour. The civil day pillar still changes at midnight.
  const usesNextDayStem = hour * 60 + minute >= 23 * 60
  const baseStemIndex = usesNextDayStem ? (dayStemIndex + 1) % 10 : dayStemIndex
  const stemIndex = ((baseStemIndex % 5) * 2 + branchIndex) % 10
  return {
    stem: stems[stemIndex],
    branch: branches[branchIndex],
    elementKey: stemElements[stemIndex],
    usesNextDayStem,
  }
}
