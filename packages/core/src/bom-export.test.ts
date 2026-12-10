import { describe, expect, it } from 'vitest'
import type { Catalog } from './index.ts'
import { bomCsv, bomMarkdown, bomRows, BOM_COLUMNS, resolveBuild } from './index.ts'
import { makeBuild, makeCatalog } from './test-catalog.ts'

const catalog = makeCatalog()
const withKit = resolveBuild(
  catalog,
  makeBuild({ size: 350, kit: { id: 'kit', revision: 'r2' }, choices: { probe: 'tap', head: 'head' } }),
)
const noKit = resolveBuild(catalog, makeBuild())

function withScrew(name: string): Catalog {
  const screw = { id: 'screw', name, kind: 'bought', category: 'fasteners' } as const
  return { ...catalog, parts: [screw, ...catalog.parts.slice(1)] }
}

describe('bomRows', () => {
  it('without a kit buys bought parts and prints printed parts', () => {
    const rows = bomRows(noKit, catalog)
    expect(rows.filter((r) => r.section === 'in-kit')).toEqual([])
    expect(rows.filter((r) => r.section === 'buy').map((r) => [r.part, r.quantity])).toEqual([
      ['screw', 4],
      ['motor', 3],
    ])
    expect(rows.filter((r) => r.section === 'print').map((r) => [r.part, r.quantity, r.colour])).toEqual([
      ['bracket', 1, 'main'],
    ])
  })

  it('splits by kit and lists leftovers under their own section', () => {
    const rows = bomRows(withKit, catalog)
    const pick = (section: string) =>
      rows.filter((r) => r.section === section).map((r) => `${r.part}:${r.quantity}`)
    expect(pick('in-kit')).toContain('screw:4')
    expect(pick('in-kit')).toContain('motor:2')
    expect(pick('buy')).toEqual(['motor:1'])
    expect(pick('print')).toEqual(['cover:1'])
    expect(pick('leftover')).toContain('screw:6')
    expect(rows.find((r) => r.section === 'leftover' && r.part === 'screw')).toMatchObject({
      name: 'Screw',
      category: 'fasteners',
      kind: 'bought',
    })
  })
})

describe('bomCsv', () => {
  it('writes the header and one line per row', () => {
    const lines = bomCsv(noKit, catalog).trimEnd().split('\n')
    expect(lines[0]).toBe('section,part id,name,category,kind,colour,quantity')
    expect(lines).toContain('buy,screw,Screw,fasteners,bought,,4')
    expect(lines).toContain('print,bracket,Bracket,frame,printed,main,1')
    expect(BOM_COLUMNS).toHaveLength(7)
  })

  it('quotes fields with commas, quotes and line breaks', () => {
    const odd = withScrew('Screw, "M3"\nlong')
    const csv = bomCsv(resolveBuild(odd, makeBuild()), odd)
    expect(csv).toContain('buy,screw,"Screw, ""M3""\nlong",fasteners,bought,,4')
  })
})

describe('bomMarkdown', () => {
  it('writes a table with a header row and escapes pipes', () => {
    const odd = withScrew('A|B')
    const md = bomMarkdown(resolveBuild(odd, makeBuild()), odd).trimEnd().split('\n')
    expect(md[0]).toBe('| Section | Part id | Name | Category | Kind | Colour | Quantity |')
    expect(md[1]).toBe('| --- | --- | --- | --- | --- | --- | ---: |')
    expect(md).toContain('| buy | screw | A\\|B | fasteners | bought |  | 4 |')
  })
})
