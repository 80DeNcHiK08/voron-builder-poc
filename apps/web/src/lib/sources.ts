import { type Attribution, attributionSchema } from '@voron-builder/core'

/** Every third-party source the app shows data from. Add an entry when a page starts using a new one. */
export const SOURCES: readonly Attribution[] = [
  {
    title: 'Voron 2.4 r2',
    authors: ['Voron Design'],
    license: 'GPL-3.0-only',
    sourceUrl: 'https://github.com/VoronDesign/Voron-2',
    commit: '7b32e405f0719881cca782500c822e01e3b16bf2',
  },
].map((s) => attributionSchema.parse(s))

/** Attribution for a manifest `source` (`repo`, `commit`) plus the details the manifest does not carry. */
export function attributionFromSource(
  source: { repo: string; commit: string },
  details: Pick<Attribution, 'title' | 'authors' | 'license'>,
): Attribution {
  return attributionSchema.parse({
    ...details,
    sourceUrl: `https://github.com/${source.repo}`,
    commit: source.commit,
  })
}

/**
 * Attribution for a manifest `source`. Uses the title, authors and license of the known source from the same
 * repository; for an unknown repository it credits the repository owner with license `NOASSERTION`.
 */
export function attributionForManifest(source: { repo: string; commit: string }): Attribution {
  const url = `https://github.com/${source.repo}`.toLowerCase()
  const known = SOURCES.find((s) => s.sourceUrl.replace(/\/$/, '').toLowerCase() === url)
  const owner = source.repo.split('/')[0] ?? source.repo
  return attributionFromSource(
    source,
    known ?? { title: source.repo, authors: [owner], license: 'NOASSERTION' },
  )
}
