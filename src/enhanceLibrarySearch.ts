// Library results on the site search page. Loaded on the first query, so the search page keeps its small
// initial script. The same multilingual ranking as the guide search is used, with library labels in all three
// languages as keywords. Filters are built from the current matches only.
import { formats, pathsOf, type LibraryPath, type LibraryResource } from './data/library'
import { resourceTitle } from './data/library'
import { formatLabels } from './i18n/library'
import { bundledResources, combine, fetchLibrary, languageName, libraryLabel, readerOrder, renderEntry, searchDescription, searchKeywords } from './lib/library'
import { createSearch, type SearchTerms } from './lib/search'
import { local, type Language } from './types'

const step = 6
type Facet = 'path' | 'format' | 'language'

export function enhanceLibrarySearch(root: HTMLElement, terms: SearchTerms, scope?: LibraryPath) {
  const language = document.documentElement.lang as Language
  const label = (key: Parameters<typeof libraryLabel>[1]) => libraryLabel(language, key)
  const pathNames = JSON.parse(root.dataset.paths!) as Record<LibraryPath, string>
  const filters = root.querySelector<HTMLElement>('[data-library-search-filters]')!
  const status = root.querySelector<HTMLElement>('[data-library-search-status]')!
  const results = root.querySelector<HTMLUListElement>('[data-library-search-results]')!
  const more = root.querySelector<HTMLButtonElement>('[data-library-search-more]')!
  const values: Record<Facet, (resource: LibraryResource) => string[]> = {
    path: resource => pathsOf(resource),
    format: resource => [resource.format],
    language: resource => [resource.language],
  }
  const names: Record<Facet, (value: string) => string> = {
    path: value => pathNames[value as LibraryPath],
    format: value => local(formatLabels[value as keyof typeof formatLabels], language),
    language: value => languageName(value, language),
  }
  const selects = {} as Record<Facet, HTMLSelectElement>
  const wrappers = {} as Record<Facet, HTMLLabelElement>
  for (const facet of Object.keys(values) as Facet[]) {
    const wrapper = document.createElement('label')
    const select = document.createElement('select')
    select.className = 'field'
    select.name = `library-${facet}`
    wrapper.append(label(facet), select)
    selects[facet] = select
    wrappers[facet] = wrapper
    filters.append(wrapper)
  }

  type Entry = { resource: LibraryResource; title: string; keywords: string; description: string }
  let rank = createSearch<Entry>([], terms)
  let query = ''
  let shown = step

  function index(resources: LibraryResource[]) {
    const entries = readerOrder(resources, language).filter(resource => !scope || pathsOf(resource).includes(scope)).map(resource => ({
      resource, title: resourceTitle(resource, language), keywords: searchKeywords(resource), description: searchDescription(resource),
    }))
    rank = createSearch(entries, terms)
  }

  function render() {
    const ranked = query ? rank(query) : { results: [], partial: false }
    const found = ranked.partial ? [] : ranked.results
    const matches = (entry: Entry, except?: Facet) => (Object.keys(selects) as Facet[])
      .every(facet => facet === except || !selects[facet].value || values[facet](entry.resource).includes(selects[facet].value))
    for (const facet of Object.keys(selects) as Facet[]) {
      const pool = found.filter(entry => matches(entry, facet))
      const counts = new Map<string, number>()
      for (const { resource } of pool) for (const value of values[facet](resource)) counts.set(value, (counts.get(value) ?? 0) + 1)
      const order = facet === 'path' ? Object.keys(pathNames) : facet === 'format' ? [...formats] : undefined
      const options = [...counts].sort(order ? (a, b) => order.indexOf(a[0]) - order.indexOf(b[0])
        : (a, b) => Number(b[0] === language) - Number(a[0] === language) || names[facet](a[0]).localeCompare(names[facet](b[0]), language))
      const selected = selects[facet].value
      selects[facet].length = 0
      selects[facet].add(new Option(`${label('any')} (${pool.length})`, ''))
      for (const [value, count] of options) selects[facet].add(new Option(`${names[facet](value)} (${count})`, value))
      selects[facet].value = counts.has(selected) ? selected : ''
      wrappers[facet].hidden = !selects[facet].value && options.every(([, count]) => count === pool.length)
    }
    const visible = found.filter(entry => matches(entry))
    results.replaceChildren(...visible.slice(0, shown).map(({ resource }) => renderEntry(resource, language, { report: false })))
    status.textContent = visible.length === 1 ? label('libraryCountOne') : label('libraryCount').replace('{count}', String(visible.length))
    more.hidden = visible.length <= shown
    root.hidden = !query || !found.length
  }

  filters.addEventListener('input', () => {
    shown = step
    render()
  })
  more.addEventListener('click', () => {
    const first = shown
    shown += step
    render()
    results.children[first]?.querySelector('a')?.focus()
  })
  index(bundledResources())
  void fetchLibrary().then(snapshot => {
    index(combine(bundledResources(), snapshot.resources))
    render()
  }).catch(() => {})

  return (value: string) => {
    if (value === query) return
    query = value
    shown = step
    render()
  }
}
