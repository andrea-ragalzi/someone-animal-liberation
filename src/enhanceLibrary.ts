// The full catalogue for one path. Filters are contextual: each list offers only values present among the
// entries that match everything else, with counts; subtopics appear once a topic is chosen, and region once
// there is more than one to choose from. Results are paged, never shown all at once.
import { audiences, depths, formats, pathsOf, subtopicsByTopic, topicsIn, type LibraryPath, type LibraryResource, type Topic } from './data/library'
import { audienceLabels, depthLabels, formatLabels, subtopicLabels, topicLabels } from './i18n/library'
import { formatDate, normalizeSearch } from './lib/core'
import { areaName, bundledResources, combine, fetchLibrary, languageName, libraryLabel, readerOrder, renderEntry, searchDescription, searchKeywords } from './lib/library'
import { resourceTitle } from './data/library'
import { local, type Language } from './types'

const pageSize = 8
type Facet = 'topic' | 'subtopic' | 'audience' | 'format' | 'language' | 'depth' | 'area'

export function enhanceLibrary(catalog: HTMLDetailsElement) {
  const language = document.documentElement.lang as Language
  const path = catalog.dataset.library as LibraryPath
  const label = (key: Parameters<typeof libraryLabel>[1]) => libraryLabel(language, key)
  const $ = <T extends HTMLElement>(selector: string) => catalog.querySelector<T>(selector)!
  const filters = $('[data-library-filters]')
  const status = $('[data-library-status]')
  const network = $('[data-library-network]')
  const results = $<HTMLUListElement>('[data-library-results]')
  const more = $<HTMLButtonElement>('[data-library-more]')
  const previous = $<HTMLButtonElement>('[data-library-previous]')
  const retry = $<HTMLButtonElement>('[data-library-retry]')
  const date = $('[data-library-date]')

  const values: Record<Facet, (resource: LibraryResource) => string[]> = {
    topic: resource => resource.topics.filter(topic => topicsIn(path).includes(topic)),
    subtopic: resource => resource.subtopics ?? [],
    audience: resource => resource.audience,
    format: resource => [resource.format],
    language: resource => [resource.language],
    depth: resource => [resource.depth],
    area: resource => [resource.area],
  }
  const names: Record<Facet, (value: string) => string> = {
    topic: value => local(topicLabels[value as Topic].name, language),
    subtopic: value => local(subtopicLabels[value as keyof typeof subtopicLabels], language),
    audience: value => local(audienceLabels[value as keyof typeof audienceLabels], language),
    format: value => local(formatLabels[value as keyof typeof formatLabels], language),
    language: value => languageName(value, language),
    depth: value => local(depthLabels[value as keyof typeof depthLabels], language),
    area: value => areaName(value, language),
  }
  // Fixed orders keep the lists predictable; languages and regions sort alphabetically, reader's language first.
  const order: Partial<Record<Facet, readonly string[]>> = { topic: topicsIn(path), audience: audiences, format: formats, depth: depths }

  const search = document.createElement('input')
  search.type = 'search'
  search.className = 'field'
  search.maxLength = 120
  const searchLabel = document.createElement('label')
  searchLabel.className = 'library-search'
  searchLabel.append(label('search'), search)
  const selects = {} as Record<Facet, HTMLSelectElement>
  const wrappers = {} as Record<Facet, HTMLLabelElement>
  for (const facet of Object.keys(values) as Facet[]) {
    const wrapper = document.createElement('label')
    const select = document.createElement('select')
    select.className = 'field'
    select.name = facet
    wrapper.append(label(facet), select)
    selects[facet] = select
    wrappers[facet] = wrapper
  }
  const primary = document.createElement('div')
  primary.className = 'library-primary'
  primary.append(searchLabel, wrappers.topic, wrappers.subtopic)
  const facetsDisclosure = document.createElement('details')
  facetsDisclosure.className = 'library-facets'
  const moreSummary = document.createElement('summary')
  moreSummary.textContent = label('filters')
  const grid = document.createElement('div')
  grid.className = 'library-facet-grid'
  grid.append(wrappers.audience, wrappers.format, wrappers.language, wrappers.depth, wrappers.area)
  facetsDisclosure.append(moreSummary, grid)
  const clear = document.createElement('button')
  clear.type = 'button'
  clear.className = 'act-link'
  clear.textContent = label('clear')
  filters.append(primary, facetsDisclosure, clear)

  type Entry = { resource: LibraryResource; haystack: string }
  let entries: Entry[] = []
  let page = 0

  const matches = (entry: Entry, except?: Facet) => {
    const words = normalizeSearch(search.value).split(' ').filter(Boolean)
    if (!words.every(word => entry.haystack.includes(word))) return false
    return (Object.keys(selects) as Facet[]).every(facet =>
      facet === except || !selects[facet].value || values[facet](entry.resource).includes(selects[facet].value))
  }

  function refreshOptions() {
    for (const facet of Object.keys(selects) as Facet[]) {
      const select = selects[facet]
      const counts = new Map<string, number>()
      const pool = entries.filter(entry => matches(entry, facet))
      for (const { resource } of pool) for (const value of values[facet](resource)) counts.set(value, (counts.get(value) ?? 0) + 1)
      if (facet === 'subtopic') {
        const allowed: readonly string[] = subtopicsByTopic[selects.topic.value as keyof typeof subtopicsByTopic] ?? []
        for (const value of [...counts.keys()]) if (!allowed.includes(value)) counts.delete(value)
      }
      const fixed = order[facet]
      const options = [...counts].sort(fixed
        ? (a, b) => fixed.indexOf(a[0]) - fixed.indexOf(b[0])
        : (a, b) => Number(b[0] === language) - Number(a[0] === language) || names[facet](a[0]).localeCompare(names[facet](b[0]), language))
      const selected = select.value
      select.length = 0
      select.add(new Option(`${facet === 'topic' ? label('allTopics') : label('any')} (${pool.length})`, ''))
      for (const [value, count] of options) select.add(new Option(`${names[facet](value)} (${count})`, value))
      select.value = counts.has(selected) ? selected : ''
      // A list is offered only when one of its choices would actually narrow the results.
      wrappers[facet].hidden = facet !== 'topic' && !select.value && options.every(([, count]) => count === pool.length)
    }
    clear.hidden = !search.value && Object.values(selects).every(select => !select.value)
  }

  function render(focusFirst = false) {
    refreshOptions()
    const matching = entries.filter(entry => matches(entry))
    page = Math.min(page, Math.max(0, Math.ceil(matching.length / pageSize) - 1))
    const offset = page * pageSize
    const end = Math.min(matching.length, offset + pageSize)
    results.replaceChildren(...matching.slice(offset, end).map(({ resource }) => renderEntry(resource, language)))
    if (focusFirst) results.querySelector('a')?.focus()
    status.textContent = matching.length
      ? label('shown').replace('{first}', String(offset + 1)).replace('{last}', String(end)).replace('{total}', String(matching.length))
      : label('empty')
    more.hidden = end === matching.length
    previous.hidden = page === 0
  }

  function populate(fetched: LibraryResource[] = []) {
    const bundled = bundledResources().filter(resource => pathsOf(resource).includes(path))
    entries = readerOrder(combine(bundled, fetched.filter(resource => pathsOf(resource).includes(path))), language).map(resource => ({
      resource,
      haystack: normalizeSearch([resourceTitle(resource, language), searchKeywords(resource), searchDescription(resource)].join(' ')),
    }))
    filters.hidden = false
    render()
  }

  async function load() {
    retry.hidden = true
    network.hidden = false
    network.textContent = label('loading')
    try {
      const snapshot = await fetchLibrary(path)
      populate(snapshot.resources)
      const time = document.createElement('time')
      time.dateTime = snapshot.syncedAt
      time.textContent = formatDate(language, snapshot.syncedAt.slice(0, 10))
      const [before, after] = label('updated').split('{date}')
      date.replaceChildren(before, time, after)
      date.hidden = false
      network.hidden = true
    } catch {
      network.textContent = label('unavailable')
      retry.hidden = false
    }
  }

  function chooseTopic() {
    const topic = catalog.dataset.libraryTopic
    if (!topic) return
    delete catalog.dataset.libraryTopic
    for (const select of Object.values(selects)) select.value = ''
    search.value = ''
    page = 0
    refreshOptions()
    selects.topic.value = topic
    render()
  }

  filters.addEventListener('input', () => {
    page = 0
    render()
  })
  clear.addEventListener('click', () => {
    search.value = ''
    for (const select of Object.values(selects)) select.value = ''
    page = 0
    render()
    search.focus()
  })
  more.addEventListener('click', () => {
    page++
    render(true)
  })
  previous.addEventListener('click', () => {
    page--
    render(true)
  })
  retry.addEventListener('click', () => { void load() })
  catalog.addEventListener('library-topic', chooseTopic)
  populate()
  chooseTopic()
  if (catalog.hasAttribute('data-library-sync')) void load().then(chooseTopic)
}
