import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('readers can follow the guide from the opening through the practical list', async ({ page, baseURL }) => {
  const issues: string[] = []
  page.on('pageerror', error => issues.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(`${baseURL}/`) && !request.url().startsWith('data:')) issues.push(request.url())
  })
  await page.goto('/it/')
  await expect(page.getByRole('heading', { level: 1, name: 'La libertà non è un privilegio umano.' })).toBeVisible()
  await expect(page.locator('.hero-image')).toBeInViewport()
  await expect(page.locator('.hero-image')).toHaveAttribute('src', /\/images\/horizon-/)
  await expect(page.locator('.hero-image')).not.toHaveAttribute('loading', 'lazy')
  await page.locator('#journeys').getByRole('link', { name: /Ti incuriosisce il veganismo/ }).click()
  await expect(page).toHaveURL(/\/it\/understand\/$/)
  await expect(page.getByRole('heading', { name: 'La loro vita appartiene a loro' })).toBeVisible()
  await expect(page.locator('main form, main input, main [role=radio]')).toHaveCount(0)
  await page.locator('#decision + .prose').getByRole('link', { name: 'Agire — Vivi vegan' }).click()
  await expect(page).toHaveURL(/\/it\/act\/$/)
  await page.getByRole('link', { name: 'Inizia la guida', exact: true }).click()
  await page.getByRole('link', { name: 'La prima spesa e i primi pasti', exact: true }).click()
  await page.getByRole('link', { name: 'Organizza la spesa', exact: true }).click()
  await expect(page.locator('#shopping')).toBeInViewport()
  await page.getByRole('navigation', { name: 'Percorso di navigazione' }).getByRole('link', { name: 'Agire' }).click()
  await page.locator('.next-step a').click()
  await expect(page).toHaveURL('/it/defend/')
  await expect(page.locator('#solidarity')).toBeVisible()
  await page.locator('#activist-tools + .prose').getByRole('link').click()
  await expect(page.getByText('Dialogo d’esempio.', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'domande frequenti', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Compro solo da allevamenti locali.' })).toBeVisible()
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await page.getByRole('link', { name: 'Considera il caso della gallina del contadino', exact: true }).click()
  await expect(page).toHaveURL(/\/it\/understand\/#happy-hen$/)
  await expect(page.locator('#happy-hen')).toBeInViewport()
  await expect(page.getByRole('link', { name: 'ES · Español' })).toHaveAttribute('href', '/es/understand/#happy-hen')
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
  expect(issues).toEqual([])
})

test('the Italian introduction loads its video only after activation', async ({ page, baseURL }) => {
  const externalRequests: string[] = []
  page.on('request', request => {
    if (!request.url().startsWith(`${baseURL}/`) && !request.url().startsWith('data:')) externalRequests.push(request.url())
  })
  await page.route('https://iframe.mediadelivery.net/**', route => route.abort())
  await page.goto('/it/')
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(externalRequests).toEqual([])
  const figure = page.getByRole('figure', { name: '3 Minute Movie · We The Free' })
  const film = page.getByRole('region', { name: 'Cosa succede davvero negli allevamenti?' })
  await expect(page.locator('.hero + .film')).toBeVisible()
  await expect(film.getByRole('figure', { name: '3 Minute Movie · We The Free' })).toBeVisible()
  await expect(page.locator('.hero').getByRole('img', { name: /bovini/i })).toBeVisible()
  await expect(page.locator('.film + .home-paths #journeys')).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'A che punto sei del tuo percorso?' })).toBeVisible()
  const cover = figure.getByRole('img', { name: /pecore/i })
  await expect(cover).toHaveAttribute('loading', 'lazy')
  // The warning precedes the preview in reading order, and is visible without any interaction.
  const warning = film.getByText(/filmati espliciti/i)
  await expect(warning).toBeVisible()
  expect(await warning.evaluate((note, preview) => !!(note.compareDocumentPosition(preview!) & Node.DOCUMENT_POSITION_FOLLOWING),
    await figure.elementHandle())).toBe(true)
  const next = film.getByRole('link', { name: 'Scopri perché la loro vita appartiene a loro' })
  await expect(next).toBeHidden()
  const fallback = page.getByRole('link', { name: 'Guarda su 3minutes.wtf' })
  await expect(fallback).toBeVisible()
  await expect(fallback).toHaveAttribute('href', 'https://3minutes.wtf/it')

  const routesTop = () => page.locator('#journeys').evaluate(element => element.getBoundingClientRect().top + scrollY)
  await page.evaluate(() => document.fonts.ready)
  const before = await routesTop()
  const play = page.getByRole('button', { name: 'Guarda il film · 3:42' })
  await play.scrollIntoViewIfNeeded()
  await expect(play).toBeInViewport()
  await expect(page.locator('.intro-video-icon')).toBeVisible()
  await expect(play).toHaveAccessibleDescription(/filmati espliciti/i)
  await play.press('Enter')
  const iframe = page.locator('iframe[title="3 Minute Movie · We The Free"]')
  // One activation is enough: the player is asked to start, and the browser decides whether it may.
  const embed = 'https://iframe.mediadelivery.net/embed/245757/d96075d9-1180-4224-a1b6-d1f3db37f42b?autoplay=true&preload=true&responsive=true'
  await expect(iframe).toHaveAttribute('src', embed)
  await expect(iframe).toHaveAttribute('allow', /autoplay/)
  await expect(iframe).toBeFocused()
  expect(await routesTop()).toBeCloseTo(before, 0)
  await expect(fallback).toBeVisible()
  await expect(play).toBeHidden()
  await expect(next).toBeVisible()
  await expect(next).toHaveAttribute('href', '/it/understand/')
  await expect.poll(() => externalRequests).toEqual([embed])
  await page.goto('/it/understand/')
  await expect(figure).toHaveCount(0)
})

test('the hero offers the film first, with its warning, and starts it in one step', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 640 })
  await page.route('https://iframe.mediadelivery.net/**', route => route.abort())
  await page.goto('/en/')
  const hero = page.locator('.hero')
  await expect(hero.getByRole('heading', { level: 1, name: 'Freedom is not a human privilege.' })).toBeVisible()
  await expect(hero.getByText('Discover why animals do not belong to us, how to live without exploiting them, and how to defend their freedom.')).toBeVisible()
  await expect(page.locator('.hero-image')).toHaveAttribute('src', /\/images\/horizon-/)
  const start = hero.getByRole('link', { name: 'Watch the film · 3:42' })
  const warning = hero.getByText('Contains graphic footage of animals on farms.')
  const explore = hero.getByRole('link', { name: 'Explore the guide' })
  // The primary action, its warning and the secondary action all fit above the phone navigation bar.
  const visibleBottom = await page.locator('.primary-nav').evaluate(nav =>
    getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight)
  for (const element of [start, warning, explore]) {
    await expect(element).toBeVisible()
    const box = (await element.boundingBox())!
    expect(box.y + box.height).toBeLessThanOrEqual(visibleBottom)
  }
  await expect(start).toHaveAccessibleDescription('Contains graphic footage of animals on farms.')
  await expect(start).toHaveAttribute('href', '#film')
  await expect(page.locator('iframe')).toHaveCount(0)
  await expect(page.locator('[data-video-play]')).toBeVisible()
  await start.click()
  const iframe = page.locator('.intro-video iframe')
  await expect(iframe).toHaveAttribute('src', /autoplay=true/)
  await expect(iframe).toBeFocused()
  await expect(iframe).toBeInViewport()
  await expect(page).toHaveURL(/\/en\/$/)
  await expect(page.locator('[data-video-next]')).toBeVisible()
  await expect(page.locator('.intro-video iframe')).toHaveCount(1)
})

test.describe('the video fallback without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the Italian introduction links to the original video', async ({ page }) => {
    await page.route('https://3minutes.wtf/it', route => route.fulfill({ body: '3 Minute Movie' }))
    await page.goto('/it/')
    await expect(page.locator('iframe')).toHaveCount(0)
    const play = page.locator('button').filter({ hasText: 'Guarda il film' })
    await expect(play).toHaveAttribute('hidden', '')
    await expect(play).toBeHidden()
    await expect(page.locator('.intro-video-icon')).toBeHidden()
    await expect(page.locator('.hero-image')).toBeVisible()
    await expect(page.locator('.hero').getByText(/filmati espliciti/i)).toBeVisible()
    await page.locator('.hero').getByRole('link', { name: 'Guarda il film · 3:42' }).click()
    await expect(page).toHaveURL(/\/it\/#film$/)
    await expect(page.getByRole('link', { name: 'Guarda su 3minutes.wtf' })).toBeInViewport()
    await page.getByRole('link', { name: 'Guarda su 3minutes.wtf' }).click()
    await expect(page).toHaveURL('https://3minutes.wtf/it')
  })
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
    for (const route of ['', 'understand/', 'act/', 'defend/', 'connect/', 'tools/', 'directory/', 'faq/', 'watch/', 'companions/', 'about/', 'privacy/', 'act/start/', 'resources/', 'credits/', 'search/']) {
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
