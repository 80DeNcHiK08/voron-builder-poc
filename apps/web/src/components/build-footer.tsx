import { buildLabel } from '@/lib/build-info'

export function BuildFooter() {
  return (
    <footer className="border-t border-slate-200 px-6 py-3 text-xs text-slate-500">
      {buildLabel}
    </footer>
  )
}
