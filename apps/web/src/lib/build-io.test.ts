import { createShareLink, decodeBuild, parseBuildJson, resolveBuild } from '@voron-builder/core'
import { beforeEach, describe, expect, it } from 'vitest'
import { fixtureCatalog } from '@/test/fixture-catalog'
import { emptyBuild, loadBuild, sanitizeBuild, saveBuild } from './build-io'
import { withChoice, withKit, withMod } from './selection'

function configured() {
  let build = withKit(emptyBuild(), fixtureCatalog, 'kit')
  build = { ...build, size: 350 }
  build = withChoice(build, 'head', 'head')
  return withMod(build, fixtureCatalog, 'other', true)
}

describe('build round trip on the fixture catalog', () => {
  beforeEach(() => localStorage.clear())

  it('keeps kit, size, choices and mods through export and import', () => {
    const build = configured()
    expect(build).toMatchObject({ kit: { id: 'kit', revision: 'r2' }, size: 350, choices: { probe: 'tap', head: 'head' } })
    const parsed = parseBuildJson(JSON.stringify(build, null, 2))
    expect(parsed.ok && sanitizeBuild(parsed.build, fixtureCatalog)).toEqual(build)
  })

  it('keeps the build through a share link', async () => {
    const build = configured()
    const link = await createShareLink('https://example.com', build)
    if (!link.ok) throw new Error('too long')
    const decoded = await decodeBuild(link.url.split('#b=')[1] ?? '')
    expect(decoded.ok && decoded.build).toEqual(build)
  })

  it('keeps the build through autosave', () => {
    const build = configured()
    saveBuild(build)
    expect(loadBuild(fixtureCatalog)).toEqual(build)
    expect(resolveBuild(fixtureCatalog, build).kit).not.toBeNull()
  })

  it('drops what the catalog does not know', () => {
    const build = {
      ...emptyBuild(),
      kit: { id: 'gone', revision: 'r1' },
      choices: { probe: 'tap', nope: 'x', head: 'nope' },
      mods: [{ id: 'mod', version: '1.0.0' }, { id: 'gone', version: '1' }],
    }
    expect(sanitizeBuild(build, fixtureCatalog)).toEqual({
      ...emptyBuild(),
      choices: { probe: 'tap' },
      mods: [{ id: 'mod', version: '1.0.0' }],
    })
  })

  it('returns null for broken autosave data', () => {
    localStorage.setItem('voron-builder:selection', '{"nope":1}')
    expect(loadBuild(fixtureCatalog)).toBeNull()
  })
})
