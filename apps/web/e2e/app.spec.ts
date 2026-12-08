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
