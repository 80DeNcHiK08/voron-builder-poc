import { describe, expect, it } from 'vitest'
import { catalogSchema } from './catalog.ts'
import { makeCatalog } from './test-catalog.ts'

type Json = Record<string, any> // eslint-disable-line

/** Issues as `path: message` after mutating a fresh catalog. */
function issues(mutate: (c: Json) => void): string[] {
  const c = JSON.parse(JSON.stringify(makeCatalog())) as Json
  mutate(c)
  const result = catalogSchema.safeParse(c)
  if (result.success) throw new Error('expected a rejection')
  return result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)
}

describe('catalogSchema', () => {
  it('accepts a consistent catalog', () => {
    expect(catalogSchema.safeParse(makeCatalog()).success).toBe(true)
  })
  it('needs at least one attribution', () => {
    expect(issues((c) => (c.attribution = []))).toEqual([expect.stringContaining('attribution')])
  })
  it('reports duplicate part ids', () => {
    expect(issues((c) => c.parts.push({ ...c.parts[0] }))).toEqual(['parts.5.id: duplicate part id "screw"'])
  })
  it('reports duplicate ids across choices and mods', () => {
    expect(issues((c) => (c.mods[0].id = 'tap'))).toContain(
      'mods.0.id: duplicate id "tap" across option choices and mods',
    )
    expect(issues((c) => (c.optionGroups[1].choices[1].id = 'inductive'))).toContain(
      'optionGroups.1.choices.1.id: duplicate id "inductive" across option choices and mods',
    )
  })
  it('reports unknown part ids everywhere', () => {
    expect(issues((c) => (c.base[0].part = 'zz'))).toEqual(['base.0.part: unknown part id "zz"'])
    expect(issues((c) => (c.optionGroups[0].choices[0].bom[0].part = 'zz'))).toEqual([
      'optionGroups.0.choices.0.bom.0.part: unknown part id "zz"',
    ])
    expect(issues((c) => (c.mods[0].bom[0].part = 'zz'))).toEqual(['mods.0.bom.0.part: unknown part id "zz"'])
    expect(issues((c) => (c.kits[0].items[0].part = 'zz'))).toEqual(['kits.0.items.0.part: unknown part id "zz"'])
    expect(issues((c) => (c.kits[0].items[1].covers = ['zz']))).toEqual([
      'kits.0.items.1.covers.0: unknown part id "zz"',
    ])
    expect(issues((c) => (c.kits[0].substitutions = { screw: 'zz' }))).toEqual([
      'kits.0.substitutions.screw: unknown part id "zz"',
    ])
    expect(issues((c) => (c.mods[0].replaces = ['zz']))).toEqual(['mods.0.replaces.0: unknown part id "zz"'])
    expect(issues((c) => (c.optionGroups[0].choices[0].replaces = ['zz']))).toEqual([
      'optionGroups.0.choices.0.replaces.0: unknown part id "zz"',
    ])
  })
  it('reports unknown requires and conflicts targets', () => {
    expect(issues((c) => (c.mods[0].requires = ['zz']))).toEqual(['mods.0.requires.0: unknown requires target "zz"'])
    expect(issues((c) => (c.optionGroups[0].choices[0].conflicts = ['zz']))).toEqual([
      'optionGroups.0.choices.0.conflicts.0: unknown conflicts target "zz"',
    ])
  })
  it('accepts requires and conflicts that name a mod', () => {
    expect(catalogSchema.safeParse({ ...makeCatalog(), mods: [{ ...makeCatalog().mods[0], conflicts: ['tap'] }] }).success).toBe(true)
  })
  it('reports bad kit choices and mods', () => {
    expect(issues((c) => (c.kits[0].choices = { zz: 'tap' }))).toEqual(['kits.0.choices.zz: unknown option group "zz"'])
    expect(issues((c) => (c.kits[0].choices = { probe: 'plain' }))).toEqual([
      'kits.0.choices.probe: "plain" is not a choice of option group "probe"',
    ])
    expect(issues((c) => (c.kits[0].mods = ['zz']))).toEqual(['kits.0.mods.0: unknown mod "zz"'])
  })
  it('rejects empty sizes', () => {
    expect(issues((c) => (c.base[1].sizes = []))).toEqual([expect.stringContaining('base.1.sizes')])
  })
})
