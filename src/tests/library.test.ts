import { describe, expect, it, vi } from 'vitest'
import catalog from './fixtures/vegan-cheat-sheet-2026-12.json'
import { applyPick, classify, mergeDuplicates, type RawResource } from '../../netlify/cheat-sheet/editorial'
import { libraryResources, runSync } from '../../netlify/cheat-sheet/sync'
import type { CatalogCategory } from '../data/cheatSheet'
import { directResources } from '../data/directResources'
import { audiences, depths, formats, libraryPaths, pathsOf, subtopicsByTopic, topicPaths, topics, topicsIn, type LibraryResource } from '../data/library'
import { guidedPaths, picks } from '../data/libraryPicks'
import { bundledResources, combine, entryParts, readerOrder, searchKeywords } from '../lib/library'
import { resourceIdentity } from '../lib/urls'

// The real workbook as published on 9 December 2026: 750 verified entries.
const entries = (catalog as (Omit<RawResource, 'area' | 'category'> & { area?: string; category: string })[])
  .map(entry => ({ ...entry, category: entry.category as CatalogCategory, area: entry.area ?? 'ZZ' }))
const results = entries.map(entry => ({ entry, result: classify(entry) }))
const published = results.flatMap(({ entry, result }) => 'held' in result ? [] : [{ resource: result.resource, category: entry.category, matched: result.matched }])
const library = mergeDuplicates(published)

describe('library taxonomy over the real catalogue', () => {
  it('classifies every entry or holds it with a stated reason', () => {
    expect(entries).toHaveLength(750)
    for (const { result } of results) {
      if ('held' in result) continue
      const { resource } = result
      expect(resource.topics.length).toBeGreaterThan(0)
      expect(resource.topics.every(topic => topic in topicPaths)).toBe(true)
      expect(formats).toContain(resource.format)
      expect(depths).toContain(resource.depth)
      expect(resource.audience.length).toBeGreaterThan(0)
      expect(resource.audience.every(audience => audiences.includes(audience))).toBe(true)
      for (const subtopic of resource.subtopics ?? []) {
        expect(resource.topics.some(topic => (subtopicsByTopic[topic as keyof typeof subtopicsByTopic] as readonly string[] | undefined)?.includes(subtopic))).toBe(true)
      }
      expect(resource.title).not.toMatch(/^[^\p{L}\p{N}]/u)
    }
    expect(published.filter(item => !item.matched).map(item => item.resource.title)).toEqual([])
  })

  it('keeps one record per resource while letting it appear in several topics and paths', () => {
    expect(library.length).toBeLessThan(published.length)
    expect(new Set(library.map(resource => resource.id)).size).toBe(library.length)
    expect(library.filter(resource => resource.topics.length > 1).length).toBeGreaterThan(50)
    expect(library.some(resource => pathsOf(resource).length > 1)).toBe(true)
    for (const path of libraryPaths) for (const topic of topicsIn(path)) {
      expect(library.filter(resource => resource.topics.includes(topic)).length, topic).toBeGreaterThan(0)
    }
    const earthlingEd = library.find(resource => resource.title === 'Earthling Ed')!
    expect(earthlingEd.url).toBe('https://earthlinged.org/')
    expect(earthlingEd.alternates).toEqual([{ label: 'Instagram', url: 'https://www.instagram.com/earthlinged/?hl=en' }])
    expect(library.filter(resource => resource.title === 'Every Twelve Seconds')).toHaveLength(1)
  })

  it('corrects the workbook where its own section is misleading', () => {
    const byTitle = (title: string) => library.find(resource => resource.title === title)!
    expect(byTitle('Plants Feel Pain')).toMatchObject({ format: 'video', topics: ['objections', 'outreach'], language: 'en' })
    expect(byTitle('Thinking in Systems')).toMatchObject({ topics: ['strategy'] })
    expect(byTitle('Charlotte’s Web')).toMatchObject({ topics: ['stories'], audience: ['families'] })
    expect(byTitle('Italy')).toMatchObject({ topics: ['local'], area: 'IT', language: 'it' })
    expect(byTitle('Dominion').notes).toEqual(['graphic'])
    expect(byTitle('Earthlings').notes).toEqual(['graphic'])
    expect(byTitle('Mercy for Animals').notes).toEqual(['welfare'])
  })

  it('holds unauthorized copies, off-topic forums and non-vegan brands, and says why', () => {
    const held = Object.fromEntries(results.flatMap(({ entry, result }) => 'held' in result ? [[entry.title, result.held]] : []))
    expect(held['Aphro-ism: Essays on Pop Culture, Feminism, and Black Veganism From Two Sisters']).toBe('unauthorized-copy')
    expect(held['/r/Gardening']).toBe('off-topic')
    expect(held['/r/VegansGoneWild']).toBe('off-topic')
    expect(held['Stella McCartney']).toBe('not-vegan')
    expect(held['/r/VeganDogs']).toBe('scope')
  })
})

describe('editorial picks and guided paths', () => {
  const available = new Set([...entries.map(entry => resourceIdentity(entry.url)), ...directResources.map(resource => resourceIdentity(resource.url))])

  it('reference real catalogue entries, with descriptions in every language', () => {
    for (const pick of picks) {
      expect(available.has(resourceIdentity(pick.url)), pick.url).toBe(true)
      expect(pick.description?.every(text => text.trim().length > 20), pick.url).toBe(true)
      expect(() => new Intl.Locale(pick.language)).not.toThrow()
    }
  })

  it('give every path three guided steps and every topic a recommendation', () => {
    const bundled = new Map(bundledResources().map(resource => [resourceIdentity(resource.url), resource]))
    for (const path of libraryPaths) {
      expect(guidedPaths[path]).toHaveLength(3)
      for (const step of guidedPaths[path]) {
        const resource = bundled.get(resourceIdentity(step.url))
        expect(resource?.editorial, step.url).toBe('pick')
        expect(pathsOf(resource!)).toContain(path)
      }
    }
    for (const topic of topics) {
      expect([...bundled.values()].filter(resource => resource.editorial === 'pick' && resource.topics.includes(topic)).length, topic).toBeGreaterThan(0)
    }
  })

  it('override imported fields but keep the link check', () => {
    const imported = classify({ title: '⭐️ Vegan Bootcamp', url: 'https://veganbootcamp.org/', category: 'food', language: 'en', area: 'ZZ', checkedAt: '2026-12-09T03:15:00Z' })
    expect(imported).toMatchObject({ resource: { title: 'Vegan Bootcamp', editorial: 'pick', format: 'course', checkedAt: '2026-12-09T03:15:00Z' } })
    const resource = { id: 'x', title: 'x', url: 'https://example.org/', source: 'vegan-cheat-sheet', topics: ['online'], format: 'community', language: 'und', area: 'global', audience: ['new'], depth: 'intro', editorial: 'listed' } satisfies LibraryResource
    expect(applyPick(resource, ['https://example.org/'])).toBe(resource)
  })

  it('keep crediting the original collections and the independent services', () => {
    expect(new Set(directResources.map(resource => resource.source))).toEqual(new Set(['expand-awareness', 'happycow', 'meetup']))
    const expand = directResources.find(resource => resource.source === 'expand-awareness')!
    expect(expand).toMatchObject({ editorial: 'pick', topics: ['outreach'] })
    expect(entryParts(library[0], 'it').credit).toBe('Vegan Cheat Sheet · Vegan Hacktivists')
    expect(entryParts(expand, 'en').unchecked).toBe('Link not checked automatically')
  })
})

describe('local corrections survive synchronization', () => {
  it('reapplies picks, holds and rules when the workbook retitles or moves an entry', async () => {
    const write = vi.fn()
    const load = async () => [
      { title: 'Bootcamp (new name in the sheet)', url: 'https://veganbootcamp.org/', category: 'jobs' as const },
      { title: '/r/Gardening', url: 'https://www.reddit.com/r/Gardening/', category: 'community' as const },
      { title: 'A brand-new forum', url: 'https://example.org/forum', category: 'community' as const },
    ]
    const now = new Date('2027-01-01T04:00:00Z')
    await runSync({
      authorized: true, load, read: async () => null, write, reviews: [], now, verify: vi.fn(),
      inspect: async url => ({ status: 'ok', destination: url, language: 'en' }),
    })
    const resources = libraryResources(write.mock.calls[0][0], [], now)
    expect(resources.map(resource => resource.title).sort()).toEqual(['A brand-new forum', 'Vegan Bootcamp'])
    expect(resources.find(resource => resource.title === 'Vegan Bootcamp')).toMatchObject({ topics: ['starting'], editorial: 'pick', checkedAt: now.toISOString() })
    expect(resources.find(resource => resource.title === 'A brand-new forum')).toMatchObject({ topics: ['online'], editorial: 'listed' })
  })
})

describe('library presentation helpers', () => {
  it('finds resources by labels in all three languages', () => {
    const book = library.find(resource => resource.format === 'book')!
    expect(searchKeywords(book)).toMatch(/Book.*Libro/)
  })

  it('puts picks first, then entries in the reader’s language', () => {
    const base = { source: 'vegan-cheat-sheet', topics: ['local'], format: 'community', area: 'global', audience: ['new'], depth: 'intro' } satisfies Partial<LibraryResource>
    const ordered = readerOrder([
      { ...base, id: 'a', title: 'English group', url: 'https://example.org/a', language: 'en', editorial: 'listed' },
      { ...base, id: 'b', title: 'Gruppo italiano', url: 'https://example.org/b', language: 'it', editorial: 'listed' },
      { ...base, id: 'c', title: 'Pick', url: 'https://example.org/c', language: 'en', editorial: 'pick', rank: 1 },
    ], 'it')
    expect(ordered.map(resource => resource.id)).toEqual(['c', 'b', 'a'])
  })

  it('never repeats a bundled resource that the catalogue also returns', () => {
    const bundled = bundledResources()
    const fetched = [{ ...bundled[0], checkedAt: '2026-12-09T03:15:00Z' }]
    const combined = combine(bundled, fetched)
    expect(combined).toHaveLength(bundled.length)
    expect(combined[0].checkedAt).toBe('2026-12-09T03:15:00Z')
  })
})
