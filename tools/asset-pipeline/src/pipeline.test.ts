import { Document, NodeIO } from '@gltf-transform/core'
import { KHRMeshQuantization } from '@gltf-transform/extensions'
import { assetManifestSchema } from '@voron-builder/core'
import { describe, expect, it } from 'vitest'
import { splitConfigSchema } from './config.ts'
import { PipelineError, runPipeline } from './pipeline.ts'

const source = { repo: 'VoronDesign/Voron-2', commit: 'a'.repeat(40), path: 'x.step' }

/** A grid mesh with `n*n*2` triangles, so simplification has something to remove. */
function addGrid(doc: Document, name: string, n: number) {
  const buffer = doc.getRoot().listBuffers()[0] ?? doc.createBuffer()
  const pos = new Float32Array((n + 1) * (n + 1) * 3)
  for (let y = 0; y <= n; y++)
    for (let x = 0; x <= n; x++) {
      const i = (y * (n + 1) + x) * 3
      pos.set([x / n, y / n, Math.sin(x / 3) * 0.01], i)
    }
  const idx = new Uint32Array(n * n * 6)
  let k = 0
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = y * (n + 1) + x
      idx.set([a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1], k)
      k += 6
    }
  const prim = doc
    .createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(pos).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(idx).setBuffer(buffer))
  return doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim))
}

/** Tree: Frame > (Rails > R1, R2), Gantry > (Motor), plus a loose mesh at the top. */
async function synthetic(): Promise<Uint8Array> {
  const doc = new Document()
  doc.createBuffer()
  const scene = doc.createScene()
  const frame = doc.createNode('Frame (1)').setTranslation([1, 0, 0])
  const rails = doc.createNode('Rails')
  rails.addChild(addGrid(doc, 'R1', 20)).addChild(addGrid(doc, 'R2', 20))
  frame.addChild(rails).addChild(addGrid(doc, 'Panel', 10))
  const gantry = doc.createNode('Gantry')
  gantry.addChild(addGrid(doc, 'Motor', 20))
  scene.addChild(frame).addChild(gantry).addChild(addGrid(doc, 'Loose', 5))
  return new NodeIO().writeBinary(doc)
}

const cfg = (extra: object) => splitConfigSchema.parse({ source, ...extra })

// A reader of the overview must know the extension, as a viewer does.
const reader = () => new NodeIO().registerExtensions([KHRMeshQuantization])

async function meshNames(bytes: Uint8Array): Promise<string[]> {
  const doc = await reader().readBinary(bytes)
  return doc
    .getRoot()
    .listNodes()
    .filter((n) => n.getMesh())
    .map((n) => n.getName())
}

describe('split config', () => {
  it('applies the default budgets', () => {
    const c = cfg({ maxDepth: 1 })
    expect(c.budgets).toEqual({ overviewTriangles: 300_000, overviewBytes: 8 * 1024 * 1024 })
  })
  it('requires split nodes or a depth', () => {
    expect(() => splitConfigSchema.parse({ source })).toThrow()
  })
})

/** Two big assemblies plus `tiny` small closed-ish meshes (like screws) in each. */
async function withScrews(tiny: number): Promise<Uint8Array> {
  const doc = new Document()
  doc.createBuffer()
  const scene = doc.createScene()
  for (const name of ['Frame', 'Gantry']) {
    const top = doc.createNode(name)
    top.addChild(addGrid(doc, `${name} plate`, 30).setScale([100, 100, 100]))
    for (let i = 0; i < tiny; i++) {
      top.addChild(addGrid(doc, `${name} screw ${i}`, 4).setTranslation([i, 0, 0]))
    }
    scene.addChild(top)
  }
  return new NodeIO().writeBinary(doc)
}

describe('overview small-part culling', () => {
  it('defaults the minimum part size', () => {
    expect(cfg({ maxDepth: 1 }).overviewMinPartSize).toBe(0.02)
    expect(() => cfg({ maxDepth: 1, overviewMinPartSize: -1 })).toThrow()
  })

  it('meets a small budget with many tiny meshes and keeps every assembly', async () => {
    const budgets = { overviewTriangles: 4000, overviewBytes: 200_000 }
    const c = cfg({ maxDepth: 1, budgets })
    const { files, manifest } = await runPipeline(await withScrews(200), c)
    const overview = files.get('overview.glb')!
    expect(overview.byteLength).toBeLessThanOrEqual(budgets.overviewBytes)
    const names = await meshNames(overview)
    expect(names.some((n) => n.startsWith('Frame plate'))).toBe(true)
    expect(names.some((n) => n.startsWith('Gantry plate'))).toBe(true)
    expect(names.some((n) => n.includes('screw'))).toBe(false)
    // Detail files keep every mesh.
    const all: string[] = []
    for (const n of manifest.nodes) all.push(...(await meshNames(files.get(n.file)!)))
    expect(all).toHaveLength(2 * 201)
  })

  it('declares KHR_mesh_quantization in the overview, so the quantized file is valid glTF', async () => {
    const { files } = await runPipeline(await withScrews(5), cfg({ maxDepth: 1 }))
    const bytes = files.get('overview.glb')!
    const jsonLength = new DataView(bytes.buffer, bytes.byteOffset).getUint32(12, true)
    const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)))
    expect(json.extensionsUsed).toContain('KHR_mesh_quantization')
    expect(json.extensionsRequired).toContain('KHR_mesh_quantization')
  })

  it('keeps the largest mesh of an assembly even above the threshold', async () => {
    const c = cfg({ maxDepth: 1, overviewMinPartSize: 1 })
    const { files } = await runPipeline(await withScrews(3), c)
    const names = await meshNames(files.get('overview.glb')!)
    expect(names.sort()).toEqual(['Frame plate', 'Gantry plate'])
  })
})

describe('runPipeline', () => {
  it('writes a manifest that validates against the core schema', async () => {
    const { files, manifest } = await runPipeline(await synthetic(), cfg({ splitNodes: ['Frame (1)', 'Gantry'] }))
    const parsed = assetManifestSchema.parse(JSON.parse(new TextDecoder().decode(files.get('manifest.json'))))
    expect(parsed).toEqual(manifest)
    expect(files.has('overview.glb')).toBe(true)
    for (const n of manifest.nodes) {
      expect(files.get(n.file)?.byteLength).toBe(n.bytes)
      expect(n.triangles).toBeGreaterThan(0)
    }
    const frame = manifest.nodes.find((n) => n.name === 'Frame (1)')
    expect(frame?.id).toBe('frame-1')
    expect(frame?.bbox.min[0]).toBeCloseTo(1)
    expect(manifest.nodes.find((n) => n.id === 'root')?.parent).toBeNull()
  })

  it('splits by depth with parent links', async () => {
    const { manifest } = await runPipeline(await synthetic(), cfg({ maxDepth: 2 }))
    const rails = manifest.nodes.find((n) => n.name === 'Rails')
    expect(rails?.parent).toBe('root')
  })

  it('puts every mesh in exactly one node file', async () => {
    const { files, manifest } = await runPipeline(await synthetic(), cfg({ splitNodes: ['Frame (1)', 'Rails', 'Gantry'] }))
    const all: string[] = []
    for (const n of manifest.nodes) all.push(...(await meshNames(files.get(n.file)!)))
    expect(all.sort()).toEqual(['Loose', 'Motor', 'Panel', 'R1', 'R2'])
  })

  it('gives identical ids and manifest on two runs', async () => {
    const input = await synthetic()
    const c = cfg({ maxDepth: 2 })
    const a = await runPipeline(input, c)
    const b = await runPipeline(input, c)
    expect(b.manifest).toEqual(a.manifest)
    expect(b.files.get('manifest.json')).toEqual(a.files.get('manifest.json'))
  })

  it('simplifies the overview to the triangle budget', async () => {
    const c = cfg({ maxDepth: 1, budgets: { overviewTriangles: 500 } })
    const { files } = await runPipeline(await synthetic(), c)
    const doc = await reader().readBinary(files.get('overview.glb')!)
    let tris = 0
    for (const m of doc.getRoot().listMeshes())
      for (const p of m.listPrimitives()) tris += (p.getIndices()?.getCount() ?? 0) / 3
    expect(tris).toBeLessThanOrEqual(500)
    expect(tris).toBeGreaterThan(0)
  })

  it('fails with the reached numbers when the overview cannot meet its budget', async () => {
    const c = cfg({ maxDepth: 1, budgets: { overviewTriangles: 1, overviewBytes: 100 } })
    await expect(runPipeline(await synthetic(), c)).rejects.toThrow(/reached \d+ triangles.*\d+ bytes/)
  })

  it('fails and names the file when an output is over the size limit', async () => {
    const c = cfg({ splitNodes: ['Gantry'], maxFileBytes: 2000 })
    const err = await runPipeline(await synthetic(), c).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(PipelineError)
    expect((err as Error).message).toMatch(/\.glb|manifest\.json/)
    expect((err as Error).message).toMatch(/over the limit/)
  })
})
