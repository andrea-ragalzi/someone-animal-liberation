import { expect, test } from '@playwright/test'

const actions: Record<string, { heading: string; hero: string; region: string; links: Record<string, string> }> = {
  en: { heading: 'Find a group near you', hero: 'Find a group, campaign or sanctuary', region: 'Search your region', links: {
    'Animal Rights Map': 'https://animalrightsmap.org/', 'Vegan Activism': 'https://veganactivism.org/', Flockwork: 'https://flockwork.org/' } },
  it: { heading: 'Trova un gruppo vicino a te', hero: 'Trova un gruppo, una campagna o un santuario', region: 'Cerca nella tua regione', links: {
    'Animal Rights Map': 'https://animalrightsmap.org/', 'Vegan Activism': 'https://veganactivism.org/', Flockwork: 'https://flockwork.org/' } },
  es: { heading: 'Encuentra un grupo cerca de ti', hero: 'Encuentra un grupo, una campaña o un santuario', region: 'Busca en tu región', links: {
    'Animal Rights Map': 'https://animalrightsmap.org/', 'Vegan Activism': 'https://veganactivism.org/', Flockwork: 'https://flockwork.org/' } },
}
const regionLinks = ['https://africafarmedanimals.info/', 'https://latingroupforanimals.org/integrantes/', 'https://activism.wtf/countries',
  'https://www.asiaforanimals.com/network-directory', 'https://arab.org/directory/activity/animal-welfare/',
  'https://www.eurogroupforanimals.org/who-we-are/our-members', 'https://www.allianceforanimals.org.au/networks', 'https://www.tpiaaa.org/members']

for (const [language, copy] of Object.entries(actions)) {
  test(`Defend opens with four actions and regional directories in ${language}`, async ({ page }) => {
    await page.goto(`/${language}/defend/`)
    await page.getByRole('link', { name: copy.hero, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/${language}/defend/#find-groups$`))
    const start = page.locator('#find-groups')
    await expect(start.locator('.finder-actions > li h3')).toHaveCount(4)
    await expect(start.getByRole('heading', { name: copy.heading })).toBeVisible()
    for (const [name, url] of Object.entries(copy.links)) await expect(start.getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute('href', url)
    for (const url of ['https://activism.wtf/countries', 'https://cubeoftruth.com/en/chapters', 'https://ourplanettheirstoo.org/sanctuaries/', 'https://sanctuaryfederation.org/find-a-sanctuary/']) {
      await expect(start.locator(`.finder-actions a[href="${url}"]`)).toHaveCount(1)
    }
    const regions = start.locator('.finder-regions')
    await expect(regions.getByRole('heading', { name: copy.region })).toBeVisible()
    await expect(regions.locator('dt')).toHaveCount(7)
    for (const url of regionLinks) await expect(regions.locator(`a[href="${url}"]`).first()).toBeVisible()
    // The opening has no filters, listings or script-only controls.
    await expect(start.locator('form, select, [data-directory-listing]')).toHaveCount(0)
  })
}

for (const language of ['en', 'it', 'es']) {
  test(`Community links the same international platforms in ${language}, with a remote path when nothing is near`, async ({ page }) => {
    await page.goto(`/${language}/connect/`)
    const article = page.locator('article')
    // Direct services are prerendered in the text or in the library's guided path and picks.
    for (const url of ['https://www.meetup.com/topics/vegan/', 'https://vgn.me/', 'https://www.happycow.net/forum',
      'https://www.happycow.net/ambassadors', 'https://www.happycow.net/events', 'https://www.veggly.net/']) {
      await expect(article.locator(`a[href="${url}"]`)).toHaveCount(1)
    }
    // No link points to the retired Meetup address or to parked domains.
    await expect(article.locator('a[href="https://www.meetup.com/topics/vegan"], a[href*="volentia"], a[href*="veganchatroom"]')).toHaveCount(0)
    await article.locator(`a[href="/${language}/defend/#volunteer-remotely"]`).click()
    await expect(page).toHaveURL(new RegExp(`/${language}/defend/#volunteer-remotely$`))
    await expect(page.locator('#volunteer-remotely')).toBeInViewport()
  })

  test(`Defend names the remote path in its first action in ${language}`, async ({ page }) => {
    await page.goto(`/${language}/defend/`)
    await expect(page.locator('#find-local-group').locator('xpath=..').locator('.finder-after a')).toHaveAttribute('href', '#volunteer-remotely')
  })
}

test('Defend chapters point to the matching action', async ({ page }) => {
  await page.goto('/en/defend/#public-action')
  await page.getByRole('heading', { name: 'Outreach, demonstrations and education' }).click()
  await page.locator('.chapter-contribute').getByRole('link', { name: 'Find a group near you' }).click()
  await expect(page).toHaveURL(/\/en\/defend\/#find-local-group$/)
  await expect(page.locator('#find-local-group')).toBeInViewport()
})

for (const language of ['en', 'it', 'es']) {
  for (const old of ['directory/', 'directory/?activity=sanctuaries&location=italy', 'directory/?location=europe&participation=remote#we-the-free', 'directory/#sanctuary-finder']) {
    test(`the former directory address /${language}/${old} lands on Defend`, async ({ browser, baseURL }) => {
      // Without scripting, so the static redirect page is what carries the reader over.
      const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
      await page.goto(`/${language}/${old}`)
      await expect(page).toHaveURL(new RegExp(`/${language}/defend/#find-groups$`))
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(page.locator('#find-groups .finder-actions > li')).toHaveCount(4)
      await page.close()
    })
  }
}

test('old Defend chapter links have working Tools destinations without scripting', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto('/es/defend/#flowchart')
  await page.locator('#flowchart a').click()
  await expect(page).toHaveURL('/es/tools/#flowchart')
  await expect(page.locator('#flowchart')).toBeVisible()
  await page.close()
})
