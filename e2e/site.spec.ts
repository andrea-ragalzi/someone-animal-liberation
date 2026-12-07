import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('readers can follow the guide from the opening through the practical list', async ({ page, baseURL }) => {
  const issues: string[] = []
  page.on('pageerror', error => issues.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(`${baseURL}/`) && !request.url().startsWith('data:')) issues.push(request.url())
  })
  await page.goto('/it/')
  await expect(page.getByRole('heading', { level: 1, name: 'Someone. Non ci appartengono.' })).toBeVisible()
  await expect(page.locator('.hero-image')).toBeInViewport()
  await page.locator('#journeys').getByRole('link', { name: /Non sono vegan/ }).click()
  await expect(page).toHaveURL(/\/it\/understand\/$/)
  await expect(page.getByRole('heading', { name: 'La loro vita appartiene a loro' })).toBeVisible()
  await expect(page.locator('main form, main input, main [role=radio]')).toHaveCount(0)
  await page.locator('#decision + .prose').getByRole('link', { name: 'Agire — Vivi vegan' }).click()
  await expect(page).toHaveURL(/\/it\/act\/$/)
  await page.getByRole('link', { name: 'Ho appena scelto di vivere vegan' }).click()
  await page.getByRole('link', { name: 'Comincia dalla prima spesa' }).click()
  await page.getByRole('link', { name: 'Apri la lista della spesa' }).click()
  await page.getByText('Lista della spesa da spuntare').click()
  await expect(page.getByRole('checkbox', { name: 'Fiocchi d’avena' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Percorso di navigazione' }).getByRole('link', { name: 'Agire' }).click()
  await page.locator('.next-step a').click()
  await expect(page).toHaveURL('/it/defend/')
  await expect(page.locator('#solidarity')).toBeVisible()
  await page.locator('#activist-tools + .prose').getByRole('link').click()
  await expect(page.getByText('Dialogo d’esempio.', { exact: true })).toBeVisible()
  const mainNavigation = page.getByRole('navigation', { name: 'Navigazione principale' })
  await mainNavigation.getByRole('link', { name: 'Domande frequenti' }).click()
  await expect(page.getByRole('heading', { name: 'Compro solo da allevamenti locali.' })).toBeVisible()
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await page.getByRole('link', { name: 'Considera il caso della gallina del contadino', exact: true }).click()
  await expect(page).toHaveURL(/\/it\/understand\/#happy-hen$/)
  await expect(page.locator('#happy-hen')).toBeInViewport()
  await expect(page.getByRole('link', { name: 'ES · Español' })).toHaveAttribute('href', '/es/understand/#happy-hen')
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
  expect(issues).toEqual([])
})

test('static reading pages load only the small navigation script', async ({ page }) => {
  const scriptSizes: Promise<number>[] = []
  page.on('response', response => {
    if (response.request().resourceType() === 'script') {
      scriptSizes.push(response.body().then(body => body.byteLength))
    }
  })
  await page.goto('/en/understand/#happy-hen')
  await expect(page.getByRole('link', { name: 'IT · Italiano' })).toHaveAttribute('href', '/it/understand/#happy-hen')
  const bytes = (await Promise.all(scriptSizes)).reduce((total, size) => total + size, 0)
  expect(bytes).toBeLessThan(12_000)
})

test('localized search works with the keyboard and opens a real section', async ({ page }) => {
  await page.goto('/es/search/')
  const search = page.getByRole('searchbox')
  await search.fill('vitamina b12')
  await search.press('ArrowDown')
  await expect(page.getByRole('link', { name: 'Necesitas vitamina B12. Puedes obtenerla sin utilizar a los animales.' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/es\/act\/nutrition\/#vitamin-b12$/)
  await page.reload()
  await expect(page.locator('#vitamin-b12')).toBeInViewport()
})

test('keyboard users can skip the header and follow a citation to its full reference', async ({ page }) => {
  await page.goto('/en/understand/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const dairy = page.locator('#dairy + .prose')
  const citation = dairy.getByRole('link', { name: /Source 3, EFSA, Welfare of calves/ }).first()
  await citation.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/en\/resources\/#calves$/)
  await expect(page.getByRole('link', { name: 'EFSA, Welfare of calves, 2023' })).toHaveAttribute('href', /https:\/\/efsa\.onlinelibrary\.wiley\.com\/.+7896$/)
})

for (const language of ['en', 'it', 'es']) {
  test(`primary screens fit the viewport and pass automated accessibility checks in ${language}`, async ({ page }) => {
    for (const route of ['', 'understand/', 'act/', 'defend/', 'tools/', 'directory/', 'faq/', 'watch/', 'companions/', 'about/', 'resources/', 'credits/', 'search/']) {
      const url = `/${language}/${route}`
      await page.goto(url)
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      const levels = await page.locator('main :is(h1,h2,h3,h4,h5,h6)').evaluateAll(headings =>
        headings.map(heading => Number(heading.tagName.slice(1))))
      expect(levels[0]).toBe(1)
      expect(levels.every((level, index) => !index || level <= levels[index - 1] + 1)).toBe(true)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(page.viewportSize()!.width)
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(result.violations, url).toEqual([])
    }
  })
}

test('unknown content shows a localized 404 and the real home link', async ({ page }) => {
  await page.goto('/es/understand/missing/')
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/es/')
})

test('old shared sections and references are reachable on static hosting without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto('/es/understand/speciesism/')
    await expect(page).toHaveURL(/\/es\/understand\/#speciesism$/)
    await expect(page.locator('#speciesism')).toBeInViewport()
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
    await expect(page.locator('link[hreflang="it"]')).toHaveAttribute('href', /\/it\/understand\/$/)
    await page.goto('/it/objections/crop-deaths/')
    await expect(page).toHaveURL(/\/it\/faq\/#crop-deaths$/)
    await expect(page.locator('#crop-deaths')).toBeInViewport()
    await page.goto('/en/resources/veganism/')
    await expect(page).toHaveURL(/\/en\/resources\/#veganism$/)
    await expect(page.getByRole('link', { name: 'The Vegan Society, Definition of veganism' })).toBeVisible()
    await page.goto('/en/simulator/vegetarian/')
    await expect(page).toHaveURL(/\/en\/tools\/#conversations$/)
    await expect(page.getByRole('heading', { name: 'How to have an outreach conversation' })).toBeInViewport()
  } finally { await page.close() }
})

test('the media library works without scripts and names the language before the external link', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto('/it/')
    await page.getByRole('link', { name: 'Esplora inchieste e dialoghi di sensibilizzazione' }).click()
    await expect(page).toHaveURL(/\/it\/watch\/$/)
    await expect(page.locator('.page-watch h3').first()).toHaveAttribute('id', 'italy')
    const card = page.getByRole('region', { name: 'Dominion' })
    await expect(card.locator('p').first()).toContainText('Audio originale in inglese')
    await expect(card.locator('p').first()).toContainText('immagini esplicite')
    const italian = card.getByRole('link', { name: 'Guarda la versione doppiata in italiano' })
    await expect(italian).toHaveAttribute('href', 'https://vimeo.com/293741698')
    await italian.focus()
    await expect(italian).toBeFocused()
    await expect(page.locator('video, audio, iframe')).toHaveCount(0)
    await page.goto('/es/watch/#dominion')
    await expect(page.locator('#dominion')).toBeInViewport()
    await expect(page.getByRole('link', { name: /versión doblada al español/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=QlaiMB3dobA')
  } finally { await page.close() }
})

test('the media fragment follows a language switch', async ({ page }) => {
  await page.goto('/en/watch/#outreach')
  await page.getByRole('link', { name: 'IT · Italiano' }).click()
  await expect(page).toHaveURL(/\/it\/watch\/#outreach$/)
  await expect(page.getByRole('heading', { name: 'Come si parla in strada' })).toBeInViewport()
})
