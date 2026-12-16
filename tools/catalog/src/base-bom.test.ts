import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { type BuildFile, resolveBuild } from '@voron-builder/core'
import { loadCatalog } from './load-catalog.ts'

const root = new URL('../../../', import.meta.url).pathname
const catalog = loadCatalog(`${root}data/voron-2.4r2`)

type Quantities = Record<string, number>
const reference = JSON.parse(readFileSync(new URL('../fixtures/reference-bom.json', import.meta.url), 'utf8')) as {
  default: Record<string, Quantities>
  deltas: Record<string, Record<string, Record<string, Quantities>>>
}

const sizes = [250, 300, 350] as const
const feeds = ['direct', 'bowden'] as const
const joints = ['blind', 'misumi', 'openbuilds'] as const
const chains = ['generic', 'igus'] as const

function build(size: (typeof sizes)[number], choices: Record<string, string>): BuildFile {
  return { schemaVersion: 1, printer: 'voron-2.4r2', size, kit: null, choices, mods: [] }
}

/** The reference list for one combination: the default lists plus the research's per-choice changes. */
function expected(size: number, feed: string, joint: string, chain: string): Quantities {
  const out = { ...reference.default[size] }
  const picks: [string, string][] = [['feed', feed], ['joints', joint], ['chains', chain]]
  for (const [group, choice] of picks) {
    for (const [part, quantity] of Object.entries(reference.deltas[group]?.[choice]?.[size] ?? {})) {
      if (quantity === 0) delete out[part]
      else out[part] = quantity
    }
  }
  return out
}

function bought(size: (typeof sizes)[number], feed: string, joint: string, chain: string): Quantities {
  const result = resolveBuild(catalog, build(size, { feed: `feed-${feed}`, joints: `joints-${joint}`, chains: `chains-${chain}` }))
  expect(result.problems).toEqual([])
  return Object.fromEntries(result.bom.filter((l) => l.kind === 'bought').map((l) => [l.part, l.quantity]))
}

describe('base 2.4 r2 bought parts against the research reference', () => {
  for (const size of sizes) {
    it(`default build at ${size} has the same parts and quantities`, () => {
      expect(bought(size, 'direct', 'blind', 'generic')).toEqual(reference.default[size])
    })
    for (const feed of feeds)
      for (const joint of joints)
        for (const chain of chains) {
          it(`${size}: ${feed} feed, ${joint} joints, ${chain} chains`, () => {
            expect(bought(size, feed, joint, chain)).toEqual(expected(size, feed, joint, chain))
          })
        }
  }

  it('uses the default choices when none is given', () => {
    const result = resolveBuild(catalog, build(300, {}))
    const parts = Object.fromEntries(result.bom.filter((l) => l.kind === 'bought').map((l) => [l.part, l.quantity]))
    expect(parts).toEqual(reference.default['300'])
  })

  it('has the configurator quirks recorded as accepted differences', () => {
    // Bowden: the NaN insert line is dropped (the 110 inserts stay) and the coupler is one line of 2.
    const bowden = bought(300, 'bowden', 'blind', 'generic')
    expect(bowden['m3-threaded-insert']).toBe(110)
    expect(bowden['bowden-coupler-4mm']).toBe(2)
    // The duplicate M3x6 FHCS key resolves to 8; both inlets and both fuse ratings are always listed.
    const base = bought(300, 'direct', 'blind', 'generic')
    expect(base['m3-6-fhcs']).toBe(8)
    expect(base['power-inlet-na-uk']).toBe(1)
    expect(base['power-inlet-eu']).toBe(1)
    expect(base['fuse-5x20-4a']).toBe(2)
    expect(base['fuse-5x20-8a']).toBe(1)
  })
})

describe('printed parts', () => {
  const printed = catalog.parts.flatMap((p) => (p.kind === 'printed' ? [p] : []))
  const pinned = /VORON2_COMMIT: ([0-9a-f]{40})/.exec(
    readFileSync(`${root}.github/workflows/assets.yml`, 'utf8'),
  )?.[1]

  it('exist and carry the pinned Voron-2 source', () => {
    expect(printed.length).toBeGreaterThan(50)
    expect(pinned).toBeDefined()
    for (const part of printed) {
      expect(part.source, part.id).toMatchObject({ repo: 'VoronDesign/Voron-2', commit: pinned })
      expect(part.source?.path, part.id).toMatch(/^STLs\/.+\.stl$/i)
    }
  })

  it('take their colour from the "[a]_" prefix of the STL name', () => {
    for (const part of printed) {
      const file = part.source?.path.split('/').pop() ?? ''
      expect(part.colour, part.id).toBe(file.startsWith('[a]_') ? 'accent' : 'main')
    }
    expect(printed.some((p) => p.colour === 'accent')).toBe(true)
    expect(printed.some((p) => p.colour === 'main')).toBe(true)
  })

  it('are in every default build, with the skirts of the chosen size only', () => {
    for (const size of sizes) {
      const result = resolveBuild(catalog, build(size, {}))
      const lines = result.bom.filter((l) => l.kind === 'printed')
      expect(lines.length).toBeGreaterThan(50)
      const skirts = lines.filter((l) => /-skirt-/.test(l.part) && /-\d{3}$/.test(l.part))
      expect(skirts.length).toBe(5)
      expect(skirts.every((l) => l.part.endsWith(`-${size}`))).toBe(true)
    }
    const side = resolveBuild(catalog, build(250, {})).bom.find((l) => l.part === 'side-skirt-a-250')
    expect(side?.quantity).toBe(2)
  })
})

describe('attribution', () => {
  it('names the Voron-2 repository at the pinned commit and the configurator scripts by hash', () => {
    const repo = catalog.attribution.find((a) => a.sourceUrl === 'https://github.com/VoronDesign/Voron-2')
    expect(repo).toMatchObject({ license: 'GPL-3.0-only', commit: '7b32e405f0719881cca782500c822e01e3b16bf2' })
    const site = catalog.attribution.find((a) => a.sourceUrl === 'https://vorondesign.com/voron2.4')
    expect(site?.license).toBe('GPL-3.0-only')
    expect(site?.files?.map((f) => f.path)).toEqual(['js/bom_2.4.js', 'js/configurator_2.4.js', 'js/common.js'])
  })
})
