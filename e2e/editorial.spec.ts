import { expect, test } from '@playwright/test'

test('a shared dairy chapter opens at the same section across languages', async ({ page }) => {
  await page.goto('/it/understand/dairy/')
  await expect(page).toHaveURL(/\/it\/understand\/#dairy$/)
  await expect(page.getByRole('heading', { name: 'Il latte comincia da una nascita' })).toBeInViewport()
  await page.getByRole('link', { name: 'EN · English' }).click()
  await expect(page).toHaveURL(/\/en\/understand\/#dairy$/)
  await expect(page.getByRole('heading', { name: 'Milk begins with a birth' })).toBeInViewport()
  await page.getByRole('link', { name: 'ES · Español' }).click()
  await expect(page).toHaveURL(/\/es\/understand\/#dairy$/)
  await expect(page.getByRole('heading', { name: 'La leche empieza con un nacimiento' })).toBeInViewport()

  const mobileIndex = page.locator('summary').filter({ hasText: 'En esta página' })
  if (await mobileIndex.isVisible()) {
    await mobileIndex.focus()
    await page.keyboard.press('Enter')
  }
  const index = page.getByRole('navigation', { name: 'En esta página' })
  const eggs = index.getByRole('link', { name: 'El huevo y la gallina que lo pone' })
  await eggs.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/es\/understand\/#eggs$/)
  await expect(page.getByRole('heading', { name: 'El huevo y la gallina que lo pone' })).toBeFocused()
})

test('Act meals are readable and optional nutrition detail and graphic evidence can be revealed without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto('/en/act/#recipes')
    await page.locator('#recipes a').click()
    await expect(page.getByRole('heading', { name: 'Chickpea wrap' })).toBeVisible()
    await expect(page.getByLabel('Maximum time')).toBeHidden()
    await page.goto('/en/act/nutrition/')
    const detail = page.locator('#nutrients + .prose')
    await expect(detail).toBeHidden()
    await page.locator('summary').filter({ hasText: 'Other nutrients and individual needs' }).focus()
    await page.keyboard.press('Enter')
    await expect(detail).toBeVisible()

    await page.goto('/en/understand/#eggs')
    const warning = page.getByText('Graphic photograph of an injured hen', { exact: true })
    const photo = page.getByRole('img', { name: /clouded, swollen eye/ })
    await expect(warning).toBeVisible()
    await expect(photo).toHaveCount(0)
    await warning.focus()
    await page.keyboard.press('Enter')
    await expect(photo).toBeVisible()
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await page.goto('/en/credits/')
    await expect(photo).toHaveCount(0)
  } finally { await page.close() }
})
