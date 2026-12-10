import type { Catalog } from './catalog.ts'
import type { BuildResolution } from './resolve-build.ts'

export type BomSection = 'in-kit' | 'buy' | 'print' | 'leftover'

export interface BomRow {
  section: BomSection
  part: string
  name: string
  category: string
  kind: 'bought' | 'printed'
  colour: string
  quantity: number
}

export const BOM_COLUMNS = ['section', 'part id', 'name', 'category', 'kind', 'colour', 'quantity'] as const

/**
 * Turns a resolved build into rows for the three BoM sections plus the kit
 * parts left over. Without a kit everything is bought or printed. With a kit,
 * what it covers goes to `in-kit` and the rest to `buy` or `print`.
 */
export function bomRows(resolution: BuildResolution, catalog: Catalog): BomRow[] {
  const rows: BomRow[] = []
  const row = (
    section: BomSection,
    line: { part: string; name: string; category: string; kind: 'bought' | 'printed'; colour?: string | undefined },
    quantity: number,
  ) => rows.push({ section, part: line.part, name: line.name, category: line.category, kind: line.kind, colour: line.colour ?? '', quantity })

  const lines = resolution.kit
    ? resolution.kit.lines
    : resolution.bom.map((line) => ({ ...line, inKit: 0, buySeparately: line.quantity }))
  for (const line of lines) if (line.inKit > 0) row('in-kit', line, line.inKit)
  for (const line of lines) {
    if (line.kind === 'bought' && line.buySeparately > 0) row('buy', line, line.buySeparately)
  }
  for (const line of lines) {
    if (line.kind === 'printed' && line.buySeparately > 0) row('print', line, line.buySeparately)
  }
  for (const left of resolution.kit?.leftover ?? []) {
    const part = catalog.parts.find((p) => p.id === left.part)
    row(
      'leftover',
      {
        part: left.part,
        name: part?.name ?? left.part,
        category: part?.category ?? '',
        kind: part?.kind ?? 'bought',
        colour: part?.kind === 'printed' ? part.colour : undefined,
      },
      left.quantity,
    )
  }
  return rows
}

const cells = (row: BomRow): string[] => [
  row.section,
  row.part,
  row.name,
  row.category,
  row.kind,
  row.colour,
  String(row.quantity),
]

const csvField = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

/** The BoM as CSV with a header line, one line per row and a trailing newline. */
export function bomCsv(resolution: BuildResolution, catalog: Catalog): string {
  const lines = [BOM_COLUMNS.join(','), ...bomRows(resolution, catalog).map((r) => cells(r).map(csvField).join(','))]
  return `${lines.join('\n')}\n`
}

const mdField = (value: string) => value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')

/** The BoM as a Markdown table with a trailing newline. */
export function bomMarkdown(resolution: BuildResolution, catalog: Catalog): string {
  const header = ['Section', 'Part id', 'Name', 'Category', 'Kind', 'Colour', 'Quantity']
  const lines = [
    `| ${header.join(' | ')} |`,
    '| --- | --- | --- | --- | --- | --- | ---: |',
    ...bomRows(resolution, catalog).map((r) => `| ${cells(r).map(mdField).join(' | ')} |`),
  ]
  return `${lines.join('\n')}\n`
}
