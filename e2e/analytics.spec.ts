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
  // A stand-in for the Bunny Stream player that speaks the player.js protocol: it announces itself,
  // and once both listeners are registered it reports playback and the end of the film.
  await page.route('https://iframe.mediadelivery.net/**', route => route.fulfill({ contentType: 'text/html', body: `<script>
    const send = (event, listener) => parent.postMessage(JSON.stringify({ context: 'player.js', version: '0.0.11', event, listener }), '*')
    const listeners = []
    addEventListener('message', event => {
      const data = JSON.parse(event.data)
      if (data.context === 'player.js' && data.method === 'addEventListener') listeners.push(data.value)
      if (listeners.length === 2) { send('play', 'play'); send('play', 'play'); send('ended', 'ended') }
    })
    send('ready')
  </script>` }))
  await expect(page.getByRole('button', { name: 'Guarda il film · 3:42' })).toBeVisible()
  // The whole preview is clickable, including the cover photograph.
  const cover = page.locator('.intro-video-cover')
  await cover.scrollIntoViewIfNeeded()
  const coverBox = (await cover.boundingBox())!
  await page.mouse.click(coverBox.x + coverBox.width / 4, coverBox.y + coverBox.height / 4)
  await expect(page.locator('.intro-video iframe')).toBeVisible()
  await expect.poll(() => hits.filter(hit => hit.name === 'video-click')).toEqual([
    expect.objectContaining({ url: '/it/', referrer: '', data: { video: '3-minute-movie' } }),
  ])
  // Activation, actual playback and completion are separate events, each counted once.
  await expect.poll(() => hits.filter(hit => hit.name?.startsWith('video-')).map(hit => hit.name)).toEqual(['video-click', 'video-play', 'video-complete'])
  await page.locator('.hero a[data-video-start]').click()
  await page.waitForTimeout(300)
  expect(hits.filter(hit => hit.name === 'video-click')).toHaveLength(1)
  await expect(page.locator('[data-video-next] a')).toHaveAttribute('href', '/it/understand/')
  // Stay on the page: the capture listener records the click before navigation is cancelled.
  await page.locator('[data-video-next] a').evaluate(link => {
    link.addEventListener('click', event => event.preventDefault(), { once: true })
    ;(link as HTMLAnchorElement).click()
  })
  await expect.poll(() => hits.filter(hit => hit.name === 'pathway-selection')).toEqual([
    expect.objectContaining({ url: '/it/', data: { pathway: 'understand', source: 'video' } }),
  ])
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
    { url: '/it/', name: 'video-click', data: { video: '3-minute-movie' } },
    { url: '/it/', name: 'video-play', data: { video: '3-minute-movie' } },
    { url: '/it/', name: 'video-complete', data: { video: '3-minute-movie' } },
    { url: '/it/', name: 'pathway-selection', data: { pathway: 'understand', source: 'video' } },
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

  // The hero link starts the same film; its activation is attributed to the hero.
  await page.goto(origin + '/en/')
  await expect(page.locator('[data-video-play]')).toBeVisible()
  await page.locator('.hero a[data-video-start]').click()
  await expect(page.locator('.intro-video iframe')).toBeAttached()
  await expect.poll(() => hits.filter(hit => hit.name === 'video-click').at(-1)).toEqual(
    expect.objectContaining({ url: '/en/', data: { video: '3-minute-movie', source: 'hero' } }))

  await page.goto(origin + '/en/about/')
  await page.locator('.contact-links a[href^="mailto:"]').click()
  await expect.poll(() => hits.find(hit => hit.name === 'contact-click')?.data).toEqual({ channel: 'email' })
})
