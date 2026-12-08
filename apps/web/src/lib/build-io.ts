import { type BuildFile, buildFileSchema } from '@voron-builder/core'

const STORAGE_KEY = 'voron-builder:selection'
/** The demo catalog has no versions, so every mod is stored with this one. */
const DEMO_VERSION = 'demo'

export function selectionToBuild(selected: string[]): BuildFile {
  return {
    schemaVersion: 1,
    printer: 'voron-2.4r2',
    size: 300,
    kit: null,
    choices: {},
    mods: selected.map((id) => ({ id, version: DEMO_VERSION })),
  }
}

/** Keeps only ids the catalog knows. */
export function buildToSelection(build: BuildFile, knownIds: string[]): string[] {
  return build.mods.map((mod) => mod.id).filter((id) => knownIds.includes(id))
}

export function saveSelection(selected: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectionToBuild(selected)))
  } catch {
    // Storage may be full or blocked. Autosave is best effort.
  }
}

export function loadSelection(knownIds: string[]): string[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const parsed = buildFileSchema.safeParse(JSON.parse(raw))
    return parsed.success ? buildToSelection(parsed.data, knownIds) : null
  } catch {
    return null
  }
}
