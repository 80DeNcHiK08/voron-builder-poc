import { explain, resolve, t } from '@voron-builder/core'
import { demoCatalog } from '@/lib/demo-catalog'
import { useSelection } from '@/lib/selection'

export function Configurator() {
  const { selected, toggle } = useSelection()
  const result = resolve(demoCatalog, selected)

  return (
    <section className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">{t('ui.configurator.title')}</h1>
      <p className="text-sm text-slate-600">{t('ui.configurator.placeholder')}</p>
      <ul className="space-y-2">
        {demoCatalog.map((item) => (
          <li key={item.id}>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              {item.name}
            </label>
          </li>
        ))}
      </ul>
      <div role="status" className="rounded border border-slate-200 bg-white p-3 text-sm">
        {result.ok ? (
          <p>{t('ui.configurator.consistent')}</p>
        ) : (
          <ul className="list-disc pl-5">
            {result.problems.map((problem, index) => {
              const message = explain(problem, demoCatalog)
              return <li key={`${index}:${message}`}>{message}</li>
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
