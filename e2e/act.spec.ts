import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('a new vegan in Spain plans a shop, checks B12, and finds Spanish-language support', async ({ page }) => {
  await page.goto('/es/act/')
  await page.getByRole('link', { name: 'Empieza aquí', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Tu primera compra' })).toBeVisible()
  await page.getByRole('link', { name: 'Organiza tu rutina de B12' }).click()
  await expect(page.locator('#vitamin-b12')).toBeInViewport()
  await page.goto('/es/act/resources/?country=ES&lang=es&category=start')
  await expect(page.getByRole('heading', { name: 'Veganuary en español', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Challenge 22', exact: true })).toBeHidden()
})

test('Act search finds a specialist ingredient tool and retains the resource anchor across translations', async ({ page }) => {
  await page.goto('/es/act/')
  const search = page.getByRole('searchbox', { name: 'Encuentra lo que necesitas' })
  await search.fill('¿E 120 es vegano?')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/es\/act\/resources\/\?q=/)
  const results = page.locator('[data-resource-list]')
  await expect(results.locator('li:visible').first().getByRole('heading')).toHaveText('Double Check Vegan')
  await page.getByRole('searchbox').press('ArrowDown')
  await expect(results.getByRole('link', { name: /Sitio externo · Double Check Vegan/ })).toBeFocused()
  await page.goto('/es/act/resources/#double-check-vegan')
  await page.getByRole('link', { name: /IT · Italiano/ }).click()
  await expect(page).toHaveURL('/it/act/resources/#double-check-vegan')
  await expect(page.locator('#double-check-vegan')).toBeInViewport()
  await page.locator('#double-check-vegan summary').click()
  await expect(page.locator('#double-check-vegan details')).toContainText('coadiuvanti')
})

test('an English speaker in Japan and a Portuguese speaker in Brazil can find local and global tools', async ({ page }) => {
  await page.goto('/en/act/resources/?q=vegan+food+in+Japan&country=JP&lang=en')
  await expect(page.getByRole('heading', { name: 'Is it Vegan? (Japan)', exact: true })).toBeVisible()
  await page.goto('/es/act/resources/?country=BR')
  await expect(page.getByRole('heading', { name: 'HappyCow', exact: true })).toBeVisible()
  await page.getByLabel('Idioma del recurso').selectOption('pt')
  await expect(page.getByRole('heading', { name: 'SVB Selo Vegano', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'HappyCow', exact: true })).toBeHidden()
  await page.reload()
  await expect(page.getByRole('combobox', { name: 'País', exact: true })).toHaveValue('BR')
  await expect(page.getByLabel('Idioma del recurso')).toHaveValue('pt')
})

test('readers find affordable recipes, fully vegan cosmetics, travel guidance and certification scope', async ({ page }) => {
  for (const [q, name] of [
    ['affordable vegan recipes', 'Plant-Based on a Budget'],
    ['fully vegan cosmetics', 'PETA Beauty Without Bunnies'],
    ['non-lethal pest control', 'Humane World for Animals'],
    ['animal-friendly tourism', 'FAADA – Turismo Responsable'],
    ['vegan Christmas', 'Begin Vegan Begun'],
  ]) {
    await page.goto('/en/act/resources/?q=' + encodeURIComponent(q))
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
  }
  await page.goto('/en/act/certifications/#leaping-bunny')
  await expect(page.locator('#leaping-bunny')).toContainText('Animal ingredients are allowed')
  await expect(page.locator('#leaping-bunny').getByRole('link', { name: /Official criteria/ })).toBeVisible()
})

test('retired links reach useful replacements', async ({ page }) => {
  for (const [old, replacement] of [
    ['/it/act/#recipes', '/it/act/food/#specialised'],
    ['/en/act/food/#swaps', '/en/act/food/#meals'],
    ['/es/act/ingredients/#carmine', '/es/act/resources/#double-check-vegan'],
    ['/en/act/start/first-shop/', '/en/act/start/#first-shop'],
    ['/en/act/travel/', '/en/act/leisure/#travel'],
  ]) {
    await page.goto(old)
    await expect(page).toHaveURL(replacement)
  }
})

test('Act hub, filters, comparisons and guidance pass automated accessibility checks', async ({ page }) => {
  for (const route of ['/es/act/', '/es/act/start/', '/en/act/food/', '/it/act/resources/#resource-filters', '/it/act/certifications/']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    if (route.includes('/resources/')) await expect(page.getByRole('searchbox')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
    const result = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(result.violations, route).toEqual([])
  }
})
