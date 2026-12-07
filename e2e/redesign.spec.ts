import { expect, test } from '@playwright/test'

test('the FAQ filter narrows questions, reports the count and restores the list', async ({ page }) => {
  await page.goto('/en/faq/')
  const filter = page.getByRole('searchbox', { name: 'Find a question' })
  await filter.fill('lion')
  await expect(page.locator('.page-faq > .reading-chapter:visible')).toHaveCount(1)
  await expect(page.getByRole('status').filter({ hasText: 'Showing 1 of 32' })).toBeVisible()
  await filter.fill('zzzz')
  await expect(page.getByText('Nothing matches. Try a shorter or different word.')).toBeVisible()
  await filter.fill('')
  await expect(page.locator('.page-faq > .reading-chapter:visible')).toHaveCount(32)
})

test('a practice exchange can be found and copied with its direct link', async ({ page, context, browserName }, info) => {
  test.skip(browserName !== 'chromium' || info.project.name === 'mobile', 'Clipboard permissions are granted in desktop Chromium')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/en/tools/')
  await page.getByRole('searchbox', { name: 'Find a practice exchange' }).fill('tradition')
  const exchange = page.getByRole('region', { name: '“This is part of our tradition”' })
  await expect(exchange).toBeVisible()
  await expect(page.locator('.chapter-conversations > .reading-subsection:visible')).toHaveCount(1)
  await exchange.getByRole('button', { name: 'Copy text' }).click()
  await expect(page.locator('#announcer')).toHaveText('Text copied')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('My grandfather taught me to cook this.')
  expect(copied).toMatch(/\/en\/tools\/#tradition$/)
  expect(copied).not.toMatch(/\[\d+\]/)
  await exchange.getByRole('button', { name: 'Share link' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/en\/tools\/#tradition$/)
})

test('Act offers a direct route from the practical guide to nutrition', async ({ page }) => {
  await page.goto('/en/act/')
  await page.getByRole('link', { name: 'Explore the practical guide' }).click()
  await expect(page.getByRole('heading', { name: 'Explore the practical guide' })).toBeInViewport()
  await page.getByRole('link', { name: /^Nutrition/ }).click()
  await expect(page).toHaveURL('/en/act/nutrition/')
  await expect(page.getByRole('heading', { name: /^You need vitamin B12/ })).toBeVisible()
  await expect(page.locator('#vitamin-b12')).toBeInViewport()
})

test('reading pages show progress along the horizon line', async ({ page }) => {
  await page.goto('/en/understand/')
  const bar = page.locator('.progress span')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
  await expect.poll(() => bar.evaluate(element => new DOMMatrix(getComputedStyle(element).transform).a)).toBeGreaterThan(0.2)
})

test('on phones the main navigation sits in thumb reach without hiding content', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'Bottom navigation is a phone layout')
  await page.goto('/en/act/')
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  const box = (await nav.boundingBox())!
  expect(box.y + box.height).toBeGreaterThanOrEqual(page.viewportSize()!.height - 1)
  await expect(nav.getByRole('link', { name: 'Act' })).toHaveAttribute('aria-current', 'page')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const lastLink = page.getByRole('contentinfo').getByRole('link').last()
  const link = (await lastLink.boundingBox())!
  expect(link.y + link.height).toBeLessThanOrEqual(box.y)
  for (const item of await nav.getByRole('link').all()) expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(44)
})

test('motion is removed when the reader asks for reduced motion', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' })
  const page = await context.newPage()
  try {
    await page.goto('/en/')
    const duration = await page.locator('.hero-image').evaluate(element => getComputedStyle(element).animationDuration)
    expect(['0s', '1e-05s']).toContain(duration)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  } finally { await context.close() }
})

test('every photograph is credited with its licence', async ({ page }) => {
  await page.goto('/en/credits/')
  const figures = page.locator('.credits-grid figure')
  await expect(figures).toHaveCount(22)
  for (const figure of await figures.all()) {
    await expect(figure.getByRole('link', { name: /CC BY|Pexels License|Public [Dd]omain/ })).toHaveCount(1)
    if (await figure.getAttribute('id') === 'hen-injury') await expect(figure.getByRole('img')).toHaveCount(0)
    else await expect(figure.getByRole('img')).toHaveAttribute('alt', /\S/)
  }
  await expect(page.locator('#horizon')).toContainText('Cropped, resized and colour graded')
})
