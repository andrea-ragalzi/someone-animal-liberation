import { expect, test } from '@playwright/test'

test('a shared dairy chapter opens at the same section across languages', async ({ page }) => {
  await page.goto('/it/understand/dairy/')
  await expect(page).toHaveURL(/\/it\/understand\/#dairy$/)
  await expect(page.getByRole('heading', { name: 'Il latte comincia da una nascita' })).toBeInViewport()
  await page.getByRole('link', { name: 'EN · English' }).click()
  await expect(page).toHaveURL(/\/en\/understand\/#dairy$/)
  await expect(page.getByRole('heading', { name: 'Milk begins with a birth' })).toBeInViewport()
  await page.getByRole('link', { name: 'ES · Español' }).click()
  await expect(page).toHaveURL(/\/es\/understand\/#dairy$/)
  await expect(page.getByRole('heading', { name: 'La leche empieza con un nacimiento' })).toBeInViewport()

  const mobileIndex = page.locator('summary').filter({ hasText: 'En esta página' })
  if (await mobileIndex.isVisible()) {
    await mobileIndex.focus()
    await page.keyboard.press('Enter')
  }
  const index = page.getByRole('navigation', { name: 'En esta página' })
  const eggs = index.getByRole('link', { name: 'El huevo y la gallina que lo pone' })
  await eggs.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/es\/understand\/#eggs$/)
  await expect(page.getByRole('heading', { name: 'El huevo y la gallina que lo pone' })).toBeFocused()
})
