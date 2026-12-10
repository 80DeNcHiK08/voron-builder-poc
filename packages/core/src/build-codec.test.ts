import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  buildFromHash,
  createShareLink,
  decodeBuild,
  encodeBuild,
  MAX_LINK_LENGTH,
  parseBuildJson,
} from './build-codec.ts'
import { type BuildFile, buildFileSchema } from './data-schemas.ts'
import { messages } from './messages.ts'

const fixtureDir = new URL('../fixtures/', import.meta.url)
const base: BuildFile = JSON.parse(readFileSync(new URL('buildFile.json', fixtureDir), 'utf8'))
const withMods = (n: number): BuildFile => ({
  ...base,
  mods: Array.from({ length: n }, (_, i) => ({ id: `community-mod-number-${i}`, version: `1.${i}.0` })),
})

describe('build codec', () => {
  it('round-trips every build fixture', async () => {
    const files = readdirSync(fixtureDir).filter((f) => /^buildFile.*\.json$/.test(f))
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      const build = buildFileSchema.parse(JSON.parse(readFileSync(new URL(file, fixtureDir), 'utf8')))
      expect(await decodeBuild(await encodeBuild(build))).toEqual({ ok: true, build })
    }
  })

  it('produces base64url text', async () => {
    expect(await encodeBuild(base)).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it('keeps a link with a kit and 10 mods within 2,000 characters', async () => {
    const result = await createShareLink('https://builder.example.org', withMods(10))
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.url.length).toBeLessThanOrEqual(2000)
      expect(result.url).toMatch(/^https:\/\/builder\.example\.org\/#b=/)
    }
  })

  it('reports a build that is too big for a link', async () => {
    const big: BuildFile = {
      ...base,
      mods: Array.from({ length: 400 }, (_, i) => ({
        id: `m${Math.abs(Math.sin(i) * 1e9).toString(36).replace('.', '')}`,
        version: `${Math.random()}`,
      })),
    }
    expect(await createShareLink('https://x.org', big)).toEqual({ ok: false, reason: 'too-long' })
    expect(MAX_LINK_LENGTH).toBe(2000)
  })

  it('returns corrupt for garbage and never throws', async () => {
    for (const text of ['', 'not base64!', 'AAAA', '////']) {
      expect(await decodeBuild(text)).toEqual({ ok: false, error: 'corrupt' })
    }
    expect(await decodeBuild(await encodeBuild({ ...base, size: 400 } as unknown as BuildFile))).toEqual({
      ok: false,
      error: 'corrupt',
    })
  })

  it('returns newer-version for an unknown schemaVersion', async () => {
    const text = await encodeBuild({ ...base, schemaVersion: 2 } as unknown as BuildFile)
    expect(await decodeBuild(text)).toEqual({ ok: false, error: 'newer-version' })
  })

  it('returns unknown-printer for an unknown printer', async () => {
    const text = await encodeBuild({ ...base, printer: 'trident' } as unknown as BuildFile)
    expect(await decodeBuild(text)).toEqual({ ok: false, error: 'unknown-printer' })
  })

  it('parses exported build file text', () => {
    expect(parseBuildJson(JSON.stringify(base))).toEqual({ ok: true, build: base })
    expect(parseBuildJson('{nope')).toEqual({ ok: false, error: 'corrupt' })
  })

  it('reads the encoded part of a hash', () => {
    expect(buildFromHash('#b=abc')).toBe('abc')
    expect(buildFromHash('#other')).toBeNull()
  })

  it('has a message for every error', () => {
    expect(messages['ui.build.error.corrupt']).toBe('This link is broken')
    expect(messages['ui.build.error.newer-version']).toBe('This link is from a newer version')
    expect(messages['ui.build.error.unknown-printer']).toBe('Unknown printer')
  })
})
