import { createSearch, type SearchTerms } from './lib/search'

const pageSize = 12

export function enhanceActDirectory(root: HTMLElement, listeners: AbortController) {
  const controls = root.querySelector<HTMLElement>('[data-resource-controls]')!
  const form = root.querySelector<HTMLFormElement>('[data-resource-search]')!
  const query = form.querySelector<HTMLInputElement>('input')!
  const fields = Array.from(controls.querySelectorAll<HTMLSelectElement>('select'))
  const status = root.querySelector<HTMLElement>('[data-resource-status]')!
  const list = root.querySelector<HTMLElement>('[data-resource-list]')!
  const reset = root.querySelector<HTMLButtonElement>('[data-resource-reset]')!
  const more = root.querySelector<HTMLButtonElement>('[data-resource-more]')!
  const options = { signal: listeners.signal }
  const countryRegions: Record<string, string> = JSON.parse(root.dataset.countryRegions!)
  const terms: SearchTerms = JSON.parse(root.dataset.searchTerms!)
  const entries = Array.from(list.querySelectorAll<HTMLElement>('[data-act-result]'), element => ({
    element,
    title: element.dataset.title!,
    description: element.dataset.description!,
    keywords: element.dataset.keywords,
  }))
  const url = new URL(location.href)
  query.value = (url.searchParams.get('q') ?? '').slice(0, query.maxLength)
  for (const field of fields) {
    field.value = url.searchParams.get(field.name) ?? ''
    if (field.selectedIndex < 0) field.value = ''
  }
  const localizedDestinations = entries.flatMap(({ element }) => {
    if (!element.dataset.countryLinks) return []
    const link = element.querySelector<HTMLAnchorElement>('[data-resource-external]')!
    return [{ link, defaultUrl: link.href, destinations: JSON.parse(element.dataset.countryLinks) as Record<string, string> }]
  })

  let limit = pageSize
  let visible: typeof entries = []
  function render() {
    const filters = Object.fromEntries(fields.map(field => [field.name, field.value]))
    const value = query.value.trim()
    for (const { link, defaultUrl, destinations } of localizedDestinations) {
      link.href = destinations[filters.country] ?? defaultUrl
    }
    for (const link of document.querySelectorAll<HTMLAnchorElement>('.languages a[href]')) {
      const destination = new URL(link.href)
      for (const [name, value] of Object.entries(filters)) {
        if (value) destination.searchParams.set(name, value)
        else destination.searchParams.delete(name)
      }
      destination.hash = location.hash
      link.href = destination.href
    }
    const candidates = entries.filter(({ element }) => {
      const data = element.dataset
      const matches = (field: string, word: string) => data[field]?.split(' ').includes(word)
      if (filters.category && !matches('category', filters.category)) return false
      if (data.actResult === 'guidance') return Boolean(value && !filters.lang && !filters.type)
      if (filters.lang && !matches('lang', filters.lang)) return false
      if (filters.type && data.resourceType !== filters.type) return false
      if (data.worldwide) return true
      if (filters.country) return matches('country', filters.country) || matches('region', countryRegions[filters.country])
      if (filters.region === 'worldwide') return false
      return !filters.region || matches('region', filters.region)
        || data.country?.split(' ').some(code => countryRegions[code] === filters.region)
    })
    const ranked = value ? createSearch(candidates, terms)(value) : { results: candidates, partial: false }
    const specific = ({ element }: typeof entries[number]) => 2 * Number(Boolean(filters.country && element.dataset.country?.split(' ').includes(filters.country)))
      || Number(Boolean(element.dataset.actResult === 'resource' && !element.dataset.worldwide))
    const results = !value && (filters.country || filters.region) ? [...ranked.results].sort((a, b) => specific(b) - specific(a)) : ranked.results
    visible = results.slice(0, limit)
    const pinned = results.find(entry => entry.element.id && '#' + entry.element.id === location.hash)
    if (pinned && !visible.includes(pinned)) visible.push(pinned)
    const shown = new Set(visible)
    const active = document.activeElement
    for (const entry of entries) entry.element.hidden = !shown.has(entry)
    // Keep already ordered nodes in place so filtering never detaches a focused result.
    let cursor = list.firstElementChild
    for (const { element } of visible) {
      if (element === cursor) cursor = cursor.nextElementSibling
      else list.insertBefore(element, cursor)
    }
    if (active instanceof HTMLElement && document.activeElement !== active && list.contains(active) && !active.closest('[hidden]')) active.focus({ preventScroll: true })
    const count = status.dataset.count!.replace('{n}', String(results.length))
    status.textContent = results.length ? (ranked.partial ? status.dataset.partial + ' · ' + count : count) : status.dataset.empty!
    more.hidden = limit >= results.length
    reset.hidden = !value && !Object.values(filters).some(Boolean)
  }
  function update() {
    url.hash = location.hash
    const values: [string, string][] = [['q', query.value.trim()], ...fields.map((field): [string, string] => [field.name, field.value])]
    for (const [name, value] of values) {
      if (value) url.searchParams.set(name, value)
      else url.searchParams.delete(name)
    }
    history.replaceState(history.state, '', url)
    limit = pageSize
    render()
  }
  controls.addEventListener('input', event => {
    const field = event.target
    if (field instanceof HTMLSelectElement && field.name === 'region') fields.find(select => select.name === 'country')!.value = ''
    if (field instanceof HTMLSelectElement && field.name === 'country' && field.value) fields.find(select => select.name === 'region')!.value = ''
    update()
  }, options)
  form.addEventListener('submit', event => {
    event.preventDefault()
    visible[0]?.element.querySelector('a')?.focus()
  }, options)
  query.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' || !visible.length) return
    event.preventDefault()
    visible[0].element.querySelector('a')?.focus()
  }, options)
  reset.addEventListener('click', () => {
    query.value = ''
    for (const field of fields) field.value = ''
    update()
    query.focus()
  }, options)
  more.addEventListener('click', () => {
    const firstNew = limit
    limit += pageSize
    render()
    visible[firstNew]?.element.querySelector('a')?.focus()
  }, options)
  window.addEventListener('hashchange', render, options)
  render()
  controls.hidden = false
  if (location.hash === '#resource-filters') controls.scrollIntoView()
}
