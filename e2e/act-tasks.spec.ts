import { expect, test } from '@playwright/test'

// Realistic tasks from the Act brief, run against the production build in every project (desktop, tablet, phone).

test('Task B: an experienced vegan reaches specialist tools without entering the guide', async ({ page }) => {
  await page.goto('/en/act/')
  const tools = page.getByRole('region', { name: 'Quick tools' })
  await expect(tools.getByRole('link', { name: /Check an ingredient/ })).toHaveAttribute('href', 'https://doublecheckvegan.com/')
  await expect(tools.getByRole('link', { name: /fully vegan shoes/ })).toHaveAttribute('href', 'https://veganfashionrepository.com/vegan-fashion-brands/')
  await tools.getByRole('link', { name: /Vegan or cruelty-free/ }).click()
  await expect(page).toHaveURL('/en/act/certifications/')
  await expect(page.getByRole('region', { name: 'Vegan or cruelty-free?' })).toBeVisible()
})

test('Task C: a Spanish-interface visitor in Argentina or Japan keeps worldwide tools and chooses resource language separately', async ({ page }) => {
  await page.goto('/es/act/')
  const search = page.getByRole('searchbox', { name: 'Encuentra lo que necesitas' })
  await search.fill('productos veganos en Argentina')
  await search.press('Enter')
  await expect(page.getByText('Lugar en la búsqueda: Argentina')).toBeVisible()
  // Location-only queries list everything for the place: national resources first, worldwide tools kept.
  await expect(page.locator('#argentina-vegan-attribute')).toBeVisible()
  await expect(page.locator('#double-check-vegan')).toBeVisible()
  await page.goto('/es/act/resources/?country=JP')
  await expect(page.locator('#japan-labels')).toBeVisible()
  await expect(page.locator('#happycow')).toBeVisible()
  await page.getByLabel('Idioma del recurso').selectOption('en')
  await expect(page.locator('#japan-labels')).toBeVisible()
  await expect(page.locator('#veganuary-es')).toBeHidden()
})

test('Task C: interface language orders, never hides, resources in other languages', async ({ page }) => {
  await page.goto('/es/act/start/nutrition-essentials/')
  const tools = page.getByRole('region', { name: 'Herramientas para este paso' })
  await expect(tools.getByRole('link')).not.toHaveCount(0)
  await expect(tools).toContainText(/inglés/i)
  await page.goto('/it/act/start/support/')
  const first = page.locator('.act-support section').nth(1).locator('li').first()
  await expect(first).toHaveAttribute('id', 'support-vegan-discovery-tour')
  await expect(page.locator('#support-vegan-mentor')).toBeVisible()
})

test('Task E: from vegan versus cruelty-free to the official directory', async ({ page }) => {
  await page.goto('/es/act/')
  await page.getByRole('region', { name: 'Herramientas rápidas' }).getByRole('link', { name: /¿Vegano o cruelty-free\?/ }).click()
  await expect(page.getByRole('region', { name: '¿Vegano o cruelty-free?' })).toContainText('¿Se ha probado en animales?')
  await page.locator('.act-table-wide:visible, .act-comparison-cards:visible').getByRole('link', { name: 'The Vegan Society Vegan Trademark' }).click()
  await expect(page.locator('#vegan-trademark').getByRole('link', { name: /Directorio oficial/ })).toHaveAttribute('href', /vegansociety\.com/)
})

test('the three editions publish the same guide, steps and visuals', async ({ page }) => {
  const shape = async (language: string) => {
    await page.goto(`/${language}/act/start/labels/`)
    return {
      steps: await page.locator('[data-step-link]').evaluateAll(links => links.map(link => link.getAttribute('data-step-link'))),
      marks: await page.locator('.act-package mark').count(),
      packages: await page.locator('.act-package').count(),
      resources: await page.locator('.act-step-resources li').count(),
    }
  }
  const english = await shape('en')
  expect(english.steps).toHaveLength(8)
  expect(await shape('it')).toEqual(english)
  expect(await shape('es')).toEqual(english)
})

test('Task F: Act pages fit small screens with reachable controls', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'Phone layout')
  await page.setViewportSize({ width: 320, height: 640 })
  for (const route of ['es/act/', 'it/act/start/', 'en/act/start/first-shop/', 'es/act/start/labels/', 'it/act/start/beyond-shopping/', 'en/act/start/non-vegan-world/', 'es/act/start/support/', 'it/act/start/keep-going/', 'en/act/certifications/', 'es/act/resources/']) {
    await page.goto('/' + route)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(320)
    for (const control of await page.locator('main :is(.button, .act-link, .act-help-link, summary, select, .act-step-list a)').all()) {
      if (!(await control.isVisible())) continue
      expect((await control.boundingBox())!.height, `${route} ${await control.textContent()}`).toBeGreaterThanOrEqual(44)
    }
  }
})
