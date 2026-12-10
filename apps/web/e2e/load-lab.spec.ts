import { expect, test } from '@playwright/test'

/** Minimal GLB with one triangle, built in code. */
function makeGlb(): Buffer {
  const positions = Buffer.alloc(36)
  ;[0, 0, 0, 1, 0, 0, 0, 1, 0].forEach((v, i) => positions.writeFloatLE(v, i * 4))
  const json = JSON.stringify({
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: 36 }],
    bufferViews: [{ buffer: 0, byteLength: 36 }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] },
    ],
  })
  const jsonBuf = Buffer.from(json + ' '.repeat((4 - (json.length % 4)) % 4))
  const total = 12 + 8 + jsonBuf.length + 8 + positions.length
  const header = Buffer.alloc(12)
  header.write('glTF', 0, 'ascii')
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(total, 8)
  const chunk = (type: string, body: Buffer) => {
    const h = Buffer.alloc(8)
    h.writeUInt32LE(body.length, 0)
    h.write(type, 4, 'ascii')
    return Buffer.concat([h, body])
  }
  return Buffer.concat([header, chunk('JSON', jsonBuf), chunk('BIN\0', positions)])
}

const BASE = 'https://lab.test/assets'
const glb = makeGlb()
const bbox = { min: [0, 0, 0], max: [1, 1, 0] }
const manifest = {
  version: 1,
  source: { repo: 'example/repo', commit: 'a'.repeat(40), path: 'model.step' },
  nodes: [
    { id: 'gantry', name: 'Gantry', parent: null, bbox, file: 'nodes/gantry.glb', triangles: 1, bytes: glb.length },
    { id: 'bed', name: 'Bed', parent: null, bbox, file: 'nodes/bed.glb', triangles: 1, bytes: glb.length },
  ],
}

test('lab loads, caches and copies results', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const requests: string[] = []
  await page.route(`${BASE}/**`, (route) => {
    const url = route.request().url()
    requests.push(url)
    if (url.endsWith('manifest.json')) {
      return route.fulfill({ json: manifest, headers: { 'access-control-allow-origin': '*' } })
    }
    return route.fulfill({
      body: glb,
      contentType: 'model/gltf-binary',
      headers: { 'access-control-allow-origin': '*' },
    })
  })

  await page.goto(`/lab/load?manifest=${encodeURIComponent(`${BASE}/manifest.json`)}`)
  await expect(page.getByTestId('overview-status')).toHaveText('Overview loaded')
  expect(requests.some((u) => u.endsWith('/overview.glb'))).toBe(true)
  await expect(page.getByRole('button', { name: 'Gantry' })).toBeVisible()
  const attribution = page.getByTestId('attribution')
  await expect(attribution).toContainText('Derived from example/repo by example, licensed NOASSERTION.')
  await expect(attribution.getByRole('link')).toHaveAttribute(
    'href',
    `https://github.com/example/repo/tree/${'a'.repeat(40)}`,
  )
  await expect(page.getByRole('button', { name: 'Bed' })).toBeVisible()

  const gantryRequests = () => requests.filter((u) => u.endsWith('/nodes/gantry.glb')).length
  await page.getByRole('button', { name: 'Gantry' }).click()
  const rows = page.getByTestId('result-row')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('loaded')
  await expect(rows.first()).toContainText(String(glb.length))
  expect(gantryRequests()).toBe(1)

  await page.getByRole('button', { name: 'Gantry' }).click()
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(1)).toContainText('cached')
  expect(gantryRequests()).toBe(1)

  await page.getByRole('button', { name: 'Copy results' }).click()
  await expect(page.getByRole('status')).toHaveText('Results copied.')
  const text = await page.evaluate(() => {
    const nav = navigator as unknown as { clipboard: { readText(): Promise<string> } }
    return nav.clipboard.readText()
  })
  const copied = JSON.parse(text) as { userAgent: string; results: { status: string }[] }
  expect(copied.userAgent).toContain('Mozilla')
  expect(copied.results.map((r) => r.status)).toEqual(['loaded', 'cached'])
})

test('lab is not linked from the navigation', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('navigation').getByRole('link', { name: /lab/i })).toHaveCount(0)
})
