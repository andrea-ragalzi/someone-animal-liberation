import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const origin = 'https://someone-animal-liberation.netlify.app'
const tracker = 'https://cloud.umami.is/script.js'
const websiteId = process.env.VITE_UMAMI_WEBSITE_ID?.trim()
const validWebsiteId = Boolean(websiteId && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(websiteId))

test.use({ locale: 'it-IT' })

test('analytics respects the production boundary and tracks sanitized navigation and selected clicks', async ({ page, baseURL }) => {
  const policy = (await readFile('netlify.toml', 'utf8')).match(/Content-Security-Policy = "([^"]+)"/)![1]
  await page.route(origin + '/**', async route => {
    const { pathname } = new URL(route.request().url())
    const file = path.join('dist', pathname, pathname.endsWith('/') ? 'index.html' : '')
    await route.fulfill({ path: file, headers: { 'Content-Security-Policy': policy } })
  })

  type Hit = { url: string; referrer: string; name?: string; data?: Record<string, string> }
  const hits: Hit[] = []
  let trackerRequests = 0
  const trackerFixture = process.env.UMAMI_TRACKER_FIXTURE
  const scriptBody = trackerFixture ? await readFile(trackerFixture, 'utf8') : `
    const script = document.currentScript;
    window.umami = {
      track: build => fetch(script.dataset.hostUrl + '/api/send', {
        method: 'POST',
        keepalive: true,
        credentials: 'omit',
        body: JSON.stringify({ type: 'event', payload: build({
          url: location.href,
          referrer: document.referrer,
          screen: '1280x720',
          language: navigator.language
        }) })
      })
    };
  `
  await page.route(tracker, route => {
    trackerRequests += 1
    return route.fulfill({ contentType: 'application/javascript', body: scriptBody })
  })
  await page.route('https://gateway.umami.is/api/send', route => {
    const { type, payload } = route.request().postDataJSON()
    expect(type).toBe('event')
    expect(payload).toEqual({
      website: websiteId,
      hostname: 'someone-animal-liberation.netlify.app',
      screen: expect.stringMatching(/^\d+x\d+$/),
      language: expect.any(String),
      url: expect.any(String),
      referrer: expect.any(String),
      ...(payload.name ? { name: expect.any(String), data: expect.any(Object) } : {}),
    })
    hits.push(payload)
    return route.fulfill({ json: {}, headers: { 'Access-Control-Allow-Origin': origin } })
  })

  const campaign = 'utm_source=instagram&utm_medium=social&utm_campaign=story'
  await page.goto(baseURL + '/?' + campaign + '#main')
  await expect(page).toHaveURL(baseURL + '/it/?' + campaign + '#main')
  expect(trackerRequests).toBe(0)
  await page.goto(origin + '/?' + campaign + '&email=reader%40example.org#main', {
    referer: 'https://example.org/private?email=reader%40example.org',
  })
  await expect(page).toHaveURL(origin + '/it/?' + campaign + '&email=reader%40example.org#main')
  if (!validWebsiteId) {
    await page.waitForLoadState('networkidle')
    expect(trackerRequests).toBe(0)
    return
  }

  const trackerTag = page.locator(`script[src="${tracker}"]`)
  await expect(trackerTag).toHaveAttribute('data-auto-track', 'false')
  await expect(trackerTag).toHaveAttribute('data-do-not-track', 'true')
  await expect.poll(() => hits).toMatchObject([
    { url: '/it/?' + campaign, referrer: 'https://example.org' },
  ])
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0)
  await page.locator('.reader-routes a[href="/it/act/"]').click()
  await page.locator('.languages a[lang="es"]').click()
  await expect.poll(() => hits.filter(hit => !hit.name).at(-1)?.url).toBe('/es/act/')
  await page.evaluate(() => {
    history.pushState(null, '', '/es/act/resources/?q=private+search')
    history.replaceState(null, '', '/es/act/resources/?q=another+search#veganmondo')
    history.pushState(null, '', '/en/act/resources/')
  })
  await expect.poll(() => hits.filter(hit => !hit.name).map(hit => hit.url).sort()).toEqual([
    '/it/?' + campaign, '/it/act/', '/es/act/', '/es/act/resources/', '/en/act/resources/',
  ].sort())
  await expect.poll(() => hits.filter(hit => hit.name)).toMatchObject([
    { url: '/it/', name: 'pathway-selection', data: { pathway: 'act' } },
    { url: '/it/act/', name: 'language-change', data: { to: 'es' } },
  ])
  await page.goBack()
  await expect.poll(() => hits.filter(hit => !hit.name).at(-1)?.url).toBe('/es/act/resources/')

  await page.route('https://veganmondo.com/', route => route.fulfill({ body: 'VeganMondo' }))
  await page.goto(origin + '/it/act/resources/')
  await page.locator('#veganmondo a[href="https://veganmondo.com/"]').click()
  await expect.poll(() => hits.find(hit => hit.name === 'external-resource-click')?.data).toEqual({ resource: 'veganmondo' })

  await page.route('https://frente-antiespecista.pages.dev/', route => route.fulfill({ body: 'Frente Antiespecista' }))
  await page.goto(origin + '/es/directory/')
  await page.locator('[data-directory-listing] a[href*="frente-antiespecista.pages.dev"]').click()
  await expect.poll(() => hits.find(hit => hit.name === 'activism-group-click')?.data).toEqual({ group: 'frente-antiespecista' })

  await page.goto(origin + '/en/about/')
  await page.locator('.contact-links a[href^="mailto:"]').click()
  await expect.poll(() => hits.find(hit => hit.name === 'contact-click')?.data).toEqual({ channel: 'email' })
})
