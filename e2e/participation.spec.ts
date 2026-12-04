import { expect, test } from '@playwright/test'

test('Defend leads to real opportunities and filters by activity, region and format', async ({ page }) => {
  await page.goto('/en/defend/')
  await page.getByRole('link', { name: 'Find a group or volunteer role', exact: true }).click()
  await expect(page).toHaveURL('/en/directory/')
  const filters = page.getByRole('group', { name: 'Filter opportunities' })
  await filters.getByLabel('Activity').selectOption('care')
  await filters.getByLabel('Location').selectOption('italy')
  await filters.getByLabel('Participation').selectOption('in-person')
  await expect(page.getByRole('heading', { name: 'Ippoasi ODV' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Farm Sanctuary' })).toBeHidden()
  await filters.getByLabel('Participation').selectOption('remote')
  await expect(page.getByRole('status')).toContainText('No matches')
  await filters.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('heading', { name: 'Farm Sanctuary' })).toBeVisible()
})

test('old Defend chapter links have working Tools destinations without scripting', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto('/es/defend/#flowchart')
  await page.locator('#flowchart a').click()
  await expect(page).toHaveURL('/es/tools/#flowchart')
  await expect(page.locator('#flowchart')).toBeVisible()
  await page.close()
})
