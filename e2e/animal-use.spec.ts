import { expect, test } from '@playwright/test'

test('opens the same case in each edition and searches by animal and practice', async ({ page }) => {
  for (const [language, animal, practice, title] of [
    ['en', 'horse', 'bycatch', 'What We Do to Animals'],
    ['it', 'cavallo', 'pesca accidentale', 'Che cosa facciamo agli animali'],
    ['es', 'caballo', 'captura incidental', 'Qué les hacemos a los animales'],
  ]) {
    await page.goto(`/${language}/animal-use/#case-mare-blood`)
    await expect(page.getByRole('heading', { level: 1, name: title })).toHaveCount(1)
    const mare = page.locator('#case-mare-blood')
    await expect(mare).toHaveAttribute('open', '')
    await expect(mare.getByRole('link', { name: /Ísteka/i })).toBeVisible()

    const search = page.getByRole('searchbox')
    await search.fill(animal)
    for (const id of ['mare-blood', 'equestrian-sport', 'working-transport', 'wartime-animals']) {
      await expect(page.locator(`#case-${id} summary`)).toBeVisible()
    }
    await expect(page.locator('#case-beef summary')).toBeHidden()

    await search.fill(practice)
    await expect(page.locator('#case-bycatch summary')).toBeVisible()
    await expect(mare).toBeHidden()
  }
})

test('all case links resolve and open their entry, and the language switch preserves it', async ({ page }) => {
  const casesByLanguage: string[][] = []
  for (const language of ['en', 'it', 'es']) {
    await page.goto(`/${language}/animal-use/`)
    await expect(page.getByRole('searchbox')).toBeVisible()
    const result = await page.locator('.animal-case').evaluateAll(async cases => {
      const wrong: string[] = []
      for (const item of cases) {
        const link = item.querySelector<HTMLAnchorElement>('[data-case-link]')!
        await new Promise<void>(resolve => {
          window.addEventListener('hashchange', () => resolve(), { once: true })
          window.location.hash = link.hash
        })
        if (link.hash !== `#${item.id}` || !item.hasAttribute('open') || item.querySelector('summary') !== document.activeElement) {
          wrong.push(link.hash)
        }
        item.removeAttribute('open')
      }
      return { ids: cases.map(item => item.id), wrong }
    })
    expect(result.ids).toHaveLength(108)
    expect(new Set(result.ids).size).toBe(108)
    expect(result.wrong).toEqual([])
    casesByLanguage.push(result.ids)
  }
  expect(casesByLanguage[1]).toEqual(casesByLanguage[0])
  expect(casesByLanguage[2]).toEqual(casesByLanguage[0])
  await page.getByRole('link', { name: /IT · Italiano/ }).click()
  await expect(page).toHaveURL(/\/it\/animal-use\/#case-introduced-animals$/)
  await expect(page.locator('#case-introduced-animals')).toHaveAttribute('open', '')
})

test('links from home and Understand lead to the catalogue, with working keyboard browsing and copy', async ({ page, context }) => {
  await page.goto('/en/')
  await page.getByRole('link', { name: 'Explore how we use animals' }).click()
  await page.getByRole('link', { name: 'Breeding, ingredients and substances taken from animals' }).click()
  await expect(page).toHaveURL(/#area-body$/)
  const summary = page.locator('#case-bear-bile summary')
  await summary.focus()
  await page.keyboard.press('Enter')
  const entry = page.locator('#case-bear-bile')
  await expect(entry).toHaveAttribute('open', '')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await entry.getByRole('button', { name: 'Copy link to this case' }).click()
  await expect(entry.getByRole('status')).toHaveText('Link copied.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/en\/animal-use\/#case-bear-bile$/)

  await page.goto('/en/understand/#sanctuary')
  await page.getByRole('link', { name: 'Explore how we use animals' }).click()
  const search = page.getByRole('searchbox')
  await search.fill('Bali coffee')
  await expect(page.locator('#case-civet-coffee summary')).toBeVisible()
  await expect(page.locator('#case-bear-bile')).toBeHidden()
  await search.fill('E120')
  await expect(page.locator('#case-carmine summary')).toBeVisible()
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(search).toHaveValue('')
  await expect(search).toBeFocused()
})
