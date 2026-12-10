import {
  bomCsv,
  bomMarkdown,
  buildFromHash,
  type Catalog,
  createShareLink,
  decodeBuild,
  explainBuildNote,
  explainBuildProblem,
  parseBuildJson,
  resolveBuild,
  t,
  type DecodeError,
  type MessageKey,
} from '@voron-builder/core'
import { useEffect, useState } from 'react'
import { downloadText, loadBuild, sanitizeBuild, saveBuild } from '@/lib/build-io'
import { useSelection, withChoice, withKit, withMod } from '@/lib/selection'
import { Bom } from './bom'

const ALL_SIZES = [250, 300, 350] as const

export function Configurator({ catalog }: { catalog: Catalog }) {
  const { build, set, update } = useSelection()
  const result = resolveBuild(catalog, build)
  const [hydrated, setHydrated] = useState(false)
  const [error, setError] = useState<DecodeError | null>(null)
  const [canShare, setCanShare] = useState(true)
  const [copied, setCopied] = useState(false)

  const kit = catalog.kits.find((k) => k.id === build.kit?.id)
  const sizes = kit ? kit.sizes : ALL_SIZES
  const kitModIds = new Set(kit?.mods ?? [])

  // Restore from a share link first, then from the autosave.
  useEffect(() => {
    let cancelled = false
    async function restore() {
      const encoded = buildFromHash(window.location.hash)
      if (encoded !== null) {
        const decoded = await decodeBuild(encoded)
        if (cancelled) return
        if (decoded.ok) {
          set(sanitizeBuild(decoded.build, catalog))
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
        } else {
          setError(decoded.error)
          const saved = loadBuild(catalog)
          if (saved) set(saved)
        }
      } else {
        const saved = loadBuild(catalog)
        if (saved) set(saved)
      }
      setHydrated(true)
    }
    void restore()
    return () => {
      cancelled = true
    }
  }, [set, catalog])

  // Autosave, and check up front whether the build still fits in a share link.
  useEffect(() => {
    if (!hydrated) return
    saveBuild(build)
    let cancelled = false
    void createShareLink(window.location.origin, build).then((link) => {
      if (!cancelled) setCanShare(link.ok)
    })
    return () => {
      cancelled = true
    }
  }, [hydrated, build])

  async function share() {
    const link = await createShareLink(window.location.origin, build)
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

  async function importBuild(file: File | undefined) {
    if (!file) return
    const parsed = parseBuildJson(await file.text())
    if (parsed.ok) {
      setError(null)
      set(sanitizeBuild(parsed.build, catalog))
    } else {
      setError(parsed.error)
    }
  }

  const button = 'rounded border px-3 py-1'
  return (
    <section className="max-w-5xl space-y-6">
      <h1 className="text-2xl font-semibold">{t('ui.configurator.title')}</h1>
      {error && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-sm">
          {t(`ui.build.error.${error}` satisfies MessageKey)}
        </p>
      )}

      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex flex-col gap-1">
          <label htmlFor="kit-picker">{t('ui.kit')}</label>
          <select
            id="kit-picker"
            className="rounded border px-2 py-1"
            value={build.kit?.id ?? ''}
            onChange={(event) => update((b) => withKit(b, catalog, event.target.value || null))}
          >
            <option value="">{t('ui.kit.none')}</option>
            {catalog.kits.map((k) => (
              <option key={k.id} value={k.id}>
                {k.vendor} {k.variant}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="size-picker">{t('ui.size')}</label>
          <select
            id="size-picker"
            className="rounded border px-2 py-1"
            value={build.size}
            onChange={(event) => {
              const size = sizes.find((s) => s === Number(event.target.value))
              if (size) update((b) => ({ ...b, size }))
            }}
          >
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s} mm
              </option>
            ))}
          </select>
        </div>
      </div>

      {catalog.optionGroups.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('ui.options')}</h2>
          {catalog.optionGroups.map((group) => (
            <fieldset key={group.id} className="space-y-1 text-sm">
              <legend className="font-medium">{group.name}</legend>
              {group.choices.map((choice) => (
                <label key={choice.id} className="mr-4 inline-flex items-center gap-2">
                  <input
                    type="radio"
                    name={group.id}
                    checked={(build.choices[group.id] ?? group.default) === choice.id}
                    onChange={() => update((b) => withChoice(b, group.id, choice.id))}
                  />
                  {choice.name}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{t('ui.mods')}</h2>
        {catalog.mods.length === 0 && <p className="text-sm text-slate-500">{t('ui.mods.none')}</p>}
        <ul className="space-y-1 text-sm">
          {catalog.mods.map((mod) => (
            <li key={mod.id} className="flex items-center gap-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={build.mods.some((m) => m.id === mod.id)}
                  onChange={(event) => update((b) => withMod(b, catalog, mod.id, event.target.checked))}
                />
                {mod.title}
              </label>
              {kitModIds.has(mod.id) && (
                <span className="rounded bg-slate-200 px-2 text-xs">{t('ui.mods.from-kit')}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div role="status" className="rounded border border-slate-200 bg-white p-3 text-sm">
        {result.ok ? (
          <p>{t('ui.configurator.consistent')}</p>
        ) : (
          <ul className="list-disc pl-5">
            {result.problems.map((problem, index) => {
              const message = explainBuildProblem(problem, catalog)
              return <li key={`${index}:${message}`}>{message}</li>
            })}
          </ul>
        )}
      </div>
      {result.notes.length > 0 && (
        <div aria-label={t('ui.notes')} role="note" className="rounded border border-slate-200 bg-slate-100 p-3 text-sm">
          <h2 className="font-semibold">{t('ui.notes')}</h2>
          <ul className="list-disc pl-5">
            {result.notes.map((note, index) => {
              const message = explainBuildNote(note)
              return <li key={`${index}:${message}`}>{message}</li>
            })}
          </ul>
        </div>
      )}

      <Bom resolution={result} catalog={catalog} />

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button
          type="button"
          className={button}
          onClick={() => downloadText('build.json', JSON.stringify(build, null, 2), 'application/json')}
        >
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
          className={`${button} disabled:opacity-50`}
          disabled={!canShare}
          onClick={() => void share()}
        >
          {t('ui.build.share')}
        </button>
        <button
          type="button"
          className={button}
          onClick={() => downloadText('bom.csv', bomCsv(result, catalog), 'text/csv')}
        >
          {t('ui.bom.export-csv')}
        </button>
        <button
          type="button"
          className={button}
          onClick={() => downloadText('bom.md', bomMarkdown(result, catalog), 'text/markdown')}
        >
          {t('ui.bom.export-markdown')}
        </button>
        {!canShare && <span role="note">{t('ui.build.share-too-long')}</span>}
        {copied && canShare && <span>{t('ui.build.share-copied')}</span>}
      </div>
    </section>
  )
}
