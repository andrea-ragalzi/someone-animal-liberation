import { expect, test } from '@playwright/test'

const routes = {
  it: ['Non sono vegan', 'Voglio diventare vegan', 'Sono vegan', 'Sono attivista'],
  en: ['I’m not vegan', 'I want to become vegan', 'I’m vegan', 'I’m an activist'],
  es: ['No soy vegano', 'Quiero hacerme vegano', 'Soy vegano', 'Hago activismo'],
} as const

for (const [language, labels] of Object.entries(routes)) {
  test(`all four entry points are visible and keyboard-accessible in ${language}`, async ({ page }, info) => {
    if (info.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(`/${language}/`)
    const destinations = ['understand/', 'act/', 'defend/', 'tools/']
    const bottomNav = page.locator('.primary-nav')
    const visibleBottom = await bottomNav.evaluate(nav =>
      getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight)
    const links = page.locator('#journeys a')
    await expect(links).toHaveCount(4)
    for (const [index, label] of labels.entries()) {
      const link = links.nth(index)
      await expect(link.locator('.reader-audience')).toHaveText(label)
      await expect(link).toHaveAttribute('href', `/${language}/${destinations[index]}`)
      const box = (await link.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(visibleBottom)
    }

    await links.first().focus()
    for (let index = 1; index < labels.length; index++) {
      await page.keyboard.press('Tab')
      await expect(links.nth(index)).toBeFocused()
    }
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`/${language}/tools/`)
    for (const destination of ['conversations', 'flowchart', 'campaigns', 'sustainability', 'follow-up']) {
      await expect(page.locator(`#${destination}`)).toBeVisible()
    }
  })
}
