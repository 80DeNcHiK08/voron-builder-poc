import type { Item } from './schema.ts'

export type Problem =
  | { type: 'unknown'; id: string }
  | { type: 'missing-requirement'; id: string; requires: string }
  | { type: 'conflict'; id: string; with: string }

export interface Resolution {
  ok: boolean
  problems: Problem[]
}

/**
 * Checks a selection of item ids against a catalog: every id must exist,
 * every requirement must be selected, and no two selected items may conflict.
 * The result says why a selection is blocked, not only that it is.
 */
export function resolve(catalog: readonly Item[], selected: readonly string[]): Resolution {
  const byId = new Map(catalog.map((item) => [item.id, item]))
  const chosen = new Set(selected)
  const problems: Problem[] = []
  const reported = new Set<string>()

  for (const id of selected) {
    const item = byId.get(id)
    if (!item) {
      problems.push({ type: 'unknown', id })
      continue
    }
    for (const required of item.requires) {
      if (!chosen.has(required)) {
        problems.push({ type: 'missing-requirement', id, requires: required })
      }
    }
    for (const other of item.conflicts) {
      // A pair can be declared from both sides; report it once.
      const pair = [id, other].sort().join('|')
      if (chosen.has(other) && !reported.has(pair)) {
        reported.add(pair)
        problems.push({ type: 'conflict', id, with: other })
      }
    }
  }

  return { ok: problems.length === 0, problems }
}
