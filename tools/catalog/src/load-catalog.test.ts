import { describe, expect, it } from 'vitest'
import { CatalogError, loadCatalog } from './load-catalog.ts'

const fixture = (name: string) => new URL(`../fixtures/${name}`, import.meta.url).pathname
const problemsOf = (name: string): string[] => {
  try {
    loadCatalog(fixture(name))
  } catch (error) {
    if (error instanceof CatalogError) return error.problems
    throw error
  }
  throw new Error('expected loadCatalog to throw')
}

describe('loadCatalog', () => {
  it('loads a valid folder into a catalog', () => {
    const catalog = loadCatalog(fixture('valid'))
    expect(catalog.parts.map((p) => p.id)).toEqual(['example-screw', 'example-bracket'])
    expect(catalog.base).toHaveLength(1)
    expect(catalog.optionGroups[0]?.id).toBe('example-probe')
    expect(catalog.kits[0]?.id).toBe('example-kit')
  })

  it('names the file and line of a YAML syntax error', () => {
    const [problem] = problemsOf('syntax-error')
    expect(problem).toMatch(/^mods\/broken\.yaml: line \d+: /)
  })

  it('names the file and field of a schema error', () => {
    expect(problemsOf('schema-error')).toEqual([
      expect.stringMatching(/^kits\/example-kit\.yaml: items\[0\]\.quantity: /),
    ])
  })

  it('names the file and field of a cross-reference error', () => {
    expect(problemsOf('cross-reference')).toEqual([
      'kits/example-kit.yaml: items[0].part: unknown part id "m3-8-shcs"',
    ])
  })

  it('names the second file when an id is defined in two files', () => {
    expect(problemsOf('duplicate-id')).toEqual([
      'parts/more.yaml: [0].id: duplicate part id "example-screw"',
    ])
  })

  it('reports a missing catalog.yaml', () => {
    expect(problemsOf('does-not-exist')).toEqual(['catalog.yaml: file not found'])
  })
})

describe('committed data/voron-2.4r2', () => {
  it('is valid and attributes Voron Design', () => {
    const catalog = loadCatalog(new URL('../../../data/voron-2.4r2', import.meta.url).pathname)
    expect(catalog.attribution[0]).toMatchObject({
      license: 'GPL-3.0-only',
      commit: '7b32e405f0719881cca782500c822e01e3b16bf2',
    })
    expect(catalog.parts.length).toBeGreaterThan(0)
    expect(catalog.kits).toEqual([])
    expect(catalog.mods).toEqual([])
  })
})
