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
    await expect(page.getByRole('heading', { level: 1, name: 'Freedom is not a human privilege.' })).toBeVisible()
    // An explicit language path is never renegotiated.
    await page.goto('/en/understand/')
    await expect(page).toHaveURL(/\/en\/understand\/$/)
  } finally { await context.close() }
})

test('Understand reads as one argument and ends with a decision that leads to Act', async ({ page }) => {
  await page.goto('/es/understand/')
  await expect(page.locator('nav.section-index > ul > li')).toHaveCount(10)
  await expect(page.getByRole('heading', { level: 2, name: '¿Vegano a partir de ahora?' })).toBeAttached()
  await expect(page.locator('main :is(input, select, textarea, [role=radio], [role=checkbox])')).toHaveCount(0)
  await page.locator('#decision + .prose').getByRole('link', { name: 'Actuar — Vive de forma vegana' }).click()
  await expect(page).toHaveURL(/\/es\/act\/$/)
  await page.getByRole('link', { name: 'Empieza la guía', exact: true }).click()
  await expect(page.getByRole('heading', { name: '¿Qué puedo hacer hoy?' })).toBeVisible()
})

test('the footer leads to About and to the companion animal chapter through Tools', async ({ page }) => {
  await page.goto('/it/act/')
  const footer = page.getByRole('contentinfo')
  await expect(footer.getByText(/Ultimo aggiornamento: \d{1,2} [a-z]+ \d{4}/)).toBeVisible()
  await footer.getByRole('link', { name: 'Strumenti e risorse' }).click()
  await page.getByRole('link', { name: 'capitolo sugli animali da compagnia' }).click()
  await expect(page).toHaveURL(/\/it\/companions\/$/)
  await expect(page.getByRole('heading', { name: 'Che cosa dicono le prove' })).toBeVisible()
  await expect(page.locator('#evidence + .prose').getByRole('link', { name: /British Veterinary Association/ }).first()).toHaveAttribute('href', '/it/resources/#bva-diets')

  await page.goto('/en/about/')
  await expect(page.getByRole('heading', { level: 1, name: 'About Someone' })).toBeVisible()
  await expect(page.locator('.opening-meta time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/)
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/andrea-ragalzi/someone-animal-liberation')
  await expect(page.getByText(/do not necessarily imply affiliation or endorsement/)).toBeVisible()
})

test('Tools offers the flowchart as an optional reference with the purpose of each question', async ({ page }) => {
  await page.goto('/en/tools/#flowchart')
  const flowchart = page.locator('#flowchart + .prose')
  await expect(flowchart.locator('ol > li')).toHaveCount(10)
  await expect(flowchart.locator('ol > li').nth(8)).toContainText('So, vegan from now on?')
  await page.goto('/en/defend/#people-pleasing')
  await expect(page.locator('#people-pleasing')).toHaveText('When politeness becomes complicity')
})
