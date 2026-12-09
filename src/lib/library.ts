// Shared presentation for library entries: the prerendered picks (React) and the lazily loaded catalogue and
// search (vanilla DOM) both describe an entry through `entryParts`, so they always print the same metadata.
import { catalogSources } from '../data/cheatSheet'
import { directResources } from '../data/directResources'
import { resourceTitle, type LibraryResource, type LibrarySnapshot } from '../data/library'
import { picks } from '../data/libraryPicks'
import { audienceLabels, depthLabels, formatLabels, libraryText, noteLabels, subtopicLabels, tagLabels, topicLabels, type LibraryText } from '../i18n/library'
import { languages, local, type Language } from '../types'
import { contact } from '../data/contact'
import { formatDate } from './core'
import { resourceIdentity } from './urls'

export const libraryLabel = (language: Language, key: LibraryText) => local(libraryText[key], language)

export function languageName(code: string, language: Language) {
  if (code === 'und') return libraryLabel(language, 'unknown')
  if (code === 'zxx') return libraryLabel(language, 'noDialogue')
  if (code === 'mul') return libraryLabel(language, 'multiple')
  return new Intl.DisplayNames(language, { type: 'language' }).of(code) ?? code
}

export function areaName(code: string, language: Language) {
  if (code === 'global') return libraryLabel(language, 'worldwide')
  if (code === 'ZZ') return libraryLabel(language, 'unknown')
  return new Intl.DisplayNames(language, { type: 'region' }).of(code) ?? code
}

/** A language subtag a browser can use for `lang`/`hreflang`, or undefined when unknown or not a single language. */
export const spokenLanguage = (code: string) => ['und', 'zxx', 'mul'].includes(code) ? undefined : code

export function feedbackLink(language: Language, url?: string) {
  const title = libraryLabel(language, url ? 'report' : 'suggest')
  const body = url ?? libraryLabel(language, 'suggestion') + '\n\n'
  return `${contact.repository}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
}

export type EntryParts = {
  title: string
  url: string
  lang?: string
  notices: string[]
  meta: string
  description?: string
  status: string
  checked?: { label: [string, string]; iso: string; date: string }
  /** Independent services are never checked automatically, and the entry says so. */
  unchecked?: string
  evidence?: { label: string; reference: string; source: string }
  alternates: { label: string; url: string }[]
  credit: string
}

export function entryParts(resource: LibraryResource, language: Language): EntryParts {
  const meta = [local(formatLabels[resource.format], language)]
  // Language and region appear only when known and informative. "Worldwide" and "Not specified" would be noise
  // on every line; both remain filters.
  if (resource.language !== 'und') meta.push(languageName(resource.language, language))
  if (resource.area !== 'global' && resource.area !== 'ZZ') meta.push(areaName(resource.area, language))
  meta.push(local(depthLabels[resource.depth], language))
  const checked = resource.checkedAt ? resource.checkedAt.slice(0, 10) : undefined
  const [before, after] = libraryLabel(language, 'checked').split('{date}')
  return {
    title: resourceTitle(resource, language),
    url: resource.url,
    lang: spokenLanguage(resource.language),
    notices: (resource.notes ?? []).map(note => local(noteLabels[note], language)),
    meta: meta.join(' · '),
    description: resource.description ? local(resource.description, language) : undefined,
    status: libraryLabel(language, resource.editorial),
    ...(checked && { checked: { label: [before, after], iso: resource.checkedAt!, date: formatDate(language, checked) } }),
    ...(resource.source !== 'vegan-cheat-sheet' && { unchecked: libraryLabel(language, 'notChecked') }),
    ...(resource.evidence && { evidence: { label: libraryLabel(language, 'evidence'), reference: resource.evidence.reference, source: libraryLabel(language, 'primarySource') } }),
    alternates: resource.alternates ?? [],
    credit: catalogSources[resource.source],
  }
}

/** Every label a reader might type for an entry, in all three languages, so "libri" and "books" both find a book. */
export function searchKeywords(resource: LibraryResource) {
  const labels = [
    ...resource.topics.flatMap(topic => topicLabels[topic].name),
    ...(resource.subtopics ?? []).flatMap(subtopic => subtopicLabels[subtopic]),
    ...(resource.tags ?? []).flatMap(tag => tagLabels[tag]),
    ...formatLabels[resource.format],
    ...resource.audience.flatMap(audience => audienceLabels[audience]),
    ...(typeof resource.title === 'string' ? [] : resource.title),
    ...(resource.alternates ?? []).map(alternate => alternate.label),
    catalogSources[resource.source],
  ]
  return labels.join(' ')
}

export const searchDescription = (resource: LibraryResource) => (resource.description ?? []).join(' ')

/** Picks and direct resources ship with the code, so they remain available when the catalogue can't be reached. */
export function bundledResources(): LibraryResource[] {
  const bundled: LibraryResource[] = picks.map((pick, rank) => ({
    ...pick, id: resourceIdentity(pick.url)!, source: pick.source ?? 'vegan-cheat-sheet', editorial: 'pick', rank,
  }))
  return [...bundled, ...directResources]
}

/** Combines bundled and fetched entries without repeating a resource: the fetched copy carries the link check. */
export function combine(bundled: LibraryResource[], fetched: LibraryResource[]) {
  const seen = new Set(fetched.flatMap(resource => [resource.id, resourceIdentity(resource.url)]))
  return [...fetched, ...bundled.filter(resource => !seen.has(resource.id) && !seen.has(resourceIdentity(resource.url)))]
}

const endpoint = '/.netlify/functions/cheat-sheet'

export async function fetchLibrary(section?: string): Promise<LibrarySnapshot> {
  const response = await fetch(section ? `${endpoint}?section=${section}` : endpoint, { signal: AbortSignal.timeout(8_000) })
  if (!response.ok) throw new Error('Catalogue unavailable')
  return response.json()
}

/** Reader-language entries first within the same editorial tier; picks keep their editorial order. */
export function readerOrder(resources: LibraryResource[], language: Language) {
  const weight = { pick: 0, reviewed: 1, listed: 2 } as const
  const match = (resource: LibraryResource) => Number(resource.language !== language)
  return resources.map((resource, index) => ({ resource, index }))
    .sort((a, b) => weight[a.resource.editorial] - weight[b.resource.editorial]
      || (a.resource.editorial === 'pick' ? (a.resource.rank ?? 0) - (b.resource.rank ?? 0) : match(a.resource) - match(b.resource))
      || a.index - b.index)
    .map(({ resource }) => resource)
}

export function renderEntry(resource: LibraryResource, language: Language, { report = true } = {}) {
  const parts = entryParts(resource, language)
  const item = document.createElement('li')
  item.className = 'library-entry'
  for (const notice of parts.notices) {
    const note = document.createElement('p')
    note.className = 'library-notice'
    note.textContent = notice
    item.append(note)
  }
  const link = document.createElement('a')
  link.className = 'library-title'
  link.href = parts.url
  if (parts.lang) {
    link.hreflang = parts.lang
    if (parts.lang !== language) link.lang = parts.lang
  }
  link.textContent = parts.title
  const meta = document.createElement('p')
  meta.className = 'library-meta'
  meta.textContent = parts.meta
  item.append(link, meta)
  if (parts.description) {
    const description = document.createElement('p')
    description.textContent = parts.description
    item.append(description)
  }
  if (parts.alternates.length) {
    const alternates = document.createElement('p')
    alternates.className = 'library-alternates'
    alternates.append(libraryLabel(language, 'alsoOn') + ': ')
    parts.alternates.forEach((alternate, index) => {
      const anchor = document.createElement('a')
      anchor.href = alternate.url
      anchor.textContent = alternate.label
      alternates.append(...index ? [', ', anchor] : [anchor])
    })
    item.append(alternates)
  }
  const status = document.createElement('p')
  status.className = 'library-status'
  status.append(parts.status)
  if (parts.checked) {
    const time = document.createElement('time')
    time.dateTime = parts.checked.iso
    time.textContent = parts.checked.date
    status.append(' · ' + parts.checked.label[0], time, parts.checked.label[1])
  }
  if (parts.unchecked) status.append(` · ${parts.unchecked}`)
  if (parts.evidence) {
    const evidence = document.createElement('a')
    evidence.href = parts.evidence.reference
    evidence.textContent = parts.evidence.source
    status.append(` · ${parts.evidence.label} (`, evidence, ')')
  }
  status.append(` · ${parts.credit}`)
  item.append(status)
  if (report) {
    const feedback = document.createElement('a')
    feedback.className = 'library-report'
    feedback.href = feedbackLink(language, resource.url)
    feedback.textContent = libraryLabel(language, 'report')
    feedback.setAttribute('aria-label', `${libraryLabel(language, 'report')} · ${parts.title}`)
    item.append(feedback)
  }
  return item
}

export const isLanguage = (value: string): value is Language => languages.some(code => code === value)
