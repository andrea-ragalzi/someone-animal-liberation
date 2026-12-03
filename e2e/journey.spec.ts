import { expect, test } from '@playwright/test'

test('a visitor arriving at the bare root sees the edition for their browser language', async ({ browser, baseURL }) => {
  for (const [locale, expected] of [['it-IT', /\/it\/$/], ['es-ES', /\/es\/$/]] as const) {
    const context = await browser.newContext({ baseURL, locale })
    const page = await context.newPage()
    try {
      await page.goto('/')
      await expect(page).toHaveURL(expected)
    } finally { await context.close() }
  }
  const context = await browser.newContext({ baseURL, locale: 'de-DE' })
  const page = await context.newPage()
  try {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Someone. Not Ours.' })).toBeVisible()
    // An explicit language path is never renegotiated.
    await page.goto('/en/understand/')
    await expect(page).toHaveURL(/\/en\/understand\/$/)
  } finally { await context.close() }
})

test('the homepage opens with someone the reader knows and offers a route for every reader', async ({ page }) => {
  await page.goto('/en/')
  await expect(page.getByText('They are someone too.')).toBeInViewport()
  await expect(page.getByRole('link', { name: 'Understand their lives' })).toHaveAttribute('href', '/en/understand/')
  await expect(page.getByRole('link', { name: 'Act — Live vegan' })).toHaveAttribute('href', '/en/act/')
  await expect(page.getByRole('link', { name: 'Defend — Already vegan' })).toHaveAttribute('href', '/en/defend/')
})

test('Understand reads as one argument and ends with a decision that leads to Act', async ({ page }) => {
  await page.goto('/es/understand/')
  await expect(page.locator('nav.section-index > ul > li')).toHaveCount(10)
  await expect(page.getByRole('heading', { level: 2, name: '¿Vegano a partir de ahora?' })).toBeAttached()
  await expect(page.locator('main :is(input, select, textarea, [role=radio], [role=checkbox])')).toHaveCount(0)
  await page.locator('#decision + .prose').getByRole('link', { name: 'Actuar — Vive de forma vegana' }).click()
  await expect(page).toHaveURL(/\/es\/act\/$/)
  await expect(page.getByRole('heading', { name: 'Empieza por tu próxima comida' })).toBeVisible()
})

test('the companion animal chapter and About page are linked from every page and show their evidence', async ({ page }) => {
  await page.goto('/it/act/')
  const footer = page.getByRole('contentinfo')
  await expect(footer.getByText(/Ultimo aggiornamento: 3 dicembre 2026/)).toBeVisible()
  await footer.getByRole('link', { name: 'Il tuo gatto è qualcuno, e lo sono anche gli altri' }).click()
  await expect(page).toHaveURL(/\/it\/companions\/$/)
  await expect(page.getByRole('heading', { name: 'Che cosa dicono le prove' })).toBeVisible()
  await expect(page.locator('#evidence + .prose').getByRole('link', { name: /British Veterinary Association/ }).first()).toHaveAttribute('href', '/it/resources/#bva-diets')

  await page.goto('/en/about/')
  await expect(page.getByRole('heading', { level: 1, name: 'About Someone' })).toBeVisible()
  await expect(page.locator('.opening-meta time')).toHaveAttribute('datetime', '2026-12-03')
  await expect(page.getByRole('link', { name: 'public repository on GitHub' })).toHaveAttribute('href', 'https://github.com/andrea-ragalzi/someone-animal-liberation')
  await expect(page.getByText(/not an official Anonymous for the Voiceless publication/)).toBeVisible()
})

test('Defend offers the flowchart as an optional reference with the purpose of each question', async ({ page }) => {
  await page.goto('/en/defend/#flowchart')
  const flowchart = page.locator('#flowchart + .prose')
  await expect(flowchart.locator('ol > li')).toHaveCount(10)
  await expect(flowchart.locator('ol > li').nth(8)).toContainText('So, vegan from now on?')
  await expect(page.locator('#people-pleasing + .prose')).toContainText('Whose comfort are you protecting, and who bears the cost?')
})
