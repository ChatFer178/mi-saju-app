import { describe, expect, it } from 'vitest'
import { buildShareUrl, compatibility, decodeFriend, elementKeys, elements } from './elements'

describe('element share links', () => {
  it.each(elementKeys)('only encodes the %s element', key => {
    const id = elements[key].id
    const url = buildShareUrl('https://example.test/mi-saju/?date=01%2F05%2F1990&amigo=metal#1990', key)
    expect(url).toBe(`https://example.test/mi-saju/?amigo=${id}`)
    expect(url).not.toMatch(/\d/)
    expect(decodeFriend(new URL(url).search)).toBe(key)
  })

  it.each(['', '?amigo=wood', '?amigo=bogus', '?amigo=01%2F05%2F1990', '?amigo=fuego&amigo=metal', '?amigo=Fuego'])
    ('ignores %j', search => expect(decodeFriend(search)).toBeUndefined())
})

const expectedRelations = [
  ['=', 'G>', 'C>', 'C<', 'G<'],
  ['G<', '=', 'G>', 'C>', 'C<'],
  ['C<', 'G<', '=', 'G>', 'C>'],
  ['C>', 'C<', 'G<', '=', 'G>'],
  ['G>', 'C>', 'C<', 'G<', '='],
]

describe('all 25 ordered friend pairs', () => {
  it.each(elementKeys.flatMap((a, row) => elementKeys.map((b, col) => [a, b, expectedRelations[row][col]] as const)))
    ('classifies %s and %s as %s', (a, b, expected) => {
      const relation = compatibility(a, b)
      expect(relation).toEqual(compatibility(b, a))
      expect(relation.text).toBeTruthy()
      if (expected === '=') {
        expect(relation.kind).toBe('same')
        return
      }
      expect(relation).toMatchObject({
        kind: expected.startsWith('G') ? 'generating' : 'controlling',
        source: expected.endsWith('>') ? a : b,
        target: expected.endsWith('>') ? b : a,
      })
    })
})
