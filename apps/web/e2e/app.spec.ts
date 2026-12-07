import { expect, test } from '@playwright/test'

test('configurator explains a blocked selection', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Configurator' })).toBeVisible()
  await page.getByLabel('Voron Tap').check()
  await expect(page.getByRole('status')).toContainText('tap requires stealthburner')
  await page.getByLabel('Stealthburner toolhead').check()
  await expect(page.getByRole('status')).toContainText('Selection is consistent.')
})

test('viewer renders a WebGL canvas', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: '3D viewer' }).click()
  await expect(page.getByTestId('viewer').locator('canvas')).toBeVisible()
})

test('configurator page shows the build footer', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Configurator' })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toContainText(/^Build \S+$/)
})
