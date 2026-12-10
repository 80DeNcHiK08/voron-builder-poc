import { describe, expect, it } from 'vitest'
import { applyKit, explainBuildNote, explainBuildProblem, resolveBuild } from './resolve-build.ts'
import { makeBuild, makeCatalog } from './test-catalog.ts'

const catalog = makeCatalog()
const qty = (lines: { part: string; quantity: number }[]) => Object.fromEntries(lines.map((l) => [l.part, l.quantity]))

describe('resolveBuild', () => {
  it('applies base entries for the size and group defaults', () => {
    const r = resolveBuild(catalog, makeBuild({ size: 250 }))
    expect(r.problems).toEqual([])
    expect(qty(r.bom)).toEqual({ screw: 4, motor: 2, bracket: 1 })
    expect(qty(resolveBuild(catalog, makeBuild({ size: 300 })).bom).motor).toBe(3)
  })

  it('uses the build choice instead of the default, and mods', () => {
    const r = resolveBuild(
      catalog,
      makeBuild({ choices: { probe: 'tap', head: 'head' }, mods: [{ id: 'mod', version: '2.0.0' }] }),
    )
    expect(r.problems).toEqual([])
    expect(qty(r.bom)).toEqual({ screw: 4, motor: 3, cover: 3 })
  })

  it('reports requirements and conflicts from choices', () => {
    const r = resolveBuild(catalog, makeBuild({ choices: { probe: 'tap' } }))
    expect(r.ok).toBe(false)
    expect(r.problems).toEqual([{ type: 'missing-requirement', id: 'tap', requires: 'head' }])
    const c = resolveBuild(catalog, makeBuild({ choices: { head: 'head' } }))
    expect(c.problems).toEqual([])
  })

  it('applies replaces from mods', () => {
    const cat = makeCatalog()
    cat.mods[0]!.replaces = ['motor']
    cat.mods[0]!.bom = [{ part: 'motor-b', quantity: 1 }]
    const r = resolveBuild(cat, makeBuild({ mods: [{ id: 'mod', version: '2.0.0' }] }))
    expect(qty(r.bom)).toEqual({ screw: 4, 'motor-b': 1, bracket: 1 })
    expect(r.notes).toEqual([{ type: 'replaced', part: 'motor', by: 'mod' }])
  })

  it('splits by the kit for the build size', () => {
    const kit = { id: 'kit', revision: 'r2' }
    const at300 = resolveBuild(catalog, makeBuild({ kit, size: 300 }))
    const line = (r: typeof at300, part: string) => r.kit?.lines.find((l) => l.part === part)
    expect(line(at300, 'screw')).toMatchObject({ inKit: 4, buySeparately: 0 })
    expect(line(at300, 'motor')).toMatchObject({ inKit: 0, buySeparately: 3 })
    expect(line(at300, 'bracket')).toMatchObject({ inKit: 1, buySeparately: 0 })
    expect(at300.kit?.leftover).toEqual([
      { part: 'screw', quantity: 6 },
      { part: 'bracket', quantity: 4 },
    ])
    const at350 = resolveBuild(catalog, makeBuild({ kit, size: 350 }))
    expect(line(at350, 'motor')).toMatchObject({ inKit: 2, buySeparately: 1 })
  })

  it('has no kit split without a kit', () => {
    expect(resolveBuild(catalog, makeBuild()).kit).toBeNull()
  })

  it('reports an unknown kit', () => {
    const r = resolveBuild(catalog, makeBuild({ kit: { id: 'zz', revision: 'r1' } }))
    expect(r.problems).toEqual([{ type: 'unknown-kit', id: 'zz' }])
    expect(explainBuildProblem(r.problems[0]!, catalog)).toBe('The kit zz is not in the catalog')
  })

  it('reports a size the kit does not offer', () => {
    const r = resolveBuild(catalog, makeBuild({ size: 250, kit: { id: 'kit', revision: 'r2' } }))
    expect(r.problems).toEqual([{ type: 'kit-size', kit: 'kit', size: 250 }])
    expect(r.kit).toBeNull()
    expect(explainBuildProblem(r.problems[0]!, catalog)).toBe('The kit kit is not offered in size 250')
  })

  it('reports unknown groups, choices and mods', () => {
    const r = resolveBuild(
      catalog,
      makeBuild({ choices: { zz: 'a', probe: 'plain' }, mods: [{ id: 'nope', version: '1' }] }),
    )
    expect(r.problems).toEqual([
      { type: 'unknown-group', group: 'zz' },
      { type: 'unknown-choice', group: 'probe', choice: 'plain' },
      { type: 'unknown-mod', id: 'nope' },
    ])
    expect(r.problems.map((p) => explainBuildProblem(p, catalog))).toEqual([
      'The option group zz is not in the catalog',
      'plain is not a choice of the option group probe',
      'The mod nope is not in the catalog',
    ])
  })

  it('notes a kit revision or mod version that differs, and keeps going', () => {
    const r = resolveBuild(
      catalog,
      makeBuild({ kit: { id: 'kit', revision: 'r1' }, mods: [{ id: 'mod', version: '1.0.0' }] }),
    )
    expect(r.ok).toBe(true)
    expect(r.notes.map(explainBuildNote)).toEqual([
      'The build was made with version 1.0.0 of the mod mod; the catalog has version 2.0.0',
      'The build was made with revision r1 of the kit kit; the catalog has revision r2',
    ])
    expect(r.bom.some((l) => l.part === 'cover')).toBe(true)
  })

  it('enriches and sorts lines by kind, category, then name', () => {
    const r = resolveBuild(
      catalog,
      makeBuild({ kit: { id: 'kit', revision: 'r2' }, choices: { probe: 'tap', head: 'head' }, mods: [{ id: 'mod', version: '2.0.0' }] }),
    )
    expect(r.bom.map((l) => l.part)).toEqual(['screw', 'motor', 'cover'])
    expect(r.bom[1]).toMatchObject({ name: 'Motor', kind: 'bought', category: 'motion' })
    expect(r.bom[2]).toMatchObject({ kind: 'printed', colour: 'accent' })
    expect(r.bom[0]).not.toHaveProperty('colour')
    expect(r.kit?.lines.map((l) => l.part)).toEqual(['screw', 'motor', 'cover'])
    expect(r.kit?.lines[2]).toMatchObject({ name: 'Cover', colour: 'accent' })
  })
})

describe('applyKit', () => {
  const kit = catalog.kits[0]!
  it('sets the kit, keeps the size, overwrites choices, adds mods', () => {
    const build = makeBuild({ size: 350, choices: { probe: 'inductive', head: 'head' } })
    const next = applyKit(build, kit, catalog)
    expect(next).toEqual({
      ...build,
      kit: { id: 'kit', revision: 'r2' },
      size: 350,
      choices: { probe: 'tap', head: 'head' },
      mods: [{ id: 'mod', version: '2.0.0' }],
    })
    expect(build.kit).toBeNull()
    expect(build.mods).toEqual([])
  })
  it('uses the first kit size when the size is not offered', () => {
    expect(applyKit(makeBuild({ size: 250 }), kit, catalog).size).toBe(300)
  })
  it('does not duplicate mods', () => {
    const next = applyKit(makeBuild({ mods: [{ id: 'mod', version: '1.0.0' }] }), kit, catalog)
    expect(next.mods).toEqual([{ id: 'mod', version: '1.0.0' }])
  })
})
