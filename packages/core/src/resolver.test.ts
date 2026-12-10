import { describe, expect, it } from 'vitest'
import { explain, messages, resolve, t, type Item, type Problem } from './index.ts'

interface ItemInput extends Partial<Omit<Item, 'bom'>> {
  id: string
  name: string
  bom?: { part: string; quantity: number; kind: string }[]
}

function makeItem(input: ItemInput): Item {
  return {
    requires: [],
    conflicts: [],
    replaces: [],
    ...input,
    bom: (input.bom ?? []).map((line) => ({
      ...line,
      kind: line.kind === 'printed' ? 'printed' : 'bought',
    })),
  }
}

const catalog = [
  { id: 'stealthburner', name: 'Stealthburner' },
  { id: 'tap', name: 'Voron Tap', requires: ['stealthburner'] },
  { id: 'klicky', name: 'Klicky probe', conflicts: ['tap'] },
].map(makeItem)

describe('resolve', () => {
  it('accepts a consistent selection', () => {
    expect(resolve(catalog, ['stealthburner', 'tap'])).toMatchObject({ ok: true, problems: [], notes: [] })
  })

  it('explains a missing requirement', () => {
    expect(resolve(catalog, ['tap']).problems).toEqual([
      { type: 'missing-requirement', id: 'tap', requires: 'stealthburner' },
    ])
  })

  it('reports a conflict once, whichever side declares it', () => {
    const result = resolve(catalog, ['stealthburner', 'tap', 'klicky'])
    expect(result.ok).toBe(false)
    expect(result.problems).toEqual([{ type: 'conflict', id: 'klicky', with: 'tap' }])
  })

  it('reports a conflict once when both sides declare it', () => {
    const both = [
      makeItem({ id: 'a', name: 'A', conflicts: ['b'] }),
      makeItem({ id: 'b', name: 'B', conflicts: ['a'] }),
    ]
    expect(resolve(both, ['a', 'b']).problems).toEqual([{ type: 'conflict', id: 'a', with: 'b' }])
  })

  it('rejects unknown ids', () => {
    expect(resolve(catalog, ['nope']).problems).toEqual([{ type: 'unknown', id: 'nope' }])
  })

  describe('replaces', () => {
    const items = [
      { id: 'base', name: 'Base', bom: [{ part: 'x', quantity: 2, kind: 'bought' }, { part: 'y', quantity: 1, kind: 'bought' }] },
      { id: 'a', name: 'Mod A', replaces: ['x'], bom: [{ part: 'z', quantity: 1, kind: 'printed' }] },
      { id: 'b', name: 'Mod B', replaces: ['x'] },
    ].map(makeItem)

    it('drops the replaced lines and adds a note, not a problem', () => {
      const result = resolve(items, ['base', 'a'])
      expect(result.problems).toEqual([])
      expect(result.notes).toEqual([{ type: 'replaced', part: 'x', by: 'a' }])
      expect(result.bom.map((line) => line.part)).toEqual(['y', 'z'])
    })

    it('reports two items replacing the same part', () => {
      expect(resolve(items, ['base', 'a', 'b']).problems).toEqual([
        { type: 'replace-clash', part: 'x', items: ['a', 'b'] },
      ])
    })
  })

  describe('explain', () => {
    const named = [
      ...catalog,
      makeItem({ id: 'a', name: 'Mod A' }),
      makeItem({ id: 'b', name: 'Mod B' }),
    ]
    it('has a message for every problem type', () => {
      expect(explain({ type: 'unknown', id: 'nope' }, named)).toBe('nope is not in the catalog')
      expect(explain({ type: 'missing-requirement', id: 'tap', requires: 'stealthburner' }, named)).toBe(
        'Voron Tap requires Stealthburner',
      )
      expect(explain({ type: 'conflict', id: 'klicky', with: 'tap' }, named)).toBe(
        'Klicky probe conflicts with Voron Tap',
      )
      expect(explain({ type: 'replace-clash', part: 'x', items: ['a', 'b'] }, named)).toBe(
        'Mod A and Mod B both replace x',
      )
    })
  })

  describe('message vocabulary', () => {
    it('has an entry for every problem type', () => {
      const types: Problem['type'][] = ['unknown', 'missing-requirement', 'conflict', 'replace-clash']
      for (const type of types) expect(messages).toHaveProperty(`problem.${type}`)
    })

    it('fills placeholders and keeps unknown ones visible', () => {
      expect(t('problem.conflict', { id: 'A', with: 'B' })).toBe('A conflicts with B')
      expect(t('problem.conflict', { id: 'A' })).toBe('A conflicts with {with}')
    })

    it('uses a replacement vocabulary when given one', () => {
      const other = { ...messages, 'problem.conflict': '{id} kolliderar med {with}' }
      expect(t('problem.conflict', { id: 'A', with: 'B' }, other)).toBe('A kolliderar med B')
    })
  })

  describe('merged BoM', () => {
    it('sums lines with the same part from several items', () => {
      const items = [
        { id: 'a', name: 'A', bom: [{ part: 'm3', quantity: 4, kind: 'bought' }] },
        { id: 'b', name: 'B', bom: [{ part: 'm3', quantity: 6, kind: 'bought' }, { part: 'p', quantity: 1, kind: 'printed' }] },
      ].map(makeItem)
      expect(resolve(items, ['a', 'b']).bom).toEqual([
        { part: 'm3', quantity: 10, kind: 'bought' },
        { part: 'p', quantity: 1, kind: 'printed' },
      ])
    })
  })

  describe('kit split', () => {
    const items = [
      { id: 'a', name: 'A', bom: [{ part: 'm3', quantity: 10, kind: 'bought' }, { part: 'fan', quantity: 2, kind: 'bought' }] },
    ].map(makeItem)

    it('has no split without a kit', () => {
      expect(resolve(items, ['a']).kit).toBeNull()
    })

    it('splits lines into inKit and buySeparately and returns leftovers', () => {
      const kit = {
        items: [
          { part: 'm3', quantity: 6, covers: [] },
          { part: 'spare', quantity: 3, covers: [] },
        ],
        substitutions: {},
      }
      expect(resolve(items, ['a'], kit).kit).toEqual({
        lines: [
          { part: 'm3', quantity: 10, kind: 'bought', inKit: 6, buySeparately: 4 },
          { part: 'fan', quantity: 2, kind: 'bought', inKit: 0, buySeparately: 2 },
        ],
        leftover: [{ part: 'spare', quantity: 3 }],
      })
    })

    it('applies substitutions before the split', () => {
      const kit = {
        items: [{ part: 'kit-fan', quantity: 5, covers: [] }],
        substitutions: { fan: 'kit-fan' },
      }
      const split = resolve(items, ['a'], kit).kit
      expect(split?.lines[1]).toMatchObject({ part: 'fan', inKit: 2, buySeparately: 0 })
      expect(split?.leftover).toEqual([{ part: 'kit-fan', quantity: 3 }])
    })

    it('counts parts a kit item covers', () => {
      const kit = { items: [{ part: 'bundle', quantity: 10, covers: ['m3'] }], substitutions: {} }
      expect(resolve(items, ['a'], kit).kit?.lines[0]).toMatchObject({ inKit: 10, buySeparately: 0 })
    })
  })
})
