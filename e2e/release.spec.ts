import { expect, test } from '@playwright/test'

test('outreach links share the requested edition and point to a prerendered social preview', async ({ context, page, baseURL }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }))
  for (const route of ['/en/understand/', '/en/act/start/']) {
    await page.goto(route + '?test=1')
    await page.getByRole('button', { name: 'Share link' }).click()
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(baseURL + route)
    await expect(page.locator('meta[property="og:description"]')).not.toHaveAttribute('content', '')
    const image = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect((await page.request.get(new URL(image!, baseURL).pathname)).ok()).toBe(true)
  }
})

test('visitors can reach mentoring, independent action, groups, and community platforms directly', async ({ page }) => {
  await page.goto('/es/act/')
  await expect(page.getByRole('link', { name: /Inscríbete en Challenge 22/ })).toHaveAttribute('href', 'https://desafio22.com/')
  await page.goto('/en/defend/')
  await page.getByRole('link', { name: 'Take action independently', exact: true }).first().click()
  await expect(page).toHaveURL(/#independent-action$/)
  await page.getByRole('link', { name: 'Find a group, campaign or sanctuary', exact: true }).click()
  await expect(page).toHaveURL(/\/en\/defend\/#find-groups$/)
  await page.locator('.primary-nav').getByRole('link', { name: 'Connect' }).click()
  await page.locator('#library-local > summary').click()
  await expect(page.getByRole('link', { name: 'Vegan events on HappyCow', exact: true })).toHaveAttribute('href', 'https://www.happycow.net/events')
  await page.getByRole('link', { name: 'IT · Italiano' }).click()
  await expect(page.getByRole('link', { name: 'Veggly' })).toHaveAttribute('href', 'https://www.veggly.net/')
})
