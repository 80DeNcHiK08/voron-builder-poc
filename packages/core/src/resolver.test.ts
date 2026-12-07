import { describe, expect, it } from 'vitest'
import { itemSchema, resolve } from './index.ts'

const catalog = [
  { id: 'stealthburner', name: 'Stealthburner' },
  { id: 'tap', name: 'Voron Tap', requires: ['stealthburner'] },
  { id: 'klicky', name: 'Klicky probe', conflicts: ['tap'] },
].map((item) => itemSchema.parse(item))

describe('resolve', () => {
  it('accepts a consistent selection', () => {
    expect(resolve(catalog, ['stealthburner', 'tap'])).toEqual({ ok: true, problems: [] })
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
      itemSchema.parse({ id: 'a', name: 'A', conflicts: ['b'] }),
      itemSchema.parse({ id: 'b', name: 'B', conflicts: ['a'] }),
    ]
    expect(resolve(both, ['a', 'b']).problems).toEqual([{ type: 'conflict', id: 'a', with: 'b' }])
  })

  it('rejects unknown ids', () => {
    expect(resolve(catalog, ['nope']).problems).toEqual([{ type: 'unknown', id: 'nope' }])
  })
})
