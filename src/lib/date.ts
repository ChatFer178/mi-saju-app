import type { CivilDate } from './saju'

export const dateErrors = {
  empty: 'Escribe tu fecha de nacimiento para continuar.',
  format: 'No entendimos esa fecha. Escribe día, mes y año, por ejemplo 01/05/1990.',
  nonexistent: 'Esa fecha no existe en el calendario. Revisa el día, el mes y el año.',
  future: 'Esa fecha aún no ha llegado. Escribe una fecha que ya haya pasado.',
  tooEarly: 'Por ahora solo podemos calcular fechas a partir de 1900.',
} as const

type DateResult = { date: CivilDate } | { error: keyof typeof dateErrors }

export function localToday(): CivilDate {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }
}

function dateNumber({ year, month, day }: CivilDate) {
  return year * 10_000 + month * 100 + day
}

export function parseDate(input: string, today: CivilDate): DateResult {
  const value = input.trim()
  if (!value) return { error: 'empty' }
  const match = /^(\d{2})(\d{2})(\d{4})$/.exec(value)
    ?? /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{4})$/.exec(value)
  if (!match) return { error: 'format' }
  const [, rawDay, rawMonth, rawYear] = match
  const date = { year: Number(rawYear), month: Number(rawMonth), day: Number(rawDay) }
  const { year, month, day } = date
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (month < 1 || month > 12 || day < 1 || day > days[month - 1]) return { error: 'nonexistent' }
  if (year < 1900) return { error: 'tooEarly' }
  if (dateNumber(date) > dateNumber(today)) return { error: 'future' }
  return { date }
}

export function formatDate({ day, month, year }: CivilDate): string {
  return [String(day).padStart(2, '0'), String(month).padStart(2, '0'), String(year)].join('/')
}

export function formatTyping(value: string, inserting: boolean): string {
  if (!inserting || !/^(?:\d+|\d{2}\/\d{0,2}|\d{2}\/\d{2}\/\d{0,4})$/.test(value)) return value
  const digits = value.replaceAll('/', '')
  if (digits.length > 8) return value
  const formatted = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/')
  return digits.length === 2 || digits.length === 4 ? formatted + '/' : formatted
}
