import type { Catalog } from './catalog.ts'
import type { BuildFile, Part } from './data-schemas.ts'
import { t } from './messages.ts'
import { type Note, type Problem, resolve } from './resolver.ts'
import type { Item } from './schema.ts'

export type BuildProblem =
  | Problem
  | { type: 'unknown-kit'; id: string }
  | { type: 'kit-size'; kit: string; size: number }
  | { type: 'unknown-group'; group: string }
  | { type: 'unknown-choice'; group: string; choice: string }
  | { type: 'unknown-mod'; id: string }

export type BuildNote =
  | Note
  | { type: 'kit-revision'; kit: string; saved: string; current: string }
  | { type: 'mod-version'; mod: string; saved: string; current: string }

/** What the catalog knows about a part, carried on every BoM line. */
export interface PartInfo {
  name: string
  kind: Part['kind']
  category: string
  colour?: 'main' | 'accent' | 'translucent' | 'opaque'
}

export type BuildLine = { part: string; quantity: number } & PartInfo
export type BuildSplitLine = BuildLine & { inKit: number; buySeparately: number }

export interface BuildResolution {
  ok: boolean
  problems: BuildProblem[]
  notes: BuildNote[]
  bom: BuildLine[]
  /** Present only when the build names a kit that exists and offers the build's size. */
  kit: { lines: BuildSplitLine[]; leftover: { part: string; quantity: number }[] } | null
}

const appliesTo = (entry: { sizes?: readonly number[] | undefined }, size: number) =>
  entry.sizes === undefined || entry.sizes.includes(size)

function compareLines(a: PartInfo, b: PartInfo): number {
  const order = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0)
  return order(a.kind, b.kind) || order(a.category, b.category) || order(a.name, b.name)
}

/** Resolves a build file against a catalog: relations, merged BoM and kit split. */
export function resolveBuild(catalog: Catalog, build: BuildFile): BuildResolution {
  const parts = new Map(catalog.parts.map((part) => [part.id, part]))
  const info = (id: string): PartInfo => {
    const part = parts.get(id)
    if (!part) return { name: id, kind: 'bought', category: '' }
    return part.kind === 'printed'
      ? { name: part.name, kind: part.kind, category: part.category, colour: part.colour }
      : { name: part.name, kind: part.kind, category: part.category }
  }
  const problems: BuildProblem[] = []
  const notes: BuildNote[] = []

  const toItem = (item: {
    id: string
    name?: string
    requires: string[]
    conflicts: string[]
    replaces: string[]
    bom: { part: string; quantity: number; sizes?: readonly number[] | undefined }[]
  }): Item => ({
    id: item.id,
    name: item.name ?? item.id,
    requires: item.requires,
    conflicts: item.conflicts,
    replaces: item.replaces,
    bom: item.bom
      .filter((entry) => appliesTo(entry, build.size))
      .map((entry) => ({ part: entry.part, quantity: entry.quantity, kind: info(entry.part).kind })),
  })

  const items: Item[] = []
  const base = catalog.base.filter((entry) => appliesTo(entry, build.size))
  if (base.length > 0) {
    items.push(toItem({ id: 'base', requires: [], conflicts: [], replaces: [], bom: base }))
  }

  for (const group of build.choices ? Object.keys(build.choices) : []) {
    const found = catalog.optionGroups.find((g) => g.id === group)
    if (!found) {
      problems.push({ type: 'unknown-group', group })
    } else if (!found.choices.some((c) => c.id === build.choices[group])) {
      problems.push({ type: 'unknown-choice', group, choice: build.choices[group] ?? '' })
    }
  }
  for (const group of catalog.optionGroups) {
    const picked = build.choices[group.id] ?? group.default
    const choice = group.choices.find((c) => c.id === picked)
    if (choice) items.push(toItem(choice))
  }

  for (const ref of build.mods) {
    const mod = catalog.mods.find((m) => m.id === ref.id)
    if (!mod) {
      problems.push({ type: 'unknown-mod', id: ref.id })
      continue
    }
    if (mod.version !== ref.version) {
      notes.push({ type: 'mod-version', mod: mod.id, saved: ref.version, current: mod.version })
    }
    items.push(toItem({ ...mod, name: mod.title }))
  }

  const kit = build.kit ? catalog.kits.find((k) => k.id === build.kit?.id) : undefined
  if (build.kit && !kit) {
    problems.push({ type: 'unknown-kit', id: build.kit.id })
  } else if (build.kit && kit) {
    if (kit.revision !== build.kit.revision) {
      notes.push({ type: 'kit-revision', kit: kit.id, saved: build.kit.revision, current: kit.revision })
    }
    if (!kit.sizes.includes(build.size)) problems.push({ type: 'kit-size', kit: kit.id, size: build.size })
  }
  const activeKit =
    kit && kit.sizes.includes(build.size)
      ? {
          items: kit.items.filter((item) => appliesTo(item, build.size)),
          substitutions: kit.substitutions,
        }
      : undefined

  const resolved = resolve(items, items.map((item) => item.id), activeKit)
  problems.push(...resolved.problems)
  notes.push(...resolved.notes)

  const enrich = <L extends { part: string }>(line: L) => ({ ...line, ...info(line.part) })
  const bom = resolved.bom
    .map((line) => enrich({ part: line.part, quantity: line.quantity }))
    .sort(compareLines)

  return {
    ok: problems.length === 0,
    problems,
    notes,
    bom,
    kit: resolved.kit
      ? {
          lines: resolved.kit.lines
            .map((line) =>
              enrich({
                part: line.part,
                quantity: line.quantity,
                inKit: line.inKit,
                buySeparately: line.buySeparately,
              }),
            )
            .sort(compareLines),
          leftover: resolved.kit.leftover,
        }
      : null,
  }
}

/** Returns a new build that follows the kit: its id and revision, size, choices and mods. */
export function applyKit(build: BuildFile, kit: Catalog['kits'][number], catalog: Catalog): BuildFile {
  const mods = [...build.mods]
  for (const id of kit.mods) {
    const mod = catalog.mods.find((m) => m.id === id)
    if (mod && !mods.some((m) => m.id === id)) mods.push({ id, version: mod.version })
  }
  return {
    ...build,
    kit: { id: kit.id, revision: kit.revision },
    size: kit.sizes.includes(build.size) ? build.size : (kit.sizes[0] ?? build.size),
    choices: { ...build.choices, ...kit.choices },
    mods,
  }
}

/** Turns a build problem into an English sentence. */
export function explainBuildProblem(problem: BuildProblem, catalog: Catalog): string {
  switch (problem.type) {
    case 'unknown-kit':
      return t('problem.unknown-kit', { id: problem.id })
    case 'kit-size':
      return t('problem.kit-size', { kit: problem.kit, size: String(problem.size) })
    case 'unknown-group':
      return t('problem.unknown-group', { group: problem.group })
    case 'unknown-choice':
      return t('problem.unknown-choice', { group: problem.group, choice: problem.choice })
    case 'unknown-mod':
      return t('problem.unknown-mod', { id: problem.id })
    case 'unknown':
      return t('problem.unknown', { id: problem.id })
    default: {
      const name = (id: string) =>
        catalog.optionGroups.flatMap((g) => g.choices).find((c) => c.id === id)?.name ??
        catalog.mods.find((m) => m.id === id)?.title ??
        catalog.parts.find((p) => p.id === id)?.name ??
        id
      if (problem.type === 'missing-requirement') {
        return t('problem.missing-requirement', { id: name(problem.id), requires: name(problem.requires) })
      }
      if (problem.type === 'conflict') {
        return t('problem.conflict', { id: name(problem.id), with: name(problem.with) })
      }
      return t('problem.replace-clash', {
        first: name(problem.items[0]),
        second: name(problem.items[1]),
        part: name(problem.part),
      })
    }
  }
}

/** Turns a build note into an English sentence. */
export function explainBuildNote(note: BuildNote): string {
  switch (note.type) {
    case 'kit-revision':
      return t('note.kit-revision', { kit: note.kit, saved: note.saved, current: note.current })
    case 'mod-version':
      return t('note.mod-version', { mod: note.mod, saved: note.saved, current: note.current })
    case 'replaced':
      return `${note.part} is replaced by ${note.by}`
  }
}
