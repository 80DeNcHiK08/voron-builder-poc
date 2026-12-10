import { createFileRoute } from '@tanstack/react-router'
import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Object3D } from 'three'
import type { AssetManifest } from '@voron-builder/core'
import { Attribution } from '@/components/attribution'
import { attributionForManifest } from '@/lib/sources'
import { DetailCache, disposeObject } from '@/lib/detail-cache'
import {
  fetchManifest,
  loadGlb,
  nextFrame,
  resolveAsset,
  type LabResult,
} from '@/lib/load-lab'

export const Route = createFileRoute('/lab/load')({
  validateSearch: (search: Record<string, unknown>): { manifest?: string } => ({
    manifest: typeof search.manifest === 'string' ? search.manifest : undefined,
  }),
  component: LoadLab,
})

const fmt = (n: number | null) => (n === null ? '–' : n.toFixed(1))

function LoadLab() {
  const { manifest: manifestUrl } = Route.useSearch()
  const cache = useRef(new DetailCache<Object3D>(undefined, disposeObject))
  const [manifest, setManifest] = useState<AssetManifest | null>(null)
  const [overview, setOverview] = useState<Object3D | null>(null)
  const [detail, setDetail] = useState<Object3D | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<LabResult[]>([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!manifestUrl) return
    let cancelled = false
    void (async () => {
      try {
        const m = await fetchManifest(manifestUrl)
        if (cancelled) return
        setManifest(m)
        const ov = await loadGlb(resolveAsset(manifestUrl, 'overview.glb'))
        if (!cancelled) setOverview(ov.scene)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [manifestUrl])

  const open = async (nodeId: string, file: string) => {
    if (!manifestUrl) return
    setError(null)
    const hit = cache.current.get(nodeId)
    if (hit) {
      setDetail(hit)
      const bytes = results.find((r) => r.nodeId === nodeId && r.status === 'loaded')?.bytes ?? 0
      setResults((r) => [
        ...r,
        { nodeId, status: 'cached', fetchMs: null, parseMs: null, firstFrameMs: null, bytes },
      ])
      return
    }
    try {
      const loaded = await loadGlb(resolveAsset(manifestUrl, file))
      cache.current.set(nodeId, loaded.scene, loaded.bytes)
      const t = performance.now()
      setDetail(loaded.scene)
      await nextFrame()
      const firstFrameMs = performance.now() - t
      setResults((r) => [
        ...r,
        {
          nodeId,
          status: 'loaded',
          fetchMs: loaded.fetchMs,
          parseMs: loaded.parseMs,
          firstFrameMs,
          bytes: loaded.bytes,
        },
      ])
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const json = useMemo(
    () => JSON.stringify({ userAgent: navigator.userAgent, results }, null, 2),
    [results],
  )
  const copy = async () => {
    await navigator.clipboard.writeText(json)
    setCopied(true)
  }

  if (!manifestUrl) {
    return <p role="alert">Add ?manifest=&lt;url&gt; to the address.</p>
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Load lab</h1>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="h-96 rounded border border-slate-200 bg-white" data-testid="lab-canvas">
        <Canvas camera={{ position: [2, 2, 3] }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 5, 2]} />
          {overview && <primitive object={overview} />}
          {detail && <primitive object={detail} />}
        </Canvas>
      </div>
      {manifest && <Attribution attribution={attributionForManifest(manifest.source)} />}
      <p data-testid="overview-status">{overview ? 'Overview loaded' : 'Loading overview…'}</p>
      <ul className="space-y-1" aria-label="Nodes">
        {manifest?.nodes.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm"
              onClick={() => void open(n.id, n.file)}
            >
              {n.name}
            </button>
          </li>
        ))}
      </ul>
      <table className="text-sm" aria-label="Timings">
        <thead>
          <tr>
            <th className="pr-4 text-left">Node</th>
            <th className="pr-4 text-left">Status</th>
            <th className="pr-4 text-left">Fetch ms</th>
            <th className="pr-4 text-left">Parse ms</th>
            <th className="pr-4 text-left">First frame ms</th>
            <th className="text-left">Bytes</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={i} data-testid="result-row">
              <td className="pr-4">{r.nodeId}</td>
              <td className="pr-4">{r.status}</td>
              <td className="pr-4">{fmt(r.fetchMs)}</td>
              <td className="pr-4">{fmt(r.parseMs)}</td>
              <td className="pr-4">{fmt(r.firstFrameMs)}</td>
              <td>{r.bytes}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        className="rounded bg-slate-800 px-3 py-2 text-sm text-white"
        onClick={() => void copy()}
      >
        Copy results
      </button>
      {copied && <p role="status">Results copied.</p>}
    </section>
  )
}
