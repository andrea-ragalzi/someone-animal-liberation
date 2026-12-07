import { describe, expect, it } from 'vitest'
import { actCategories, actDocuments, actModules, actRoutes, stepResources } from '../data/actGuide'
import { actContent } from '../data/actContent'
import { externalResources, countryRegions, publishedResources, resourcesById } from '../data/act/resources'
import { certifications } from '../data/act/certifications'
import * as visuals from '../data/act/visuals'
import { routes } from '../data/navigation'
import { catalog, metadata } from '../lib/catalog'
import { searchTerms } from '../data/searchSynonyms'
import { createSearch, stem } from '../lib/search'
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

  // Realistic intentions from new and experienced vegans, in every edition. Each must reach a useful
  // destination among the first three results: Someone's guidance or the specialised external tool.
  const intents = {
    ingredient: { en: 'E120', it: 'E120', es: 'E120', expect: ['act/resources#double-check-vegan'] },
    gelatine: { en: 'gelatine', it: 'gelatina', es: 'gelatina', expect: ['act/resources#double-check-vegan'] },
    shoes: { en: 'vegan shoes', it: 'scarpe vegan', es: 'zapatos veganos', expect: ['act/resources#vegan-fashion', 'act/clothing#shoes'] },
    toothpaste: { en: 'vegan toothpaste', it: 'dentifricio vegan', es: 'pasta de dientes vegana', expect: ['act/cosmetics#toothpaste'] },
    crueltyFree: { en: 'cruelty-free', it: 'cruelty-free', es: 'cruelty-free', expect: ['act/cosmetics#cruelty-free'] },
    b12: { en: 'vitamin B12', it: 'vitamina B12', es: 'vitamina B12', expect: ['act/nutrition#vitamin-b12'] },
    cheapMeals: { en: 'cheap vegan meals', it: 'pasti vegan economici', es: 'comidas veganas baratas', expect: ['act/resources#budget-recipes'] },
    restaurants: { en: 'vegan restaurants', it: 'ristoranti vegani', es: 'restaurantes veganos', expect: ['act/resources#happycow'] },
    mentoring: { en: 'vegan mentoring', it: 'mentore vegan', es: 'mentoría vegana', expect: ['act/resources#vegan-mentor', 'act/resources#challenge-22', 'act/start/support'] },
    sanctuaries: { en: 'animal sanctuaries', it: 'santuari per animali', es: 'santuarios de animales', expect: ['act/leisure#sanctuaries', 'act/resources#gfas'] },
    household: { en: 'household cleaning products', it: 'prodotti per la pulizia', es: 'productos de limpieza', expect: ['act/resources#peta-household', 'act/home#cleaning'] },
  } as const
  it.each(Object.entries(intents).flatMap(([intent, entry]) => languages.map(language => [intent, language, entry[language], entry.expect] as const)))(
    'understands the %s intention in %s (%s)', (_, language, query, expected) => {
      const search = createSearch(catalog(language).filter(entry => entry.path.startsWith('act/')), searchTerms(language))
      const { results, partial } = search(query)
      expect(partial).toBe(false)
      expect(results.slice(0, 3).map(result => result.path).some(path => expected.some(target => target === path))).toBe(true)
    })

  it('folds plurals and gender endings without merging short words', () => {
    const search = createSearch([
      { title: 'Ask mentors in a group', description: '', keywords: 'mentores' },
      { title: 'Cheap dishes', description: '', keywords: 'barato economicos' },
      { title: 'Pasta recipes', description: '' },
    ], searchTerms('es'))
    expect(search('mentor').results.map(entry => entry.title)).toEqual(['Ask mentors in a group'])
    expect(search('baratas').results.map(entry => entry.title)).toEqual(['Cheap dishes'])
    // Short words keep their form: "pasti" (meals) and "pasta" share no stem.
    expect(stem('pasti')).not.toBe(stem('pasta'))
  })
})

describe('Act resource metadata has one source', () => {
  it('links certification directories through registry IDs instead of repeating URLs', () => {
    const registryUrls = new Set(externalResources.map(resource => resource.url))
    for (const scheme of certifications) {
      if (scheme.resource) expect(resourcesById.has(scheme.resource), scheme.resource).toBe(true)
      if (scheme.directory) expect(registryUrls.has(scheme.directory), scheme.directory).toBe(false)
    }
  })

  it('describes every support programme with the fields the comparison needs, in every language', () => {
    const programmes = publishedResources.filter(resource => resource.supportMode)
    expect(programmes.length).toBeGreaterThanOrEqual(6)
    for (const resource of programmes) {
      for (const values of [resource.supportFormat, resource.requirements, resource.joinLabel]) {
        expect(values, resource.id).toHaveLength(languages.length)
        for (const value of values!) expect(value.trim()).not.toBe('')
      }
    }
    // Interface language, location and resource language are independent: programmes cover several languages.
    expect(new Set(programmes.flatMap(resource => resource.languages)).size).toBeGreaterThanOrEqual(5)
  })

  it('translates every onboarding visual and references only published resources', () => {
    const check = (value: unknown, path: string) => {
      if (Array.isArray(value) && value.length === languages.length && value.every(item => typeof item === 'string')) {
        for (const text of value) expect(text.trim(), path).not.toBe('')
        return
      }
      if (Array.isArray(value)) value.forEach((item, index) => check(item, `${path}[${index}]`))
      else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) check(item, `${path}.${key}`)
    }
    for (const [name, value] of Object.entries(visuals)) check(value, name)
    for (const scenario of visuals.scenarios) if (scenario.resource) expect(resourcesById.has(scenario.resource), scenario.resource).toBe(true)
  })
})
