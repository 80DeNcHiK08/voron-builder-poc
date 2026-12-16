import { type BomRow, type BomSection, type Catalog, bomRows, type BuildResolution, t, type MessageKey } from '@voron-builder/core'
import { Attribution } from './attribution'

const SECTIONS: { section: BomSection; title: MessageKey }[] = [
  { section: 'in-kit', title: 'ui.bom.in-kit' },
  { section: 'buy', title: 'ui.bom.buy' },
  { section: 'print', title: 'ui.bom.print' },
  { section: 'leftover', title: 'ui.bom.leftover' },
]

function Line({ row }: { row: BomRow }) {
  // Bought lines show the category, printed lines the colour.
  const detail = row.kind === 'printed' ? row.colour : row.category
  return (
    <li className="flex flex-wrap justify-between gap-x-3">
      <span className="min-w-0 break-words">
        {row.name}
        {detail && <span className="text-slate-500"> ({detail})</span>}
      </span>
      <span className="tabular-nums">× {row.quantity}</span>
    </li>
  )
}

export function Bom({ resolution, catalog }: { resolution: BuildResolution; catalog: Catalog }) {
  const rows = bomRows(resolution, catalog)
  return (
    <section aria-labelledby="bom-title" className="space-y-4">
      <h2 id="bom-title" className="text-xl font-semibold">
        {t('ui.bom.title')}
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {SECTIONS.filter((s) => s.section !== 'leftover').map(({ section, title }) => (
          <BomSectionView key={section} section={section} title={t(title)} rows={rows} />
        ))}
      </div>
      {rows.some((r) => r.section === 'leftover') && (
        <BomSectionView section="leftover" title={t('ui.bom.leftover')} rows={rows} />
      )}
      <ul className="space-y-1" data-testid="bom-attribution">
        {catalog.attribution.map((a) => (
          <li key={`${a.sourceUrl}@${a.commit ?? a.title}`}>
            <Attribution attribution={a} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function BomSectionView({ section, title, rows }: { section: BomSection; title: string; rows: BomRow[] }) {
  const own = rows.filter((r) => r.section === section)
  return (
    <section aria-label={title} className="rounded border border-slate-200 bg-white p-3">
      <h3 className="mb-2 font-semibold">{title}</h3>
      {own.length === 0 ? (
        <p className="text-sm text-slate-500">{t('ui.bom.empty')}</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {own.map((row) => (
            <Line key={row.part} row={row} />
          ))}
        </ul>
      )}
    </section>
  )
}
