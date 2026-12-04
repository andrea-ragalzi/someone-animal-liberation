import { findEntries } from './lib/search'

export function enhanceSearch(search: HTMLElement) {
  const control = search.querySelector<HTMLElement>('[data-search-control]')!
  const input = control.querySelector('input')!
  const loading = search.querySelector<HTMLElement>('.search-loading')!
  const results = search.querySelector('.search-results')!
  const status = search.querySelector<HTMLElement>('[data-search-count]')!
  const entries = Array.from(results.querySelectorAll('li'), item => ({
    item,
    title: item.querySelector('a')!.textContent ?? '',
    description: item.dataset.description ?? '',
    body: item.dataset.body,
  }))
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  const update = () => {
    const ranked = findEntries(entries, input.value)
    const matches = new Set(ranked)
    for (const entry of entries) entry.item.hidden = !matches.has(entry)
    for (const entry of ranked) results.append(entry.item)
    status.textContent = ranked.length ? String(ranked.length) : status.dataset.empty!
  }
  input.addEventListener('input', update, options)
  input.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return
    const first = results.querySelector<HTMLAnchorElement>('li:not([hidden]) a')
    if (!first) return
    event.preventDefault()
    first.focus()
  }, options)
  if (input.value) update()
  control.hidden = false
  loading.hidden = true
  return () => listeners.abort()
}
