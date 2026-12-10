import { describe, expect, it } from 'vitest'
import { SOURCES, attributionForManifest } from './sources'

describe('attributionForManifest', () => {
  it('uses the known source details with the manifest commit', () => {
    const commit = 'b'.repeat(40)
    const a = attributionForManifest({ repo: 'VoronDesign/Voron-2', commit })
    expect(a.title).toBe(SOURCES[0]?.title)
    expect(a.license).toBe('GPL-3.0-only')
    expect(a.commit).toBe(commit)
  })

  it('falls back to the repository owner for an unknown repository', () => {
    const a = attributionForManifest({ repo: 'example/repo', commit: 'a'.repeat(40) })
    expect(a).toMatchObject({ title: 'example/repo', authors: ['example'], license: 'NOASSERTION' })
  })
})
