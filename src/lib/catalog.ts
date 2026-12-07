import { brands } from '../data/act/brands'
import { certifications } from '../data/act/certifications'
import { ingredients } from '../data/act/ingredients'
import { actContent } from '../data/actContent'
import { actCategories, actDocuments, categoryKeywords, categoryTopics } from '../data/actGuide'
import { editorial, editorialPages } from '../data/chapters'
import { routes } from '../data/navigation'
import { animalUseCopy } from '../i18n/animalUse'
import { t } from '../i18n/messages'
import { local, type Language } from '../types'
import { searchTerms } from '../data/searchSynonyms'
import { createSearch, words, type Searchable } from './search'

export function findEntries<T extends Searchable>(entries: T[], query: string, language: Language = 'en') {
  if (!words(query).length) return entries
  const { results, partial } = createSearch(entries, searchTerms(language))(query)
  return partial ? [] : results
}

export const citationPattern = /\[([A-Z][A-Z0-9-]+)\](?!\()/g

export function plain(markdown: string) {
  return markdown.replace(citationPattern, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*#]/g, '').replace(/\s+/g, ' ').trim()
}

export function catalog(language: Language) {
  const pages = editorialPages.filter(page => page !== 'act').flatMap(page => {
    const { intro, sections, title } = editorial[language][page]
    if (page === 'home') return [{ path: '', title, description: plain(intro.split('\n\n')[0]), body: plain(intro.split('\n\n').slice(1).join('\n\n')), category: title }]
    return sections.map(section => ({
      path: `${page}#${section.id}`,
      title: section.title,
      description: plain(section.markdown.split('\n\n')[0]),
      body: plain(section.markdown.split('\n\n').slice(1).join('\n\n')),
      category: title,
    }))
  })
  return [...pages, ...actCatalog(language)]

}

function actCatalog(language: Language) {
  const docs = actContent[language]
  const sections = actDocuments.flatMap(id => {
    const doc = docs[id]
    const path = `act/${id}`
    const category = actCategories.find(category => category === id)
    return [
      { path, title: doc.title, category: editorial[language].act.title, description: category ? local(categoryTopics[category], language) : doc.intro,
        keywords: category ? local(categoryKeywords[category], language) : '' },
      ...doc.sections.map(section => ({
        path: id === 'start' ? `${path}/${section.id}` : `${path}#${section.id}`,
        title: section.title, category: doc.title, description: plain(section.markdown.split('\n\n')[0]), body: plain(section.markdown.split('\n\n').slice(1).join('\n\n')),
      })),
    ]
  })
  return [
    ...sections,
    ...ingredients.map(item => ({
      path: `act/ingredients#${item.id}`, title: local(item.name, language) + (item.e ? ' · ' + item.e : ''), category: docs.ingredients.title,
      description: local(item.note, language), keywords: item.aliases.join(', '), exactKeywords: true,
    })),
    ...brands.map(item => ({ path: `act/brands#${item.id}`, title: item.name, category: docs.brands.title,
      description: local(item.products, language), keywords: local(item.products, language) })),
    ...certifications.map(item => ({ path: `act/certifications#${item.id}`, title: item.name, category: docs.certifications.title,
      description: local(item.watch, language), keywords: local(item.owner, language) })),
  ]
}

export function metadata(language: Language, path: string) {
  const [, actPage, module] = path.split('/')
  const actDocument = path.startsWith('act/') ? actDocuments.find(id => id === actPage) : undefined
  if (actDocument && routes.some(route => route === path)) {
    const { intro, title, sections } = actContent[language][actDocument]
    const step = module ? sections.find(section => section.id === module) : undefined
    return { title: step?.title ?? title, description: plain(step?.markdown.split('\n\n')[0] ?? intro), found: true }
  }
  const key = !path ? 'home' : editorialPages.find(page => page === path)
  if (key) {
    const { title, intro, sections } = editorial[language][key]
    if (key === 'home') return { title, description: t(language, 'summary'), found: true }
    const first = (intro || sections[0].markdown).split('\n\n')[0]
    const description = plain(first).replace(/(?<=[.!?]) .*/s, '')
    return { title, description: description.length > 35 ? description : title, found: true }
  }
  const route = routes.find(route => route === path)
  if (route === 'animal-use') {
    const { title, description } = animalUseCopy[language]
    return { title, description, found: true }
  }
  if (route === 'resources' || route === 'credits' || route === 'search') {
    const title = t(language, route)
    return { title, description: title, found: true }
  }
  return { title: '404', description: t(language, 'notFound'), found: false }
}
