import { expect, test } from '@playwright/test'

const routes = {
  it: ['Non sono vegan Perché diventare vegan', 'Sono vegan Perché diventare attivista', 'Sono attivista Strumenti per difenderli'],
  en: ['I’m not vegan Why go vegan?', 'I’m vegan Why become an activist?', 'I’m an activist Tools to defend animals'],
  es: ['No soy vegano Por qué hacerte vegano', 'Soy vegano Por qué hacer activismo', 'Hago activismo Herramientas para defenderlos'],
} as const

for (const [language, labels] of Object.entries(routes)) {
  test(`all three entry points are visible and keyboard-accessible in ${language}`, async ({ page }, info) => {
    if (info.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(`/${language}/`)
    const destinations = ['understand/', 'defend/', 'defend/#activist-tools']
    const bottomNav = page.locator('.primary-nav')
    const visibleBottom = await bottomNav.evaluate(nav =>
      getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight)
    for (const [index, label] of labels.entries()) {
      const link = page.getByRole('link', { name: label, exact: true })
      await expect(link).toHaveAttribute('href', `/${language}/${destinations[index]}`)
      const box = (await link.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(visibleBottom)
    }

    const [understand, defend, tools] = labels.map(name => page.getByRole('link', { name, exact: true }))
    await understand.focus()
    await page.keyboard.press('Tab')
    await expect(defend).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(tools).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`/${language}/defend/#activist-tools`)
    await expect(page.locator('#activist-tools')).toBeInViewport()
    const toolkit = page.locator('#activist-tools + .prose')
    for (const destination of ['#conversations', `/${language}/watch/#outreach`, '#campaigns', '#follow-up']) {
      await expect(toolkit.locator(`a[href="${destination}"]`)).toBeVisible()
    }
  })
}
