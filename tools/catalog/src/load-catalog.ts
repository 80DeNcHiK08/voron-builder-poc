import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseDocument } from 'yaml'
import { catalogSchema, type Catalog } from '@voron-builder/core'

export class CatalogError extends Error {
  readonly problems: string[]
  constructor(problems: string[]) {
    super(problems.join('\n'))
    this.name = 'CatalogError'
    this.problems = problems
  }
}

/** Formats an issue path like `['items', 3, 'part']` as `items[3].part`. */
export function formatPath(path: readonly PropertyKey[]): string {
  let out = ''
  for (const segment of path) {
    if (typeof segment === 'number') out += `[${segment}]`
    else out += out ? `.${String(segment)}` : String(segment)
  }
  return out
}

interface Parsed {
  file: string
  value: unknown
}

function yamlFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => name.endsWith('.yaml'))
    .sort()
}

/**
 * Reads a catalog folder (`catalog.yaml`, `base.yaml`, `parts/`, `options/`,
 * `kits/`, `mods/`), assembles a `Catalog` and validates it. Throws a
 * `CatalogError` whose problems each name the file and the path inside it.
 */
export function loadCatalog(root: string): Catalog {
  const problems: string[] = []

  const read = (file: string): Parsed | undefined => {
    const doc = parseDocument(readFileSync(join(root, file), 'utf8'))
    if (doc.errors.length > 0) {
      for (const error of doc.errors) {
        const line = error.linePos?.[0]?.line
        problems.push(`${file}: ${line ? `line ${line}: ` : ''}${error.message.split('\n')[0]}`)
      }
      return undefined
    }
    return { file, value: doc.toJS() }
  }

  const readDir = (dir: string): Parsed[] =>
    yamlFiles(join(root, dir)).flatMap((name) => read(`${dir}/${name}`) ?? [])

  const head = existsSync(join(root, 'catalog.yaml')) ? read('catalog.yaml') : undefined
  if (!existsSync(join(root, 'catalog.yaml'))) problems.push('catalog.yaml: file not found')
  const base = existsSync(join(root, 'base.yaml')) ? read('base.yaml') : undefined

  const partFiles = readDir('parts')
  const optionFiles = readDir('options')
  const kitFiles = readDir('kits')
  const modFiles = readDir('mods')

  if (problems.length > 0) throw new CatalogError(problems)

  // For each top-level list, remember which file every item came from.
  const origins: Record<string, { file: string; index?: number }[]> = {
    parts: [],
    optionGroups: [],
    kits: [],
    mods: [],
  }
  const parts: unknown[] = []
  for (const { file, value } of partFiles) {
    if (!Array.isArray(value)) {
      problems.push(`${file}: expected a list of parts`)
      continue
    }
    value.forEach((part, index) => {
      parts.push(part)
      origins.parts?.push({ file, index })
    })
  }
  const single = (files: Parsed[], key: string): unknown[] =>
    files.map(({ file, value }) => {
      origins[key]?.push({ file })
      return value
    })

  const baseValue = base?.value ?? []
  const raw = {
    ...(head?.value !== null && typeof head?.value === 'object' ? head.value : {}),
    parts,
    base: baseValue,
    optionGroups: single(optionFiles, 'optionGroups'),
    kits: single(kitFiles, 'kits'),
    mods: single(modFiles, 'mods'),
  }
  if (head && (head.value === null || typeof head.value !== 'object' || Array.isArray(head.value))) {
    problems.push('catalog.yaml: expected a mapping with printer and attribution')
  }
  if (problems.length > 0) throw new CatalogError(problems)

  const result = catalogSchema.safeParse(raw)
  if (result.success) return result.data

  for (const issue of result.error.issues) {
    const [top, first, ...rest] = issue.path
    let file = 'catalog.yaml'
    let path: readonly PropertyKey[] = issue.path
    if (top === 'base') {
      file = 'base.yaml'
      path = issue.path.slice(1)
    } else if (typeof top === 'string' && top in origins && typeof first === 'number') {
      const origin = origins[top]?.[first]
      if (origin) {
        file = origin.file
        path = origin.index === undefined ? rest : [origin.index, ...rest]
      }
    }
    const where = formatPath(path)
    problems.push(`${file}: ${where ? `${where}: ` : ''}${issue.message}`)
  }
  throw new CatalogError(problems)
}
