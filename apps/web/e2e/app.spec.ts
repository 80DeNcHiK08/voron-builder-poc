import { expect, test } from '@playwright/test'

test('configurator explains a blocked selection', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Configurator' })).toBeVisible()
  await page.getByLabel('Voron Tap').check()
  await expect(page.getByRole('status')).toContainText('Voron Tap requires Stealthburner toolhead')
  await page.getByLabel('Stealthburner toolhead').check()
  await expect(page.getByRole('status')).toContainText('Selection is consistent.')
})

test('configurator explains a conflict', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Klicky probe').check()
  await page.getByLabel('Voron Tap').check()
  await expect(page.getByRole('status')).toContainText('Klicky probe conflicts with Voron Tap')
})

test('viewer renders a WebGL canvas', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: '3D viewer' }).click()
  await expect(page.getByTestId('viewer').locator('canvas')).toBeVisible()
})

test('footer shows build info on the configurator page', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('contentinfo')).toHaveText(/^Build \S+$/)
})

test('export then import restores the selection', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Stealthburner toolhead').check()
  await page.getByLabel('Voron Tap').check()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export build' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('build.json')
  const path = await file.path()

  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
  await page.reload()
  await expect(page.getByLabel('Voron Tap')).not.toBeChecked()
  await page.getByLabel('Import build').setInputFiles(path)
  await expect(page.getByLabel('Voron Tap')).toBeChecked()
  await expect(page.getByLabel('Stealthburner toolhead')).toBeChecked()
  await expect(page.getByLabel('Klicky probe')).not.toBeChecked()
})

test('opening a share link restores the selection', async ({ page, context, baseURL }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page.getByLabel('Klicky probe').check()
  await page.getByRole('button', { name: 'Copy share link' }).click()
  await expect(page.getByText('Share link copied.')).toBeVisible()
  const link = await page.evaluate(() => {
    const nav = navigator as unknown as { clipboard: { readText(): Promise<string> } }
    return nav.clipboard.readText()
  })
  expect(link.startsWith(`${baseURL}/#b=`)).toBe(true)

  const other = await context.browser()!.newContext()
  const fresh = await other.newPage()
  await fresh.goto(link)
  await expect(fresh.getByLabel('Klicky probe')).toBeChecked()
  await expect(fresh.getByLabel('Voron Tap')).not.toBeChecked()
  await other.close()
})

test('selection autosaves and survives a reload', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Stealthburner toolhead').check()
  await page.reload()
  await expect(page.getByLabel('Stealthburner toolhead')).toBeChecked()
})

test('broken, newer and unknown-printer links show their messages', async ({ page }) => {
  await page.goto('/#b=AAAA')
  await expect(page.getByRole('alert')).toHaveText('This link is broken')

  const encode = (build: object) =>
    page.evaluate(async (b) => {
      const cs = new CompressionStream('deflate-raw')
      const w = cs.writable.getWriter()
      void w.write(new TextEncoder().encode(JSON.stringify(b)))
      void w.close()
      const bytes = new Uint8Array(await new Response(cs.readable).arrayBuffer())
      return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    }, build)
  const base = { schemaVersion: 1, printer: 'voron-2.4r2', size: 300, kit: null, choices: {}, mods: [] }

  const newer = await encode({ ...base, schemaVersion: 2 })
  await page.goto(`/#b=${newer}`)
  await page.reload()
  await expect(page.getByRole('alert')).toHaveText('This link is from a newer version')

  const unknown = await encode({ ...base, printer: 'trident' })
  await page.goto(`/#b=${unknown}`)
  await page.reload()
  await expect(page.getByRole('alert')).toHaveText('Unknown printer')
})
