import { certifications } from '../data/act/certifications'
import { publishedResources } from '../data/act/resources'
import { actText } from '../i18n/act'
import { actContent } from '../data/actContent'
import { actCategories, actDocuments, actModules, actStepPath, categoryKeywords, categoryTopics } from '../data/actGuide'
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

export function actGuidanceEntries(language: Language) {
  const docs = actContent[language]
  return actDocuments.flatMap(id => {
    const doc = docs[id]
    const path = `act/${id}`
    const category = actCategories.find(category => category === id)
    return [
      { path, title: doc.title, category: editorial[language].act.title, description: category ? local(categoryTopics[category], language) : doc.intro,
        keywords: category ? local(categoryKeywords[category], language) : '' },
      ...doc.sections.filter(section => section.id !== 'related').map(section => ({
        path: actModules.some(step => id === 'start' && step === section.id) ? `${path}/${section.id}` : `${path}#${section.id}`, title: section.title, category: doc.title,
        description: plain(section.markdown.split('\n\n')[0]).slice(0, 240), keywords: '',
      })),
      ...(id === 'certifications' ? certifications.map(scheme => ({
        path: `${path}#${scheme.id}`, title: scheme.name, category: doc.title,
        description: local(scheme.summary, language), keywords: doc.title,
      })) : []),
    ]
  })
}

function actCatalog(language: Language) {
  return [
    ...actGuidanceEntries(language),
    ...publishedResources.map(resource => ({
      path: `act/resources#${resource.id}`, title: local(resource.useCase, language) + " · " + resource.name, category: actText(language, "directory"),
      description: local(resource.description, language),
      keywords: local(resource.useCase, language) + ' ' + (resource.tags ? local(resource.tags, language) : ''),
    })),
  ]
}

export function metadata(language: Language, path: string) {
  if (path === 'act/resources') return { title: actText(language, 'directory'), description: actText(language, 'directoryIntro'), found: true }
  const step = actModules.find(id => actStepPath(id) === path)
  if (step) {
    const section = actContent[language].start.sections.find(entry => entry.id === step)!
    return { title: section.title, description: plain(section.markdown.split('\n\n')[0]), found: true }
  }
  const actDocument = actDocuments.find(id => path === `act/${id}`)
  if (actDocument && routes.some(route => route === path)) {
    const { intro, title } = actContent[language][actDocument]
    return { title, description: plain(intro), found: true }
  }
  const key = !path ? 'home' : editorialPages.find(page => page === path)
  if (key) {
    const { title, intro, sections } = editorial[language][key]
    if (key === 'understand') return { title, description: t(language, 'understandDescription'), found: true }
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
