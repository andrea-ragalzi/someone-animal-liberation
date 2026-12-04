import { editorial, editorialPages } from '../data/chapters'
import { routes } from '../data/navigation'
import { animalUseCopy } from '../i18n/animalUse'
import { t } from '../i18n/messages'
import type { Language } from '../types'
export { findEntries } from './search'

export const citationPattern = /\[([A-Z][A-Z0-9-]+)\](?!\()/g

function plain(markdown: string) {
  return markdown.replace(citationPattern, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*#]/g, '').replace(/\s+/g, ' ').trim()
}

export function catalog(language: Language) {
  return editorialPages.flatMap(page => {
    const { intro, sections, title } = editorial[language][page]
    if (page === 'home') return [{ path: '', title, description: plain(intro.split('\n\n')[0]), body: plain(intro), category: title }]
    return sections.map(section => ({
      path: `${page}#${section.id}`,
      title: section.title,
      description: plain(section.markdown.split('\n\n')[0]),
      body: plain(section.markdown),
      category: title,
    }))
  })
}

export function metadata(language: Language, path: string) {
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
