import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('a new vegan in Spain plans a shop, checks B12, and finds Spanish-language support', async ({ page }) => {
  await page.goto('/es/act/')
  await page.getByRole('link', { name: 'Empieza la guía', exact: true }).click()
  await expect(page.getByRole('heading', { name: '¿Qué puedo hacer hoy?' })).toBeVisible()
  await page.getByRole('link', { name: 'Lo básico de nutrición', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Lo básico de nutrición' })).toBeVisible()
  await page.getByRole('link', { name: 'Consulta las pautas sobre B12' }).click()
  await expect(page.locator('#vitamin-b12')).toBeInViewport()
  await page.goto('/es/act/resources/?country=ES&lang=es&category=start&type=support')
  await expect(page.locator('#veganuary-support')).toBeVisible()
  await expect(page.locator('#challenge-22 a').first()).toHaveAttribute('href', 'https://desafio22.com/')
  await expect(page.locator('#vegan-mentor')).toBeHidden()
})

test('Act search finds a specialist ingredient tool and retains the resource anchor across translations', async ({ page }) => {
  await page.goto('/es/act/')
  const search = page.getByRole('searchbox', { name: 'Encuentra lo que necesitas' })
  await search.fill('¿E 120 es vegano?')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/es\/act\/resources\/\?q=/)
  const results = page.locator('[data-resource-list]')
  await expect(results.locator('li:visible').first().getByRole('heading')).toHaveText('Comprueba un ingrediente')
  await page.getByRole('searchbox').press('ArrowDown')
  await expect(results.getByRole('link', { name: /Abre Double Check Vegan/ })).toBeFocused()
  await page.goto('/es/act/resources/#double-check-vegan')
  await page.getByRole('link', { name: /IT · Italiano/ }).click()
  await expect(page).toHaveURL('/it/act/resources/#double-check-vegan')
  await expect(page.locator('#double-check-vegan')).toBeInViewport()
  await page.locator('#double-check-vegan summary').click()
  await expect(page.locator('#double-check-vegan .resource-limitation')).toContainText('coadiuvanti')
  await expect(page.locator('#double-check-vegan details time')).toBeVisible()
})

test('an English speaker in Japan and a Portuguese speaker in Brazil can find local and global tools', async ({ page }) => {
  await page.goto('/en/act/resources/?q=vegan+food+in+Japan&country=JP&lang=en')
  await expect(page.locator('#japan-labels')).toBeVisible()
  await page.goto('/es/act/resources/?country=BR')
  await expect(page.locator('#happycow')).toBeVisible()
  await page.getByLabel('Idioma del recurso').selectOption('pt')
  await expect(page.locator('#svb')).toBeVisible()
  await expect(page.locator('#happycow')).toBeHidden()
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
    await expect(page.locator('.resource-provider').getByText(name, { exact: true })).toBeVisible()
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
    ['/en/act/start/#first-shop', '/en/act/start/first-shop/'],
    ['/en/act/start/materials/', '/en/act/start/beyond-shopping/'],
    ['/en/act/travel/', '/en/act/leisure/#travel'],
  ]) {
    await page.goto(old)
    await expect(page).toHaveURL(replacement)
  }
})

test('Act hub, filters, comparisons and guidance pass automated accessibility checks', async ({ page }) => {
  for (const route of ['/es/act/', '/es/act/start/', '/es/act/start/support/', '/en/act/food/', '/it/act/resources/#resource-filters', '/it/act/certifications/']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    if (route.includes('/resources/')) await expect(page.getByRole('searchbox')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
    const result = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(result.violations, route).toEqual([])
  }
})
