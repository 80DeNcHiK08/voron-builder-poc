import { createFileRoute } from '@tanstack/react-router'
import { Attribution } from '@/components/attribution'
import { SOURCES } from '@/lib/sources'

export const Route = createFileRoute('/licenses')({
  component: Licenses,
})

function Licenses() {
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Licenses</h1>
      <p>
        Not affiliated with or endorsed by Voron Design or any hardware vendors.
      </p>
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">This app</h2>
        <p className="text-sm text-slate-600">This application is licensed GPL-3.0.</p>
      </div>
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Third-party sources</h2>
        <ul className="space-y-2" data-testid="sources">
          {SOURCES.map((s) => (
            <li key={`${s.sourceUrl}@${s.commit ?? s.title}`}>
              <Attribution attribution={s} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
