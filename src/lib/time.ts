export const timeError = 'Escribe la hora en formato de 24 horas, por ejemplo 14:30 o 1430.'

export function parseTime(input: string) {
  const value = input.trim()
  if (!value) return { kind: 'empty' } as const

  const match = /^(\d{1,2}):?(\d{2})$/.exec(value)
  if (!match) return { kind: 'invalid' } as const

  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour > 23 || minute > 59) return { kind: 'invalid' } as const

  return {
    kind: 'valid',
    hour,
    minute,
    formatted: `${String(hour).padStart(2, '0')}:${match[2]}`,
  } as const
}

export function formatTimeTyping(value: string): string {
  return value.replace(/^(\d{2})(\d{2})$/, '$1:$2')
}
