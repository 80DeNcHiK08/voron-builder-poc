import { type BuildFile, type Catalog, buildFileSchema } from '@voron-builder/core'

const STORAGE_KEY = 'voron-builder:selection'

export function emptyBuild(): BuildFile {
  return { schemaVersion: 1, printer: 'voron-2.4r2', size: 300, kit: null, choices: {}, mods: [] }
}

/**
 * Drops what the catalog does not know (kit, option groups, choices, mods) so
 * the pickers always show a state the user can change. Saved mod versions and
 * the kit revision are kept, so the resolver can report differences as notes.
 */
export function sanitizeBuild(build: BuildFile, catalog: Catalog): BuildFile {
  const choices: Record<string, string> = {}
  for (const [group, choice] of Object.entries(build.choices)) {
    if (catalog.optionGroups.find((g) => g.id === group)?.choices.some((c) => c.id === choice)) {
      choices[group] = choice
    }
  }
  return {
    ...build,
    kit: build.kit && catalog.kits.some((kit) => kit.id === build.kit?.id) ? build.kit : null,
    choices,
    mods: build.mods.filter((mod) => catalog.mods.some((m) => m.id === mod.id)),
  }
}

export function saveBuild(build: BuildFile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(build))
  } catch {
    // Storage may be full or blocked. Autosave is best effort.
  }
}

export function loadBuild(catalog: Catalog): BuildFile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const parsed = buildFileSchema.safeParse(JSON.parse(raw))
    return parsed.success ? sanitizeBuild(parsed.data, catalog) : null
  } catch {
    return null
  }
}

/** Starts a browser download of text content. */
export function downloadText(filename: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
