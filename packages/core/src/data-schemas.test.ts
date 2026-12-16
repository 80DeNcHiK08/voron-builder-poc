import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import {
  assetManifestSchema,
  attributionSchema,
  buildFileSchema,
  idSchema,
  kitProfileSchema,
  modManifestSchema,
  optionGroupSchema,
  partSchema,
} from './index.ts'
import { allDataSchemas as dataSchemas } from './catalog.ts'
import { jsonSchemaFiles } from './json-schema.ts'

const fixtureDir = new URL('../fixtures/', import.meta.url)
const jsonSchemaDir = new URL('../json-schema/', import.meta.url)
const fixture = (name: string): Record<string, unknown> =>
  JSON.parse(readFileSync(new URL(name, fixtureDir), 'utf8'))

/** Paths of the issues found when parsing fails. */
function paths(schema: z.ZodType, data: unknown): string[] {
  const result = schema.safeParse(data)
  if (result.success) throw new Error('expected a rejection')
  return result.error.issues.map((issue) => issue.path.join('.'))
}

describe('fixtures', () => {
  const files = readdirSync(fixtureDir).filter((f) => f.endsWith('.json'))

  it('has a fixture for every schema', () => {
    const prefixes = new Set(files.map((f) => f.split('.')[0]))
    expect([...prefixes].sort()).toEqual(Object.keys(dataSchemas).sort())
  })

  it.each(files)('%s parses with the schema named by its prefix', (file) => {
    const prefix = file.split('.')[0] as keyof typeof dataSchemas
    const result = dataSchemas[prefix].safeParse(fixture(file))
    expect(result.success).toBe(true)
  })
})

describe('ids', () => {
  it.each(['tap-probe', 'a', 'm3-screw-8'])('accepts %s', (id) => {
    expect(idSchema.safeParse(id).success).toBe(true)
  })
  it.each(['Tap Probe', 'tap_probe', 'Tap-Probe', '-tap', 'tap-', 'tap--probe', ''])(
    'rejects %j',
    (id) => {
      expect(idSchema.safeParse(id).success).toBe(false)
    },
  )
  it('rejects bad ids in every schema', () => {
    expect(paths(partSchema, { ...fixture('part.bought.json'), id: 'Tap Probe' })).toEqual(['id'])
    expect(paths(buildFileSchema, { ...fixture('buildFile.json'), choices: { tap_probe: 'x' } })).toContain(
      'choices.tap_probe',
    )
  })
})

describe('rejections report the failing path', () => {
  it('missing id', () => {
    const { id: _id, ...rest } = fixture('part.bought.json')
    expect(paths(partSchema, rest)).toEqual(['id'])
    const { id: _kit, ...kit } = fixture('kitProfile.json')
    expect(paths(kitProfileSchema, kit)).toEqual(['id'])
  })
  it('quantity 0', () => {
    const kit = fixture('kitProfile.json')
    const bad = { ...kit, items: [{ part: 'example-screw', quantity: 0, covers: [] }] }
    expect(paths(kitProfileSchema, bad)).toEqual(['items.0.quantity'])
  })
  it('unknown kind', () => {
    expect(paths(partSchema, { ...fixture('part.bought.json'), kind: 'bespoke' })).toEqual(['kind'])
  })
  it('printed part without colour', () => {
    const { colour: _colour, ...rest } = fixture('part.printed.json')
    expect(paths(partSchema, rest)).toEqual(['colour'])
  })
  it('schemaVersion 2', () => {
    expect(paths(buildFileSchema, { ...fixture('buildFile.json'), schemaVersion: 2 })).toEqual([
      'schemaVersion',
    ])
  })
  it('short commit SHA', () => {
    const part = fixture('part.printed.json')
    const source = { repo: 'example/example-repo', commit: 'abc1234', path: 'a.stl' }
    expect(paths(partSchema, { ...part, source })).toEqual(['source.commit'])
    expect(paths(modManifestSchema, { ...fixture('modManifest.json'), source })).toEqual([
      'source.commit',
    ])
  })
  it('option group default that is not a choice', () => {
    expect(paths(optionGroupSchema, { ...fixture('optionGroup.json'), default: 'missing' })).toEqual([
      'default',
    ])
  })
  it('build file size and kit', () => {
    expect(paths(buildFileSchema, { ...fixture('buildFile.json'), size: 400 })).toEqual(['size'])
    expect(buildFileSchema.safeParse({ ...fixture('buildFile.json'), kit: null }).success).toBe(true)
  })
})

describe('JSON Schema files', () => {
  it('are up to date; run `pnpm --filter @voron-builder/core schemas`', () => {
    const expected = jsonSchemaFiles()
    expect(Object.keys(expected).sort()).toEqual(
      Object.keys(dataSchemas)
        .map((name) => `${name}.schema.json`)
        .sort(),
    )
    for (const [file, content] of Object.entries(expected)) {
      expect(readFileSync(new URL(file, jsonSchemaDir), 'utf8')).toBe(content)
    }
    expect(readdirSync(jsonSchemaDir).sort()).toEqual(Object.keys(expected).sort())
  })
})

describe('assetManifestSchema', () => {
  const node = {
    id: 'frame',
    name: 'Frame',
    parent: null,
    bbox: { min: [0, 0, 0], max: [1, 1, 1] },
    file: 'nodes/frame.glb',
    triangles: 10,
    bytes: 100,
  }
  const manifest = {
    version: 1,
    source: { repo: 'VoronDesign/Voron-2', commit: 'a'.repeat(40), path: 'x.step' },
    nodes: [node],
  }
  it('accepts a valid manifest', () => {
    expect(assetManifestSchema.safeParse(manifest).success).toBe(true)
  })
  it('rejects a node without a bbox', () => {
    const { bbox: _bbox, ...bad } = node
    expect(assetManifestSchema.safeParse({ ...manifest, nodes: [bad] }).success).toBe(false)
  })
})

describe('attributionSchema', () => {
  const ok = {
    title: 'Voron 2.4',
    authors: ['Voron Design'],
    license: 'GPL-3.0-only',
    sourceUrl: 'https://github.com/VoronDesign/Voron-2',
    commit: '7b32e405f0719881cca782500c822e01e3b16bf2',
  }
  it('accepts a complete attribution', () => {
    expect(attributionSchema.safeParse(ok).success).toBe(true)
  })
  it('rejects a short commit, a bad license and missing authors', () => {
    expect(paths(attributionSchema, { ...ok, commit: 'abc' })).toEqual(['commit'])
    expect(paths(attributionSchema, { ...ok, license: 'GPL 3' })).toEqual(['license'])
    expect(paths(attributionSchema, { ...ok, authors: [] })).toEqual(['authors'])
  })
  it('accepts files pinned by SHA-256 instead of a commit, and needs one of the two', () => {
    const { commit: _commit, ...noCommit } = ok
    const files = [{ path: 'js/bom_2.4.js', sha256: 'a'.repeat(64) }]
    expect(attributionSchema.safeParse({ ...noCommit, files }).success).toBe(true)
    expect(paths(attributionSchema, noCommit)).toEqual(['commit'])
    expect(paths(attributionSchema, { ...noCommit, files: [{ path: 'x', sha256: 'abc' }] })).toEqual(['files.0.sha256'])
  })
})
