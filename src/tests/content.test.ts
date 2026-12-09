import { describe, expect, it } from 'vitest'
import { certifications } from '../data/act/certifications'
import { resourcesById } from '../data/act/resources'
import { actContent } from '../data/actContent'
import { actDocuments, actMoved } from '../data/actGuide'
import { animalUseCatalogue, catalogueEditions, catalogueSources } from '../data/animalUse'
import { editorial, editorialPages, readEditorial } from '../data/chapters'
import { defendActions, defendRegions, defendStartIds, finderKinds } from '../data/defendStart'
import { legacyRoutes } from '../data/legacy'
import { routes } from '../data/navigation'
import { sources, sourcesById, sourcesByKey } from '../data/sources'
import { catalog, citationPattern, findEntries, metadata } from '../lib/catalog'
import { journeys, languages } from '../types'

const sectionCounts = { home: 6, understand: 31, act: 0, defend: 16, connect: 4, tools: 19, faq: 32, watch: 13, companions: 8, about: 4, privacy: 4 }
function hasAnchor(language: (typeof languages)[number], route: string, anchor: string) {
  if (route === 'resources') return sourcesById.has(anchor)
  if (route === 'act') return anchor === 'guide' || Object.hasOwn(actMoved, anchor)
  if (route === 'act/resources') return resourcesById.has(anchor) || anchor === 'resource-filters'
  if (route === 'act/certifications') return certifications.some(item => item.id === anchor) || actContent[language].certifications.sections.some(section => section.id === anchor)
  const document = actDocuments.find(id => route === 'act/' + id)
  if (document) return anchor === 'specialised' || actContent[language][document].sections.some(section => section.id === anchor)
  if (route === 'defend' && defendStartIds.includes(anchor)) return true
  const page = editorialPages.find(id => id === route)
  return page !== undefined && editorial[language][page].sections.some(section => section.id === anchor)
}

const linksIn = (markdown: string) => [...markdown.matchAll(/\]\((\/[^)]+|#[^)]+)\)/g)].map(match => match[1])
const citationsIn = (markdown: string) => [...markdown.matchAll(citationPattern)].map(match => match[1])

describe('editorial content', () => {
  it('preserves deep links for subsections without treating ordinary subheadings as destinations', () => {
    const { sections } = readEditorial('# Guide\n\n## systems | Systems\n\nOverview.\n\n### dairy | Dairy\n\nMilk.\n\n#### Practices\n\nDetails.')
    expect(sections.map(({ id, level }) => [id, level])).toEqual([['systems', 2], ['dairy', 3]])
    expect(sections[1].markdown).toContain('#### Practices')
  })

  it('has matching sections, source markers and reading destinations in all editions', () => {
    for (const language of languages) {
      for (const page of editorialPages) {
        const { intro, sections } = editorial[language][page]
        const master = editorial.it[page]
        const ids = sections.map(section => section.id)
        const headings = sections.map(({ id, level }) => [id, level])
        const masterHeadings = master.sections.map(({ id, level }) => [id, level])
        expect(page === 'watch' ? headings.sort() : headings, `${language}/${page}`)
          .toEqual(page === 'watch' ? masterHeadings.sort() : masterHeadings)
        expect(new Set(ids).size).toBe(sectionCounts[page])
        expect(linksIn(intro)).toEqual(linksIn(master.intro))
        expect(citationsIn(intro)).toEqual(citationsIn(master.intro))
        for (const section of sections) {
          const counterpart = master.sections.find(target => target.id === section.id)!
          expect(linksIn(section.markdown)).toEqual(linksIn(counterpart.markdown))
          expect(citationsIn(section.markdown)).toEqual(citationsIn(counterpart.markdown))
        }
        const body = [intro, ...sections.map(section => section.markdown)].join('\n')
        for (const citation of citationsIn(body)) expect(sourcesByKey.has(citation), citation).toBe(true)
        for (const link of linksIn(body)) {
          const [location, anchor] = link.split('#')
          const destination = location ? location.replace(/^\/|\/$/g, '') : page
          // The retired directory has no page, so no link may point to it.
          expect(destination, link).not.toBe('directory')
          expect(metadata(language, destination).found, link).toBe(true)
          if (anchor) {
            expect(hasAnchor(language, destination, anchor), link).toBe(true)
          }
        }
      }
      expect(editorial[language].home.sections.map(section => section.id)).toEqual([...journeys, 'watch'])
    }
  })

  it('checks published Act destinations, source keys and translation parity', () => {
    for (const language of languages) {
      function checkLinks(links: string[]) {
        for (const link of links) {
          const [route, anchor] = link.replace(/^\//, '').split('#')
          const destination = route.replace(/\/$/, '')
          expect(metadata(language, destination).found, link).toBe(true)
          if (anchor) expect(hasAnchor(language, destination, anchor), link).toBe(true)
        }
      }
      checkLinks(Object.values(actMoved))
      for (const id of actDocuments) {
        const document = actContent[language][id]
        const baseline = actContent.en[id]
        const body = [document.intro, ...document.sections.map(section => section.markdown)].join('\n')
        const master = [baseline.intro, ...baseline.sections.map(section => section.markdown)].join('\n')
        expect(linksIn(body), id).toEqual(linksIn(master))
        expect(citationsIn(body), id).toEqual(citationsIn(master))
        for (const key of citationsIn(body)) expect(sourcesByKey.has(key), key).toBe(true)
        checkLinks(linksIn(body).map(link => link.startsWith('#') ? `act/${id}${link}` : link))
      }
    }
  })

  it('opens Defend with four actions and regional directories that are complete in every language', () => {
    expect(defendActions.map(action => action.id)).toEqual(['find-local-group', 'join-campaign', 'volunteer-remotely', 'find-sanctuary'])
    expect(defendRegions.map(region => region.id)).toEqual(['africa', 'latin-america', 'north-america', 'asia', 'mena', 'europe', 'oceania'])
    const links = [...defendActions.flatMap(action => action.links), ...defendRegions.flatMap(region => region.links)]
    expect(new Set(links.map(link => link.id)).size).toBe(links.length)
    const localized = [
      ...Object.values(finderKinds),
      ...defendActions.flatMap(action => [action.title, action.intro, action.after]),
      ...defendRegions.map(region => region.name),
      ...links.flatMap(link => [link.label, link.note]),
    ].filter(text => text !== undefined)
    for (const text of localized) expect(text.map(word => word.trim()).every(Boolean), String(text)).toBe(true)
    for (const link of links) expect(new URL(link.url).protocol, link.url).toBe('https:')
    for (const action of defendActions) if (action.afterTo) expect(defendActions.some(target => target.id === action.afterTo), action.afterTo).toBe(true)
    // Someone links to directories and networks, not to individual groups.
    expect(defendActions.flatMap(action => action.links).length).toBeLessThan(10)
  })

  it('sends the old public directory addresses to the Defend guide, whatever filters or anchors they carry', () => {
    expect(routes).not.toContain('directory')
    expect(legacyRoutes.get('directory')).toBe('defend#find-groups')
    expect(legacyRoutes.get('resources/sanctuary')).toBe('defend#find-sanctuary')
    for (const destination of new Set(legacyRoutes.values())) {
      const [route, anchor] = destination.split('#')
      expect(metadata('en', route).found, destination).toBe(true)
      if (anchor) expect(hasAnchor('en', route, anchor), destination).toBe(true)
    }
  })

  it('has a unique bibliography anchor and full HTTPS references for each citation', () => {
    expect(sourcesById.size).toBe(sources.length)
    expect(sourcesByKey.size).toBe(sources.length)
    for (const source of sources) {
      expect(source.id).toMatch(/^[a-z][a-z-]*$/)
      expect(source.links.length).toBeGreaterThan(0)
      for (const link of source.links) {
        expect(link.title.trim()).not.toBe('')
        expect(new URL(link.url).protocol).toBe('https:')
      }
    }
  })

  it('resolves every legacy redirect to a published page or stable section', () => {
    for (const [legacy, destination] of legacyRoutes) {
      const [route, anchor] = destination.split('#')
      expect(routes, legacy).not.toContain(legacy)
      expect(metadata('en', route).found, legacy).toBe(true)
      if (!anchor) continue
      expect(hasAnchor('en', route, anchor), `${legacy} -> ${destination}`).toBe(true)
    }
  })

  it('follows the ten-chapter path through Understand and ends with the decision and a route to Act', () => {
    for (const language of languages) {
      const chapters = editorial[language].understand.sections.filter(section => section.level === 2).map(section => section.id)
      expect(chapters).toEqual(['their-lives', 'perspective', 'respect', 'welfare', 'systems', 'veganism', 'beneficiaries', 'questions', 'necessity', 'decision'])
      const decision = editorial[language].understand.sections.find(section => section.id === 'decision')!
      expect(linksIn(decision.markdown)).toEqual(['/act/'])
    }
  })

  it('cites every source in the registry somewhere in the guide', () => {
    const body = languages.flatMap(language => [...Object.values(editorial[language]), ...Object.values(actContent[language])]
      .flatMap(({ intro, sections }) => [intro, ...sections.map(section => section.markdown)])).join('\n')
    const cited = new Set(citationsIn(body))
    const unused = sources.map(source => source.key).filter(key => !cited.has(key))
    expect(unused).toEqual([])
  })

  it('finds an unaccented query in translated content and ranks the B12 section first', () => {
    expect(findEntries(catalog('es'), 'vitamina b12')[0]?.path).toBe('act/nutrition#vitamin-b12')
    expect(findEntries(catalog('it'), 'coscienza').some(result => result.path === 'understand#sentience')).toBe(true)
    expect(findEntries(catalog('en'), 'qqqqq')).toEqual([])
  })
})

describe('animal-use catalogue', () => {
  it('publishes the same 108 stable case IDs, categories and source URLs in every edition', () => {
    const master = animalUseCatalogue('it')
    expect(master.map(area => area.entries.length)).toEqual([19, 17, 12, 9, 5, 14, 7, 7, 7, 11])
    const ids = master.flatMap(area => area.entries.map(entry => entry.id))
    expect(new Set(ids).size).toBe(108)
    expect(catalogueSources.filter(source => Number(source.id) <= 75)).toHaveLength(77)
    for (const language of languages) {
      expect(metadata(language, 'animal-use').found).toBe(true)
      expect(catalogueEditions[language].size).toBe(108)
      const areas = animalUseCatalogue(language)
      expect(areas.map(area => area.id)).toEqual(master.map(area => area.id))
      const entries = areas.flatMap(area => area.entries)
      expect(entries.map(entry => entry.id)).toEqual(ids)
      expect(entries.map(entry => entry.sources.map(source => source.url)))
        .toEqual(master.flatMap(area => area.entries.map(entry => entry.sources.map(source => source.url))))
      for (const entry of entries) {
        expect(entry.id).toMatch(/^case-[a-z]+(?:-[a-z]+)*$/)
        for (const text of [entry.title, entry.animals, entry.description]) expect(text.trim()).not.toBe('')
        expect(entry.sources.length).toBeGreaterThan(0)
        for (const source of entry.sources) expect(new URL(source.url).protocol).toBe('https:')
      }
    }
  })
})
