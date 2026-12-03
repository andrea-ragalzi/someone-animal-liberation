import { describe, expect, it } from 'vitest'
import { editorial, editorialPages, readEditorial } from '../data/chapters'
import { legacyRoutes } from '../data/legacy'
import { routes } from '../data/navigation'
import { sources, sourcesById, sourcesByKey } from '../data/sources'
import { catalog, citationPattern, findEntries, metadata } from '../lib/catalog'
import { journeys, languages } from '../types'

const sectionCounts = { home: 4, understand: 29, act: 10, defend: 16, faq: 32, watch: 13, companions: 8, about: 4 }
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
          const [route, anchor] = link.split('#')
          const destination = route ? route.replace(/^\/|\/$/g, '') : page
          expect(metadata(language, destination).found, link).toBe(true)
          if (anchor) {
            const target = editorialPages.find(page => page === destination)
            const found = destination === 'resources' ? sourcesById.has(anchor)
              : target && editorial[language][target].sections.some(section => section.id === anchor)
            expect(found, link).toBe(true)
          }
        }
      }
      expect(editorial[language].home.intro.split('\n\n')).toHaveLength(4)
      expect(editorial[language].home.sections.map(section => section.id)).toEqual([...journeys, 'watch'])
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
    expect(legacyRoutes.size).toBe(91)
    for (const [legacy, destination] of legacyRoutes) {
      const [route, anchor] = destination.split('#')
      expect(routes, legacy).not.toContain(legacy)
      expect(metadata('en', route).found, legacy).toBe(true)
      if (!anchor) continue
      const page = editorialPages.find(page => page === route)
      const found = route === 'resources' ? sourcesById.has(anchor) : page && editorial.en[page].sections.some(section => section.id === anchor)
      expect(found, `${legacy} -> ${destination}`).toBe(true)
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
    const body = languages.flatMap(language => editorialPages.flatMap(page => {
      const { intro, sections } = editorial[language][page]
      return [intro, ...sections.map(section => section.markdown)]
    })).join('\n')
    const cited = new Set(citationsIn(body))
    const unused = sources.map(source => source.key).filter(key => !cited.has(key))
    expect(unused).toEqual([])
  })

  it('finds an unaccented query in translated content and ranks the B12 section first', () => {
    expect(findEntries(catalog('es'), 'vitamina b12')[0]?.path).toBe('act#vitamin-b12')
    expect(findEntries(catalog('it'), 'coscienza').some(result => result.path === 'understand#sentience')).toBe(true)
    expect(findEntries(catalog('en'), 'qqqqq')).toEqual([])
  })
})
