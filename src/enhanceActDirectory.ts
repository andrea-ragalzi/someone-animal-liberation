import { createSearch, words, type SearchTerms } from './lib/search'

const pageSize = 12

export function enhanceActDirectory(root: HTMLElement, listeners: AbortController) {
  const controls = root.querySelector<HTMLElement>('[data-resource-controls]')!
  const form = root.querySelector<HTMLFormElement>('[data-resource-search]')!
  const query = form.querySelector<HTMLInputElement>('input')!
  const fields = Array.from(controls.querySelectorAll<HTMLSelectElement>('select'))
  const panel = root.querySelector<HTMLDetailsElement>('[data-resource-facets]')!
  const activeFilters = root.querySelector<HTMLElement>('[data-active-filters]')!
  const locationHint = root.querySelector<HTMLElement>('[data-resource-location]')!
  const countryField = fields.find(field => field.name === 'country')!
  const regionField = fields.find(field => field.name === 'region')!
  const countryNames = Array.from(countryField.options).filter(option => option.value).map(option => ({
    code: option.value, label: option.text, phrase: words(option.text).join(' '),
  })).sort((a, b) => b.phrase.length - a.phrase.length)
  const status = root.querySelector<HTMLElement>('[data-resource-status]')!
  const list = root.querySelector<HTMLElement>('[data-resource-list]')!
  const reset = root.querySelector<HTMLButtonElement>('[data-resource-reset]')!
  const more = root.querySelector<HTMLButtonElement>('[data-resource-more]')!
  const options = { signal: listeners.signal }
  const countryRegions: Record<string, string> = JSON.parse(root.dataset.countryRegions!)
  const terms: SearchTerms = JSON.parse(root.dataset.searchTerms!)
  const stop = terms.stop.split(' ')
  const soft = terms.soft.split(' ')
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
  panel.open = location.hash === '#resource-filters' || fields.some(field => field.value)
  const localizedDestinations = entries.flatMap(({ element }) => {
    if (!element.dataset.countryLinks && !element.dataset.languageLinks) return []
    const link = element.querySelector<HTMLAnchorElement>('[data-resource-external]')!
    return [{
      link, defaultUrl: link.href,
      countries: JSON.parse(element.dataset.countryLinks ?? '{}') as Record<string, string>,
      languages: JSON.parse(element.dataset.languageLinks ?? '{}') as Record<string, string>,
    }]
  })

  let limit = pageSize
  let visible: typeof entries = []
  function render() {
    const filters = Object.fromEntries(fields.map(field => [field.name, field.value]))
    const value = query.value.trim()
    const normalized = ' ' + words(value).join(' ') + ' '
    const namedCountry = countryNames.find(country => normalized.includes(' ' + country.phrase + ' '))
    const inferred = !filters.country && !filters.region ? namedCountry : undefined
    const country = filters.country || inferred?.code || ''
    const expression = namedCountry && namedCountry.code === country
      ? normalized.replace(' ' + namedCountry.phrase + ' ', ' ')
      : normalized
    // "Near me" is a request for a place finder. Someone never requests the reader's location.
    const search = expression.replace(/\b(near me|cerca de mi|vicino a me)\b/g, '').trim()
    const activeCount = Object.values(filters).filter(Boolean).length
    activeFilters.textContent = activeCount ? ` (${activeCount})` : ''
    locationHint.hidden = !inferred
    if (inferred) locationHint.textContent = locationHint.dataset.template!.replace('{country}', inferred.label)
    for (const { link, defaultUrl, countries, languages } of localizedDestinations) {
      link.href = languages[filters.lang] ?? countries[country] ?? defaultUrl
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
      if (data.actResult === 'guidance') return Boolean(search && !filters.lang && !filters.type)
      if (filters.lang && !matches('lang', filters.lang)) return false
      if (filters.type && data.resourceType !== filters.type) return false
      if (data.worldwide) return true
      if (country) return matches('country', country) || matches('region', countryRegions[country])
      if (filters.region === 'worldwide') return false
      return !filters.region || matches('region', filters.region)
        || data.country?.split(' ').some(code => countryRegions[code] === filters.region)
    })
    const meaningful = words(search).filter(word => !stop.includes(word))
    // A query made only of generic words plus a place ("vegan products in Argentina") asks for everything there.
    const locationOnly = Boolean(country || filters.region) && meaningful.every(word => soft.includes(word))
    const ranked = meaningful.length && !locationOnly ? createSearch(candidates, terms)(search) : { results: candidates, partial: false }
    const specific = ({ element }: typeof entries[number]) => 2 * Number(Boolean(country && element.dataset.country?.split(' ').includes(country)))
      || Number(Boolean(element.dataset.actResult === 'resource' && !element.dataset.worldwide))
    const results = (!value || inferred || locationOnly) && (country || filters.region) ? [...ranked.results].sort((a, b) => specific(b) - specific(a)) : ranked.results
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
    // Name the active filters next to the count, so a filtered list never looks like the whole catalogue.
    const applied = fields.filter(field => field.value).map(field => field.selectedOptions[0].text)
    const count = [status.dataset.count!.replace('{n}', String(results.length)), ...applied].join(' · ')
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
    if (field instanceof HTMLSelectElement && field.name === 'region') countryField.value = ''
    if (field instanceof HTMLSelectElement && field.name === 'country' && field.value) regionField.value = ''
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
  if (location.hash === '#resource-filters') panel.scrollIntoView()
}
