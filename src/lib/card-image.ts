import { elements, type ElementKey } from './elements'

export async function createCardImage(card: HTMLElement, element: ElementKey): Promise<Blob> {
  const { hanja, ko } = elements[element]
  await Promise.all([
    document.fonts.ready,
    document.fonts.load('1em "MiSaju CJK"', hanja + ko),
  ])
  const { toBlob } = await import('html-to-image')
  const blob = await toBlob(card, { canvasWidth: 360, canvasHeight: 640, pixelRatio: 3, style: { borderRadius: '0', boxShadow: 'none' } })
  if (!blob) throw new Error('No se pudo crear el PNG.')
  return blob
}

export function downloadCard(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
