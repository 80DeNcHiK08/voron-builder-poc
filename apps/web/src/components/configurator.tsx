import { resolve } from '@voron-builder/core'
import { demoCatalog } from '@/lib/demo-catalog'
import { useSelection } from '@/lib/selection'

function describeProblem(problem: ReturnType<typeof resolve>['problems'][number]) {
  switch (problem.type) {
    case 'unknown':
      return `${problem.id} is not in the catalog`
    case 'missing-requirement':
      return `${problem.id} requires ${problem.requires}`
    case 'conflict':
      return `${problem.id} conflicts with ${problem.with}`
  }
}

export function Configurator() {
  const { selected, toggle } = useSelection()
  const result = resolve(demoCatalog, selected)

  return (
    <section className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Configurator</h1>
      <p className="text-sm text-slate-600">
        Placeholder options to show the resolver at work. This is not real Voron data.
      </p>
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
          <p>Selection is consistent.</p>
        ) : (
          <ul className="list-disc pl-5">
            {result.problems.map((problem) => (
              <li key={describeProblem(problem)}>{describeProblem(problem)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
