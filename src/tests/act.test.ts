import { describe, expect, it } from 'vitest'
import { actCategories, actDocuments, actModules, actRoutes, stepResources } from '../data/actGuide'
import { actContent } from '../data/actContent'
import { externalResources, countryRegions, publishedResources } from '../data/act/resources'
import { routes } from '../data/navigation'
import { catalog, metadata } from '../lib/catalog'
import { searchTerms } from '../data/searchSynonyms'
import { createSearch } from '../lib/search'
import { languages } from '../types'

describe('Act resource hub', () => {
  it('publishes the same routes and section anchors in each language', () => {
    for (const language of languages) {
      expect(actContent[language].start.sections.map(section => section.id)).toEqual(['today', ...actModules])
      for (const id of actDocuments) {
        const document = actContent[language][id]
        expect(document.intro).toBeTruthy()
        expect(document.sections.map(section => section.id)).toEqual(actContent.en[id].sections.map(section => section.id))
      }
      for (const route of actRoutes) {
        expect(routes).toContain(route)
        expect(metadata(language, route).found).toBe(true)
      }
    }
  })

  it('publishes unique resource IDs and destinations, with complete metadata and every category represented', () => {
    expect(new Set(externalResources.map(resource => resource.id)).size).toBe(externalResources.length)
    expect(new Set(externalResources.map(resource => new URL(resource.url).href.replace(/\/$/, ''))).size).toBe(externalResources.length)
    for (const resource of externalResources) {
      expect(resource.id).toMatch(/^[a-z][a-z0-9-]+$/)
      expect(resource.url).toMatch(/^https:\/\//)
      expect(resource.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(Boolean(resource.worldwide || resource.countries?.length || resource.regions?.length)).toBe(true)
      expect(resource.languages.length).toBeGreaterThan(0)
      for (const code of resource.countries ?? []) expect(countryRegions).toHaveProperty(code)
      for (const values of [resource.description, resource.useCase, resource.limitations]) {
        expect(values).toHaveLength(languages.length)
        for (const value of values) expect(value.trim()).not.toBe('')
      }
    }
    for (const ids of Object.values(stepResources)) {
      for (const id of ids) expect(externalResources.some(resource => resource.id === id), id).toBe(true)
    }
    for (const category of actCategories) {
      expect(publishedResources.some(resource => resource.categories.includes(category))).toBe(true)
    }
  })

  it('suggests a spelling for a query with partial matches and keeps additive codes exact', () => {
    const search = createSearch([
      { title: 'Leaping Bunny', description: 'Certification programme' },
      { title: 'Ingredient checker', description: 'Check additives', keywords: 'E120' },
    ], searchTerms('en'))
    expect(search('leapngg bunny')).toMatchObject({ partial: true, suggestion: 'leaping bunny' })
    expect(search('E121').results).toEqual([])
  })

  it.each([
    ['en', 'E 120', 'act/resources#double-check-vegan'],
    ['en', 'gelatin', 'act/resources#double-check-vegan'],
    ['en', 'lanoln', 'act/resources#double-check-vegan'],
    ['en', 'vegan shoes', 'act/resources#vegan-fashion'],
    ['en', 'medication', 'act/medicine#medication'],
    ['en', 'Leaping Bunny', 'act/certifications#leaping-bunny'],
    ['it', 'vitamina B12', 'act/nutrition#vitamin-b12'],
    ['es', 'productos veganos Brasil', 'act/resources#svb'],
  ] as const)('finds a useful destination for %s / %s', (language, query, path) => {
    const search = createSearch(catalog(language).filter(entry => entry.path.startsWith('act/')), searchTerms(language))
    expect(search(query).results.slice(0, 3).map(result => result.path)).toContain(path)
  })
})
