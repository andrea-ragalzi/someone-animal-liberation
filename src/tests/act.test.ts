import { describe, expect, it } from 'vitest'
import { actCategories, actDocuments, actModules, actRoutes, actSituations } from '../data/actGuide'
import { actContent } from '../data/actContent'
import { routes } from '../data/navigation'
import { catalog, metadata } from '../lib/catalog'
import { searchTerms } from '../data/searchSynonyms'
import { createSearch } from '../lib/search'
import { languages } from '../types'

describe('Act knowledge hub', () => {
  it('publishes the same routes, modules, and section anchors in each language', () => {
    for (const language of languages) {
      expect(actContent[language].start.sections.map(section => section.id)).toEqual(actModules)
      expect(actContent[language].situations.sections.map(section => section.id)).toEqual(actSituations)
      for (const id of actDocuments) {
        const document = actContent[language][id]
        expect(document.intro).toBeTruthy()
        expect(document.sections.map(section => section.id)).toEqual(actContent.en[id].sections.map(section => section.id))
      }
      for (const route of actRoutes) {
        expect(routes).toContain(route)
        expect(metadata(language, route).found).toBe(true)
      }
      for (const category of actCategories) {
        expect(actContent[language][category].sections.length).toBeGreaterThanOrEqual(4)
      }
    }
  })

  it('suggests a spelling for a query with partial matches and keeps additive codes exact', () => {
    const search = createSearch([
      { title: 'Leaping Bunny', description: 'Certification programme' },
      { title: 'Carmine', description: 'Colouring', keywords: 'E120' },
    ], searchTerms('en'))
    expect(search('leapngg bunny')).toMatchObject({ partial: true, suggestion: 'leaping bunny' })
    expect(search('E121').results).toEqual([])
  })

  it.each([
    ['en', 'E 120', 'act/ingredients#carmine'],
    ['en', 'gelatin', 'act/ingredients#gelatine'],
    ['en', 'lanoln', 'act/ingredients#lanolin'],
    ['en', 'beeswax', 'act/ingredients#beeswax'],
    ['en', 'leather', 'act/ingredients#leather'],
    ['en', 'wool', 'act/ingredients#wool'],
    ['en', 'cruelty-free', 'act/glossary#cruelty-free'],
    ['en', 'animal sanctuaries', 'act/leisure#sanctuaries'],
    ['en', 'medication', 'act/medicine#medication'],
    ['en', 'cat food', 'act/animals#cat-food'],
    ['en', 'gelatine', 'act/ingredients#gelatine'],
    ['en', 'Leaping Bunny', 'act/certifications#leaping-bunny'],
    ['en', 'vegan toothpaste', 'act/cosmetics#toothpaste'],
    ['en', 'Christmas', 'act/social#holidays'],
    ['it', 'vitamina B12', 'act/nutrition#vitamin-b12'],
    ['es', 'zapatos veganos', 'act/clothing#shoes'],
  ] as const)('ranks a direct answer for %s / %s', (language, query, path) => {
    const search = createSearch(catalog(language).filter(entry => entry.path.startsWith('act/')), searchTerms(language))
    expect(search(query).results[0]?.path).toBe(path)
  })
})
