import { Document, NodeIO, type Node } from '@gltf-transform/core'
import { KHRMeshQuantization } from '@gltf-transform/extensions'
import {
  cloneDocument,
  dedup,
  getBounds,
  prune,
  quantize,
  simplify,
  weld,
} from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
import { assetManifestSchema, type AssetManifest } from '@voron-builder/core'
import type { SplitConfig } from './config.ts'

export class PipelineError extends Error {}

export interface PipelineOutput {
  /** Relative path to file contents, for example `nodes/gantry.glb`. */
  files: Map<string, Uint8Array>
  manifest: AssetManifest
}

const ROOT_ID = 'root'

function slug(name: string): string {
  const s = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return s === '' ? 'node' : s
}

/** Depth-first list of all nodes with their depth and parent, in a stable order. */
function walk(doc: Document): { node: Node; depth: number; parent: Node | null }[] {
  const out: { node: Node; depth: number; parent: Node | null }[] = []
  const visit = (node: Node, depth: number, parent: Node | null) => {
    out.push({ node, depth, parent })
    for (const child of node.listChildren()) visit(child, depth + 1, node)
  }
  for (const scene of doc.getRoot().listScenes()) {
    for (const child of scene.listChildren()) visit(child, 1, null)
  }
  return out
}

/** Scene nodes that carry a mesh. */
function meshNodes(doc: Document): Node[] {
  return walk(doc)
    .map((w) => w.node)
    .filter((n) => n.getMesh() !== null)
}

function sceneTriangles(doc: Document): number {
  let count = 0
  for (const node of meshNodes(doc)) {
    const mesh = node.getMesh()
    if (!mesh) continue
    for (const prim of mesh.listPrimitives()) {
      if (prim.getMode() !== 4) continue
      const indices = prim.getIndices()
      const position = prim.getAttribute('POSITION')
      count += indices ? indices.getCount() / 3 : (position?.getCount() ?? 0) / 3
    }
  }
  return Math.floor(count)
}

function sceneBounds(doc: Document): { min: [number, number, number]; max: [number, number, number] } {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0]
  if (!scene || meshNodes(doc).length === 0) {
    return { min: [0, 0, 0], max: [0, 0, 0] }
  }
  const { min, max } = getBounds(scene)
  return { min: [min[0], min[1], min[2]], max: [max[0], max[1], max[2]] }
}

async function write(io: NodeIO, doc: Document): Promise<Uint8Array> {
  return io.writeBinary(doc)
}

/** Remove everything except the mesh nodes whose walk index is in `keep`. */
function restrictTo(doc: Document, keep: Set<number>): void {
  walk(doc).forEach((w, index) => {
    if (w.node.getMesh() && !keep.has(index)) w.node.setMesh(null)
  })
}

/**
 * Overview only: detach meshes whose bounding-box diagonal is under `minSize`, but keep the
 * largest mesh of every top-level assembly so each one stays visible.
 */
function cullSmallParts(doc: Document, minSize: number): void {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0]
  if (!scene) return
  const diagonal = (node: Node): number => {
    const { min, max } = getBounds(node)
    return Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2])
  }
  for (const top of scene.listChildren()) {
    const parts: { node: Node; size: number }[] = []
    const visit = (node: Node) => {
      if (node.getMesh()) parts.push({ node, size: diagonal(node) })
      node.listChildren().forEach(visit)
    }
    visit(top)
    let largest: Node | null = null
    let largestSize = -1
    for (const p of parts) {
      if (p.size > largestSize) {
        largest = p.node
        largestSize = p.size
      }
    }
    for (const p of parts) if (p.node !== largest && p.size < minSize) p.node.setMesh(null)
  }
}

async function simplifyOverview(
  io: NodeIO,
  source: Document,
  config: SplitConfig,
): Promise<Uint8Array> {
  const { overviewTriangles, overviewBytes } = config.budgets
  await MeshoptSimplifier.ready
  const total = sceneTriangles(source)
  let ratio = Math.min(1, overviewTriangles / Math.max(total, 1))
  let reached = { triangles: total, bytes: 0 }
  const scene = sceneBounds(source)
  const diagonal = Math.hypot(
    scene.max[0] - scene.min[0],
    scene.max[1] - scene.min[1],
    scene.max[2] - scene.min[2],
  )
  let minSize = config.overviewMinPartSize * diagonal
  for (let attempt = 0; attempt < 12; attempt++) {
    const doc = cloneDocument(source)
    cullSmallParts(doc, minSize)
    await doc.transform(
      prune(),
      weld(),
      simplify({ simplifier: MeshoptSimplifier, ratio, error: 1, lockBorder: false }),
      quantize(),
      dedup(),
      prune(),
    )
    const bytes = await write(io, doc)
    reached = { triangles: sceneTriangles(doc), bytes: bytes.byteLength }
    if (reached.triangles <= overviewTriangles && reached.bytes <= overviewBytes) return bytes
    ratio *= 0.7
    minSize *= 1.5
  }
  throw new PipelineError(
    `overview.glb cannot meet its budgets: reached ${reached.triangles} triangles ` +
      `(budget ${overviewTriangles}) and ${reached.bytes} bytes (budget ${overviewBytes})`,
  )
}

/** Split one GLB into an overview, per-node detail files and a manifest. */
export async function runPipeline(glb: Uint8Array, config: SplitConfig): Promise<PipelineOutput> {
  // quantize() writes KHR_mesh_quantization; without the extension registered the writer drops
  // the declaration and the quantized overview is invalid glTF.
  const io = new NodeIO().registerExtensions([KHRMeshQuantization])
  const source = await io.readBinary(glb)
  const entries = walk(source)
  const names = new Set(config.splitNodes)

  // Which nodes are split nodes, and their stable ids.
  const isSplit = (e: (typeof entries)[number]) =>
    names.has(e.node.getName()) || (config.maxDepth !== undefined && e.depth === config.maxDepth)
  const indexOf = new Map(entries.map((e, i) => [e.node, i]))
  const splitIds = new Map<Node, string>()
  const used = new Set<string>([ROOT_ID])
  entries.forEach((e) => {
    if (!isSplit(e)) return
    const base = slug(e.node.getName())
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    splitIds.set(e.node, id)
  })

  const ownerOf = (node: Node): Node | null => {
    for (let cur: Node | null = node; cur; cur = entries[indexOf.get(cur) ?? -1]?.parent ?? null) {
      if (splitIds.has(cur)) return cur
    }
    return null
  }

  // Assign every mesh node to exactly one owner (nearest split ancestor, else root).
  const owned = new Map<string, Set<number>>()
  const add = (id: string, index: number) => {
    const set = owned.get(id) ?? new Set<number>()
    set.add(index)
    owned.set(id, set)
  }
  entries.forEach((e, index) => {
    if (!e.node.getMesh()) return
    const owner = ownerOf(e.node)
    add(owner ? (splitIds.get(owner) ?? ROOT_ID) : ROOT_ID, index)
  })

  const nodeList: { id: string; name: string; parent: string | null }[] = []
  for (const e of entries) {
    const id = splitIds.get(e.node)
    if (!id) continue
    const parentOwner = e.parent ? ownerOf(e.parent) : null
    nodeList.push({
      id,
      name: e.node.getName(),
      parent: parentOwner ? (splitIds.get(parentOwner) ?? null) : owned.has(ROOT_ID) ? ROOT_ID : null,
    })
  }
  if (owned.has(ROOT_ID)) nodeList.unshift({ id: ROOT_ID, name: 'root', parent: null })

  const files = new Map<string, Uint8Array>()
  const manifestNodes: AssetManifest['nodes'] = []
  for (const n of nodeList) {
    const doc = cloneDocument(source)
    restrictTo(doc, owned.get(n.id) ?? new Set())
    await doc.transform(prune())
    const bytes = await write(io, doc)
    const file = `nodes/${n.id}.glb`
    files.set(file, bytes)
    manifestNodes.push({
      ...n,
      bbox: sceneBounds(doc),
      file,
      triangles: sceneTriangles(doc),
      bytes: bytes.byteLength,
    })
  }

  files.set('overview.glb', await simplifyOverview(io, source, config))

  const manifest = assetManifestSchema.parse({
    version: 1,
    source: config.source,
    nodes: manifestNodes,
  })
  files.set('manifest.json', new TextEncoder().encode(`${JSON.stringify(manifest, null, 2)}\n`))

  for (const [file, data] of files) {
    if (data.byteLength >= config.maxFileBytes) {
      throw new PipelineError(
        `${file} is ${data.byteLength} bytes, over the limit of ${config.maxFileBytes} bytes`,
      )
    }
  }
  return { files, manifest }
}
