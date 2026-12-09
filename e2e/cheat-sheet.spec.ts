import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const headings = { en: 'Library', it: 'Biblioteca', es: 'Biblioteca' } as const
const syncing = process.env.VCS_REUSE_AUTHORIZED !== 'false'

type Fixture = Record<string, unknown> & { title: string; topics: string[] }
const base = { source: 'vegan-cheat-sheet', area: 'global', depth: 'intro', editorial: 'listed', checkedAt: '2026-12-09T03:15:00.000Z' }
const synthetic: Fixture[] = [
  ...Array.from({ length: 11 }, (_, index) => ({ ...base, id: `example.org/ethics-${index}`, title: `Synthetic ethics book ${index}`, url: `https://example.org/ethics-${index}`,
    topics: ['ethics'], subtopics: index < 3 ? ['faith'] : ['rights'], format: 'book', language: 'und', audience: ['curious'] })),
  { ...base, id: 'example.org/strategia', title: 'Guida alla strategia', url: 'https://example.org/strategia', topics: ['strategy'], format: 'article', language: 'it', area: 'IT',
    audience: ['activist'], depth: 'further', description: ['Fictional strategy guide', 'Guida fittizia alla strategia', 'Guía ficticia de estrategia'] },
  { ...base, id: 'example.org/forum', title: 'Synthetic forum', url: 'https://example.org/forum', topics: ['online'], format: 'community', language: 'en', audience: ['new'] },
]

async function serve(page: Page, resources: Fixture[] = synthetic) {
  const paths: Record<string, string[]> = {
    understand: ['ethics', 'animal-lives', 'exploitation', 'justice', 'objections', 'environment', 'stories'],
    act: ['starting', 'cooking', 'nutrition', 'products', 'eating-out', 'everyday'],
    defend: ['outreach', 'groups', 'strategy', 'voices', 'wellbeing', 'work'],
    connect: ['online', 'local', 'identity', 'news'],
  }
  await page.route('**/.netlify/functions/cheat-sheet**', route => {
    const section = new URL(route.request().url()).searchParams.get('section')
    return route.fulfill({ json: { syncedAt: '2026-12-09T03:15:00.000Z',
      resources: section ? resources.filter(resource => resource.topics.some(topic => paths[section].includes(topic))) : resources } })
  })
}

for (const language of ['en', 'it', 'es'] as const) {
  for (const path of ['understand', 'act', 'defend', 'connect']) {
    test(`${language}/${path} prerenders a guided path, picks by topic and the original sources without JavaScript`, async ({ browser }) => {
      const page = await browser.newPage({ javaScriptEnabled: false })
      try {
        await page.goto(`/${language}/${path}/`)
        const library = page.getByRole('region', { name: headings[language], exact: true })
        await expect(library.locator('.library-path > li')).toHaveCount(3)
        await expect(library.locator('.library-path .library-title').first()).toHaveAttribute('href', /^https?:\/\//)
        const topics = library.locator('.library-topic')
        expect(await topics.count()).toBeGreaterThanOrEqual(4)
        // Nothing appears broken without JavaScript: the catalogue button stays hidden.
        await expect(library.locator('[data-library-browse]').first()).toBeHidden()
        await library.locator('.library-method > summary').click()
        await expect(library.getByRole('link', { name: 'Vegan Cheat Sheet · Vegan Hacktivists' })).toHaveAttribute('href', 'https://vegancheatsheet.org/')
        await expect(library.locator('.library-method a[href^="https://docs.google.com/spreadsheets/d/"]')).toBeVisible()
        if (path === 'defend') {
          await library.locator('#library-outreach > summary').click()
          await expect(library.getByRole('link', { name: 'Expand Awareness', exact: true })).toHaveAttribute('href', 'https://linktr.ee/ExpandAwareness')
        }
        if (path === 'connect') await expect(library.locator('.library-path a[href="https://www.meetup.com/topics/vegan/"]')).toBeVisible()
      } finally {
        await page.close()
      }
    })
  }
}

test('graphic material is labelled before its link', async ({ page }) => {
  await page.goto('/en/understand/')
  const topic = page.locator('#library-exploitation')
  await topic.locator('summary').click()
  const dominion = topic.locator('.library-entry', { has: page.getByRole('link', { name: 'Dominion', exact: true }) })
  await expect(dominion.locator('.library-notice')).toHaveText('Graphic footage of animal suffering')
  expect(await dominion.evaluate(entry => entry.firstElementChild!.classList.contains('library-notice'))).toBe(true)
})

if (syncing) {
  test('the catalogue opens on a topic with contextual filters and pages of eight', async ({ page }) => {
    await serve(page)
    await page.goto('/en/understand/')
    const library = page.getByRole('region', { name: 'Library', exact: true })
    await library.locator('#library-ethics > summary').click()
    await library.locator('#library-ethics [data-library-browse]').click()
    const catalog = library.locator('.library-catalog')
    await expect(catalog).toHaveAttribute('open', '')
    const topic = catalog.getByRole('combobox', { name: 'Topic', exact: true })
    await expect(topic).toHaveValue('ethics')
    const rows = catalog.locator('[data-library-results] > li')
    await expect(rows).toHaveCount(8)
    await expect(catalog.locator('[data-library-status]')).toHaveText(/^1–8 of \d+$/)
    // Picks come first, before imported entries.
    await expect(rows.first().locator('.library-status')).toContainText('Selected by Someone')
    await expect(catalog.locator('[data-library-results] .library-status time').first()).toHaveAttribute('datetime', '2026-12-09T03:15:00.000Z')
    // Subtopics only appear once a topic with subtopics is chosen.
    const subtopic = catalog.getByRole('combobox', { name: 'Narrow the topic' })
    await subtopic.selectOption('faith')
    await expect(catalog.locator('[data-library-results] .library-title', { hasText: 'Synthetic ethics book' })).toHaveCount(3)
    await topic.selectOption('')
    await expect(subtopic).toBeHidden()
    await catalog.locator('.library-facets > summary').click()
    // Region appears because the picks include films and books tied to specific countries.
    await expect(catalog.getByRole('combobox', { name: 'Region' }).locator('option', { hasText: 'Australia' })).toHaveCount(1)
    await catalog.getByRole('combobox', { name: 'Format' }).selectOption('book')
    await catalog.getByRole('button', { name: 'Next' }).click()
    await expect(rows.first().locator('a').first()).toBeFocused()
    await catalog.getByRole('button', { name: 'Clear filters' }).click()
    await catalog.getByRole('searchbox').fill('etica libro')
    await expect(rows.first()).toBeVisible()
    await catalog.getByRole('searchbox').fill('unmatched words')
    await expect(catalog.locator('[data-library-status]')).toHaveText('No resources match these filters.')
    if (test.info().project.name === 'mobile') {
      await page.setViewportSize({ width: 320, height: 700 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    }
  })

  for (const [language, label, region, spoken] of [['it', 'Lingua della risorsa', 'Italia', 'italiano'], ['es', 'Idioma del recurso', 'Italia', 'italiano']] as const) {
    test(`${language} catalogue localizes metadata and filters`, async ({ page }) => {
      await serve(page)
      await page.goto(`/${language}/defend/`)
      const catalog = page.locator('.library-catalog')
      await catalog.locator('summary').first().click()
      await catalog.getByRole('searchbox').fill('strategia')
      const row = catalog.locator('[data-library-results] > li', { hasText: 'Guida alla strategia' })
      await expect(row).toContainText(region)
      await expect(row.locator('a.library-title')).toHaveAttribute('hreflang', 'it')
      await catalog.getByRole('searchbox').fill('')
      await catalog.locator('.library-facets > summary').click()
      const languageFilter = catalog.getByRole('combobox', { name: label })
      await languageFilter.selectOption('it')
      await expect(languageFilter.locator('option:checked')).toHaveText(new RegExp(`^${spoken} \\(\\d+\\)$`))
      await expect(catalog.locator('[data-library-results] > li')).toHaveCount(1)
    })
  }

  test('the open library has no automatically detectable accessibility violations', async ({ page }) => {
    await serve(page)
    await page.goto('/es/understand/')
    const library = page.locator('#library')
    await library.locator('#library-exploitation > summary').click()
    await library.locator('#library-exploitation [data-library-browse]').click()
    await library.locator('.library-facets > summary').click()
    await expect(library.locator('[data-library-results] > li').first()).toBeVisible()
    await library.locator('.library-method > summary').click()
    const result = await new AxeBuilder({ page }).include('#library').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(result.violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target).join(', ')}`)).toEqual([])
    // Keyboard: the topic list and the catalogue controls are reachable in order.
    await library.locator('#library-ethics > summary').focus()
    await page.keyboard.press('Enter')
    await expect(library.locator('#library-ethics')).toHaveAttribute('open', '')
  })

  test('an unavailable catalogue keeps the picks and the original collections and can be retried', async ({ page }) => {
    let calls = 0
    await page.route('**/.netlify/functions/cheat-sheet**', route => {
      calls++
      return calls === 1 ? route.fulfill({ status: 503 }) : route.fulfill({ json: { syncedAt: '2026-12-09T03:15:00.000Z', resources: [] } })
    })
    await page.goto('/en/defend/')
    expect(calls).toBe(0)
    const catalog = page.locator('.library-catalog')
    await catalog.locator('summary').first().click()
    await expect(catalog.locator('[data-library-network]')).toContainText('unavailable')
    await expect(catalog.getByRole('link', { name: 'Expand Awareness', exact: true })).toBeVisible()
    await catalog.getByRole('button', { name: 'Try again' }).click()
    await expect(catalog.locator('[data-library-network]')).toBeHidden()
    expect(calls).toBe(2)
  })

  test('site search includes the library, in any of the three languages, with contextual filters', async ({ page }) => {
    await serve(page)
    await page.goto('/it/search/')
    await page.getByRole('searchbox').fill('libri pesci')
    const library = page.getByRole('region', { name: 'Nella biblioteca' })
    await expect(library.getByRole('link', { name: 'What a Fish Knows' })).toBeVisible()
    await expect(library.locator('[role="status"]')).toHaveText('1 risorsa')
    await page.getByRole('searchbox').fill('strategy')
    await expect(library.getByRole('link', { name: 'Guida alla strategia' })).toBeVisible()
    // Ed Winters appears in Understand and Defend, so the section filter appears.
    await page.getByRole('searchbox').fill('Ed Winters')
    const section = library.getByRole('combobox', { name: 'Sezione' })
    await section.selectOption('defend')
    await expect(library.getByRole('link', { name: 'Earthling Ed', exact: true })).toBeVisible()
    await expect(library.getByRole('link', { name: 'You Will Never Look at Your Life in the Same Way Again' })).toHaveCount(0)
  })

  test.describe('three readers find their way', () => {
    test('someone who is not vegan reaches an introduction from Understand in one step', async ({ page }) => {
      await page.goto('/en/understand/')
      const first = page.locator('#library .library-path > li').first()
      await expect(first.locator('.library-step')).toHaveText('Hear the argument')
      await expect(first.locator('.library-meta')).toContainText('Introduction')
    })

    test('a new vegan finds dietitian-informed nutrition guidance in Act', async ({ page }) => {
      await page.goto('/en/act/')
      const nutrition = page.locator('#library-nutrition')
      await nutrition.locator('summary').click()
      await expect(nutrition.getByRole('link', { name: 'The Vegan Society nutrition overview' })).toBeVisible()
    })

    test('an experienced activist narrows the Defend catalogue to strategy for activists', async ({ page }) => {
      await serve(page)
      await page.goto('/en/defend/')
      const catalog = page.locator('.library-catalog')
      await catalog.locator('summary').first().click()
      await catalog.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('strategy')
      await expect(catalog.getByRole('link', { name: 'Strategic Action for Animals', exact: true })).toBeVisible()
      // Every strategy entry is for activists, so there is nothing to narrow by audience.
      await catalog.locator('.library-facets > summary').click()
      await expect(catalog.getByRole('combobox', { name: 'Who it’s for' })).toBeHidden()
      await catalog.getByRole('combobox', { name: 'Narrow the topic' }).selectOption('history')
      await expect(catalog.getByRole('link', { name: 'The Longest Struggle', exact: true })).toBeVisible()
      await expect(catalog.getByRole('link', { name: 'Strategic Action for Animals', exact: true })).toHaveCount(0)
    })
  })
} else {
  test('a paused build keeps the picks, the source and Expand Awareness accessible', async ({ page }) => {
    await page.goto('/it/defend/')
    const library = page.getByRole('region', { name: 'Biblioteca', exact: true })
    await library.locator('.library-method > summary').click()
    await expect(library.getByText('sincronizzazione è in pausa')).toBeVisible()
    await expect(library.locator('[data-library-sync]')).toHaveCount(0)
  })
}

for (const language of ['en', 'it', 'es'] as const) {
  test(`${language} About credits every source of the library`, async ({ page }) => {
    await page.goto(`/${language}/about/`)
    const credits = page.locator('section[aria-labelledby="resource-credits"]')
    for (const href of ['https://vegancheatsheet.org/', 'https://linktr.ee/ExpandAwareness', 'https://www.happycow.net/', 'https://www.meetup.com/topics/vegan/']) {
      await expect(credits.locator(`a[href="${href}"]`)).toBeVisible()
    }
  })
}
