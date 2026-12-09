import { createSearch, type SearchTerms } from './lib/search'

export function enhanceSearch(search: HTMLElement) {
  const control = search.querySelector<HTMLElement>('[data-search-control]')!
  const input = control.querySelector('input')!
  const results = search.querySelector<HTMLElement>('.search-results')!
  const status = search.querySelector<HTMLElement>('[data-search-count]')!
  const suggestion = search.querySelector<HTMLButtonElement>('[data-search-suggestion]')!
  const site = control.querySelector<HTMLAnchorElement>('[data-search-site]')!
  const url = new URL(location.href)
  const scoped = url.searchParams.get('scope') === 'act'
  const entries = Array.from(results.querySelectorAll('li'), item => ({
    item,
    title: item.querySelector('a')!.textContent,
    description: item.lastElementChild!.textContent,
    body: item.dataset.body,
    keywords: item.dataset.keywords,
  }))
  const candidates = scoped ? entries.filter(entry => entry.item.dataset.scope === 'act') : entries
  const terms = JSON.parse(search.dataset.searchTerms!) as SearchTerms
  const rank = createSearch(candidates, terms)
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  let correction = ''
  // The library joins the results from the first query, loaded on demand to keep the page's initial script small.
  const libraryRoot = search.querySelector<HTMLElement>('[data-library-search]')
  let library: Promise<(query: string) => void> | undefined
  const searchLibrary = (query: string) => {
    if (libraryRoot && (library || query)) (library ??= import('./enhanceLibrarySearch')
      .then(module => module.enhanceLibrarySearch(libraryRoot, terms, scoped ? 'act' : undefined)))
      .then(show => show(input.value.trim()), console.error)
  }

  const update = () => {
    const query = input.value.trim()
    const ranked = query ? rank(query) : { results: candidates, partial: false, suggestion: '' }
    const matches = new Set(ranked.results)
    for (const entry of entries) entry.item.hidden = !matches.has(entry)
    results.classList.toggle('has-query', Boolean(query || scoped))
    results.append(...ranked.results.map(entry => entry.item))
    const count = ranked.results.length
    status.textContent = ranked.partial ? `${results.dataset.partial} (${count})` : count ? String(count) : status.dataset.empty!
    correction = ranked.suggestion
    suggestion.hidden = !correction
    if (correction) suggestion.textContent = `${suggestion.dataset.label} “${correction}”`
    if (query) url.searchParams.set('q', query)
    else url.searchParams.delete('q')
    history.replaceState(null, '', url)
    if (scoped) site.search = query ? 'q=' + encodeURIComponent(query) : ''
    searchLibrary(query)
  }
  site.hidden = !scoped
  input.value = (url.searchParams.get('q') ?? input.value).slice(0, input.maxLength)
  input.addEventListener('input', update, options)
  input.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return
    const first = results.querySelector<HTMLAnchorElement>('li:not([hidden]) a')
    if (!first) return
    event.preventDefault()
    first.focus()
  }, options)
  suggestion.addEventListener('click', () => {
    input.value = correction
    update()
    input.focus()
  }, options)
  if (input.value || scoped) update()
  control.hidden = false
  return () => listeners.abort()
}
