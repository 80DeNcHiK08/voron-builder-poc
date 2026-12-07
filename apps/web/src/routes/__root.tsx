import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router'
import { buildLabel } from '@/lib/build-info'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="flex items-center gap-6 border-b border-slate-200 bg-white px-6 py-3">
        <span className="font-semibold">Voron Builder PoC</span>
        <nav className="flex gap-4 text-sm">
          <Link to="/" className="[&.active]:font-semibold">
            Configurator
          </Link>
          <Link to="/viewer" className="[&.active]:font-semibold">
            3D viewer
          </Link>
        </nav>
      </header>
      <main className="p-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 px-6 py-3 text-xs text-slate-500">
        {buildLabel}
      </footer>
    </div>
  )
}
