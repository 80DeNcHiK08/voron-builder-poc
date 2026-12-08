import {
  buildFromHash,
  createShareLink,
  decodeBuild,
  explain,
  parseBuildJson,
  resolve,
  t,
  type DecodeError,
  type MessageKey,
} from '@voron-builder/core'
import { useEffect, useState } from 'react'
import { buildToSelection, loadSelection, saveSelection, selectionToBuild } from '@/lib/build-io'
import { demoCatalog } from '@/lib/demo-catalog'
import { useSelection } from '@/lib/selection'

const knownIds = demoCatalog.map((item) => item.id)

export function Configurator() {
  const { selected, toggle, set } = useSelection()
  const result = resolve(demoCatalog, selected)
  const [hydrated, setHydrated] = useState(false)
  const [error, setError] = useState<DecodeError | null>(null)
  const [canShare, setCanShare] = useState(true)
  const [copied, setCopied] = useState(false)

  // Restore from a share link first, then from the autosave.
  useEffect(() => {
    let cancelled = false
    async function restore() {
      const encoded = buildFromHash(window.location.hash)
      if (encoded !== null) {
        const decoded = await decodeBuild(encoded)
        if (cancelled) return
        if (decoded.ok) {
          set(buildToSelection(decoded.build, knownIds))
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
        } else {
          setError(decoded.error)
          const saved = loadSelection(knownIds)
          if (saved) set(saved)
        }
      } else {
        const saved = loadSelection(knownIds)
        if (saved) set(saved)
      }
      setHydrated(true)
    }
    void restore()
    return () => {
      cancelled = true
    }
  }, [set])

  // Autosave, and check up front whether the build still fits in a share link.
  useEffect(() => {
    if (!hydrated) return
    saveSelection(selected)
    let cancelled = false
    void createShareLink(window.location.origin, selectionToBuild(selected)).then((link) => {
      if (!cancelled) setCanShare(link.ok)
    })
    return () => {
      cancelled = true
    }
  }, [hydrated, selected])

  async function share() {
    const link = await createShareLink(window.location.origin, selectionToBuild(selected))
    if (!link.ok) {
      setCanShare(false)
      return
    }
    try {
      await navigator.clipboard.writeText(link.url)
      setCopied(true)
    } catch {
      // Clipboard access can be denied; nothing was copied, so no confirmation is shown.
    }
  }

  function exportBuild() {
    const blob = new Blob([JSON.stringify(selectionToBuild(selected), null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'build.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  async function importBuild(file: File | undefined) {
    if (!file) return
    const parsed = parseBuildJson(await file.text())
    if (parsed.ok) {
      setError(null)
      set(buildToSelection(parsed.build, knownIds))
    } else {
      setError(parsed.error)
    }
  }

  return (
    <section className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">{t('ui.configurator.title')}</h1>
      <p className="text-sm text-slate-600">{t('ui.configurator.placeholder')}</p>
      {error && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-sm">
          {t(`ui.build.error.${error}` satisfies MessageKey)}
        </p>
      )}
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
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" className="rounded border px-3 py-1" onClick={exportBuild}>
          {t('ui.build.export')}
        </button>
        <label className="cursor-pointer rounded border px-3 py-1">
          {t('ui.build.import')}
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              void importBuild(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>
        <button
          type="button"
          className="rounded border px-3 py-1 disabled:opacity-50"
          disabled={!canShare}
          onClick={() => void share()}
        >
          {t('ui.build.share')}
        </button>
        {!canShare && <span role="note">{t('ui.build.share-too-long')}</span>}
        {copied && canShare && <span>{t('ui.build.share-copied')}</span>}
      </div>
    </section>
  )
}
