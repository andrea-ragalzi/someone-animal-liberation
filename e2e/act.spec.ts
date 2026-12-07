import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('Act helps a reader find a meal and keep a shopping list across languages', async ({ page }) => {
  await page.goto('/en/act/food/')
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
  await expect(page).toHaveURL('/it/act/food/#shopping')
  await expect(oats).toBeChecked()
  await page.getByText('Lista della spesa da spuntare').click()
  await page.getByRole('button', { name: 'Azzera la lista' }).click()
  await expect(oats).not.toBeChecked()
  await page.reload()
  await expect(oats).not.toBeChecked()
})

test('a first-time reader follows the onboarding and gets back to the full guide', async ({ page }) => {
  await page.goto('/it/act/')
  await page.getByRole('link', { name: 'Ho appena scelto di vivere vegan' }).click()
  await page.getByRole('link', { name: 'Comincia dalla prima spesa' }).click()
  await expect(page).toHaveURL('/it/act/start/first-shop/')
  await expect(page.getByRole('heading', { name: 'La prima spesa' })).toBeVisible()
  await page.getByRole('link', { name: 'Prossimo passaggio' }).click()
  await expect(page).toHaveURL('/it/act/start/nutrition-essentials/')
  await page.getByRole('link', { name: 'Organizza la tua routine di B12' }).click()
  await expect(page.locator('#vitamin-b12')).toBeInViewport()
})

test('scoped search opens an exact ingredient entry and keeps its anchor across languages', async ({ page }) => {
  await page.goto('/es/act/')
  const search = page.getByRole('searchbox', { name: 'Busca en la guía práctica' })
  await search.fill('E 120')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/es\/search\/\?q=E\+120&scope=act$/)
  const results = page.locator('.search-results').getByRole('link')
  await expect(results.first()).toHaveAttribute('href', '/es/act/ingredients/#carmine')
  await page.getByRole('searchbox').press('ArrowDown')
  await expect(results.first()).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('details:has(#carmine)')).toHaveAttribute('open', '')
  await page.getByRole('link', { name: /IT · Italiano/ }).click()
  await expect(page).toHaveURL('/it/act/ingredients/#carmine')
  await expect(page.locator('details:has(#carmine)')).toHaveAttribute('open', '')
  await page.getByRole('searchbox', { name: 'Filtra per nome o additivo E' }).fill('E 120')
  await expect(page.locator('[data-reference]:visible')).toHaveCount(1)
})

test('Act’s guide and reference controls are accessible at the active viewport', async ({ page }) => {
  for (const route of ['/es/act/start/', '/en/act/food/', '/it/act/ingredients/#carmine', '/es/act/brands/', '/it/act/certifications/']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    if (route.includes('/ingredients/')) await page.locator('.act-reference-options > summary').click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
    const result = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(result.violations, route).toEqual([])
  }
})
