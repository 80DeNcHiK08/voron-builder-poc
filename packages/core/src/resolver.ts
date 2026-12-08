import type { KitProfile } from './data-schemas.ts'
import { t } from './messages.ts'
import type { BomLine, Item } from './schema.ts'

export type Problem =
  | { type: 'unknown'; id: string }
  | { type: 'missing-requirement'; id: string; requires: string }
  | { type: 'conflict'; id: string; with: string }
  | { type: 'replace-clash'; part: string; items: [string, string] }

/** Information that is not a problem: the selection is still valid. */
export type Note = { type: 'replaced'; part: string; by: string }

export interface MergedLine {
  part: string
  quantity: number
  kind: BomLine['kind']
}

export interface SplitLine extends MergedLine {
  inKit: number
  buySeparately: number
}

export interface KitSplit {
  lines: SplitLine[]
  /** Kit items the build no longer uses. */
  leftover: { part: string; quantity: number }[]
}

export interface Resolution {
  ok: boolean
  problems: Problem[]
  notes: Note[]
  bom: MergedLine[]
  /** Present only when a kit profile is given. */
  kit: KitSplit | null
}

/**
 * Checks a selection of item ids against a catalog: every id must exist,
 * every requirement must be selected, no two selected items may conflict and
 * no part may be replaced twice. It also merges the BoM and, given a kit
 * profile, splits it into what the kit covers and what is left to buy.
 */
export function resolve(
  catalog: readonly Item[],
  selected: readonly string[],
  kit?: Pick<KitProfile, 'items' | 'substitutions'>,
): Resolution {
  const byId = new Map(catalog.map((item) => [item.id, item]))
  const chosen = new Set(selected)
  const problems: Problem[] = []
  const notes: Note[] = []
  const reported = new Set<string>()
  const replacedBy = new Map<string, string>()
  const items: Item[] = []

  for (const id of selected) {
    const item = byId.get(id)
    if (!item) {
      problems.push({ type: 'unknown', id })
      continue
    }
    items.push(item)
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
    for (const part of item.replaces) {
      const first = replacedBy.get(part)
      if (first === undefined) {
        replacedBy.set(part, id)
        notes.push({ type: 'replaced', part, by: id })
      } else if (first !== id) {
        problems.push({ type: 'replace-clash', part, items: [first, id] })
      }
    }
  }

  const merged = new Map<string, MergedLine>()
  for (const item of items) {
    for (const line of item.bom) {
      // A replaced part loses its lines, except those the replacing item brings itself.
      const by = replacedBy.get(line.part)
      if (by !== undefined && by !== item.id) continue
      const existing = merged.get(line.part)
      if (existing) existing.quantity += line.quantity
      else merged.set(line.part, { ...line })
    }
  }
  const bom = [...merged.values()]

  return {
    ok: problems.length === 0,
    problems,
    notes,
    bom,
    kit: kit ? splitByKit(bom, kit) : null,
  }
}

function splitByKit(
  bom: readonly MergedLine[],
  kit: Pick<KitProfile, 'items' | 'substitutions'>,
): KitSplit {
  const remaining = kit.items.map((item) => ({ ...item }))

  const lines = bom.map((line) => {
    // A substituted official part counts as covered by the kit part.
    const wanted = kit.substitutions[line.part] ?? line.part
    let todo = line.quantity
    for (const item of remaining) {
      if (todo === 0) break
      if (item.part !== wanted && !item.covers.includes(wanted)) continue
      const take = Math.min(todo, item.quantity)
      item.quantity -= take
      todo -= take
    }
    return { ...line, inKit: line.quantity - todo, buySeparately: todo }
  })

  const left = new Map<string, number>()
  for (const item of remaining) {
    if (item.quantity > 0) left.set(item.part, (left.get(item.part) ?? 0) + item.quantity)
  }
  return {
    lines,
    leftover: [...left].map(([part, quantity]) => ({ part, quantity })),
  }
}

/** Turns a problem into an English sentence that uses item names. */
export function explain(problem: Problem, catalog: readonly Item[]): string {
  const name = (id: string) => catalog.find((item) => item.id === id)?.name ?? id
  switch (problem.type) {
    case 'unknown':
      return t('problem.unknown', { id: problem.id })
    case 'missing-requirement':
      return t('problem.missing-requirement', { id: name(problem.id), requires: name(problem.requires) })
    case 'conflict':
      return t('problem.conflict', { id: name(problem.id), with: name(problem.with) })
    case 'replace-clash':
      return t('problem.replace-clash', {
        first: name(problem.items[0]),
        second: name(problem.items[1]),
        part: name(problem.part),
      })
  }
}
