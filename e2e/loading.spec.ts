import { expect, test } from '@playwright/test'

test('the static search page stays within the reading script budget', async ({ page }) => {
  const scripts: Promise<number>[] = []
  page.on('response', response => {
    if (response.request().resourceType() === 'script') {
      scripts.push(response.body().then(body => body.byteLength))
    }
  })

  await page.goto('/es/search/')
  await expect(page.getByRole('searchbox')).toBeVisible()
  const scriptBytes = (await Promise.all(scripts)).reduce((total, size) => total + size, 0)
  expect(scriptBytes).toBeLessThan(12_000)
})

test('search shows a placeholder until the field is interactive', async ({ page }) => {
  const script = /\/assets\/enhanceSearch-[^/]+\.js$/
  const requested = page.waitForRequest(script)
  let releaseSearch!: () => void
  const searchReady = new Promise<void>(resolve => { releaseSearch = resolve })
  await page.route(script, async route => {
    await searchReady
    await route.continue()
  })

  try {
    await page.goto('/es/search/', { waitUntil: 'domcontentloaded' })
    await requested
    await expect(page.getByRole('heading', { name: 'Buscar' })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: 'Cargando la búsqueda' })).toBeAttached()
    await expect(page.getByRole('searchbox')).toBeHidden()
    await expect(page.getByRole('link', { name: 'Necesitas vitamina B12. Puedes obtenerla sin utilizar a los animales.' })).toBeVisible()
  } finally {
    releaseSearch()
  }

  const field = page.getByRole('searchbox')
  await expect(field).toBeVisible()
  await expect(page.getByText('Cargando la búsqueda')).toBeHidden()
  await field.fill('vitamina b12')
  await field.press('ArrowDown')
  await expect(page.getByRole('link', { name: 'Necesitas vitamina B12. Puedes obtenerla sin utilizar a los animales.' })).toBeFocused()

  await field.fill('qqqqq')
  await expect(page.getByRole('status')).toHaveText('Sin resultados')
  await expect(page.locator('.search-results').getByRole('link')).toHaveCount(0)
  await field.clear()
  await expect(page.locator('.search-results').getByRole('link').first()).toHaveAttribute('href', '/es/')
})

test('a slow hero photo shows a placeholder while the page is already readable', async ({ page }) => {
  let releasePhoto!: () => void
  const photoReady = new Promise<void>(resolve => { releasePhoto = resolve })
  await page.route(/\/images\/horizon-.*\.(?:avif|webp)$/, async route => {
    await photoReady
    await route.continue()
  })

  const photo = page.locator('.hero-image')
  try {
    await page.goto('/it/', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(photo).toHaveJSProperty('complete', false)
    await expect(photo).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  } finally {
    releasePhoto()
  }

  await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
})
