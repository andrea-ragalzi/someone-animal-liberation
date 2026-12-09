import { expect, test } from '@playwright/test'

const routes = {
  it: ['Ti incuriosisce il veganismo?', 'Sei vegan o vuoi iniziare?', 'Vuoi difendere gli animali?', 'Trova la tua comunità vegan', 'Strumenti pratici e per l’attivismo'],
  en: ['Curious about veganism?', 'Vegan, or ready to start?', 'Ready to defend animals?', 'Find your vegan community', 'Practical and advocacy tools'],
  es: ['¿Te interesa el veganismo?', '¿Ya vives de forma vegana o quieres empezar?', '¿Quieres defender a los animales?', 'Encuentra tu comunidad vegana', 'Recursos prácticos y de activismo'],
} as const

for (const [language, labels] of Object.entries(routes)) {
  test(`all five entry points are keyboard-accessible in ${language}`, async ({ page }, info) => {
    if (info.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(`/${language}/`)
    const destinations = ['understand/', 'act/', 'defend/', 'connect/', 'tools/']
    const bottomNav = page.locator('.primary-nav')
    const visibleBottom = await bottomNav.evaluate(nav =>
      getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight)
    const journeys = page.locator('#journeys')
    const explore = page.locator('.hero a[href="#journeys"]')
    await expect(explore).toBeVisible()
    await explore.press('Enter')
    await expect(page).toHaveURL(/#journeys$/)
    const links = journeys.locator('a')
    await expect(links).toHaveCount(5)
    for (const [index, label] of labels.entries()) {
      const link = links.nth(index)
      await expect(link.locator('.reader-audience')).toHaveText(label)
      await expect(link).toHaveAttribute('href', `/${language}/${destinations[index]}`)
      const box = (await link.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(0)
      if (index < 2) expect(box.y + box.height).toBeLessThanOrEqual(visibleBottom)
    }

    await expect(journeys).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(links.first()).toBeFocused()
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
