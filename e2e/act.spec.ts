import { expect, test } from '@playwright/test'

test('Act helps a reader find a meal and keep a shopping list across languages', async ({ page }) => {
  await page.goto('/en/act/')
  await page.getByLabel('Maximum time').selectOption('5')
  await page.getByLabel('Ingredient').fill('chickpeas')
  await expect(page.locator('.act-recipe:visible')).toHaveCount(1)
  await expect(page.locator('.act-recipe:visible')).toContainText('Chickpea wrap')
  await page.getByLabel('Ingredient').fill('zzzz')
  await expect(page.locator('.act-recipe:visible')).toHaveCount(0)

  await page.getByRole('searchbox', { name: 'Find a replacement' }).fill('wool')
  await expect(page.locator('.act-swaps > div:visible')).toHaveCount(1)
  await expect(page.locator('.act-swaps > div:visible')).toContainText('Cotton')

  const oats = page.locator('[data-grocery="oats"]')
  await page.getByText('Optional shopping checklist').click()
  await oats.check()
  await page.reload()
  await expect(oats).toBeChecked()
  await page.goto('/it/act/#groceries')
  await expect(oats).toBeChecked()
  await page.getByText('Lista della spesa da spuntare').click()
  await page.getByRole('button', { name: 'Azzera la lista' }).click()
  await expect(oats).not.toBeChecked()
  await page.reload()
  await expect(oats).not.toBeChecked()
})
