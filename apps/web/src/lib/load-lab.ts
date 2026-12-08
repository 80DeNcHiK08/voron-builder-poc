import { assetManifestSchema, type AssetManifest } from '@voron-builder/core'
import type { Object3D } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export type LabResult = {
  nodeId: string
  status: 'loaded' | 'cached'
  fetchMs: number | null
  parseMs: number | null
  firstFrameMs: number | null
  bytes: number
}

export async function fetchManifest(url: string): Promise<AssetManifest> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Manifest request failed: ${res.status}`)
  return assetManifestSchema.parse(await res.json())
}

export function resolveAsset(manifestUrl: string, file: string): string {
  return new URL(file, new URL(manifestUrl, window.location.href)).href
}

export type LoadedGlb = { scene: Object3D; fetchMs: number; parseMs: number; bytes: number }

/** Fetch a GLB and parse it, timing both steps. */
export async function loadGlb(url: string): Promise<LoadedGlb> {
  const t0 = performance.now()
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${url}`)
  const buffer = await res.arrayBuffer()
  const t1 = performance.now()
  const gltf = await new GLTFLoader().parseAsync(buffer, url)
  const t2 = performance.now()
  return { scene: gltf.scene, fetchMs: t1 - t0, parseMs: t2 - t1, bytes: buffer.byteLength }
}

export function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
}
