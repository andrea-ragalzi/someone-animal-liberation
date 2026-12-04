import { catalogueMatcher } from './lib/animalUseSearch'
import { shareableFragment } from './lib/core'
import { languages } from './types'

export function enhanceAnimalUse() {
  const page = document.querySelector<HTMLElement>('[data-animal-use]')
  if (!page) return
  const language = languages.find(code => code === page.dataset.language) ?? 'en'
  const { count = '', empty = '', copied = '', copyError = '' } = page.dataset
  const filter = page.querySelector<HTMLElement>('[data-case-filter]')!
  const input = filter.querySelector('input')!
  const status = filter.querySelector<HTMLElement>('[role="status"]')!
  const clear = filter.querySelector<HTMLButtonElement>('[data-clear-search]')!
  const areas = Array.from(page.querySelectorAll<HTMLElement>('.animal-use-area, .animal-use-subarea'))
  const search = catalogueMatcher(language)
  const entries = Array.from(page.querySelectorAll<HTMLDetailsElement>('.animal-case'), item => ({
    item,
    words: search.words([
      item.querySelector('.animal-case-title')?.textContent,
      item.querySelector('.animal-case-species')?.textContent,
      item.querySelector('[data-case-description]')?.textContent,
      item.dataset.keywords,
    ].join(' ')),
  }))

  const applyFilter = () => {
    const query = search.words(input.value)
    let shown = 0
    for (const { item, words } of entries) {
      item.hidden = !search.matches(words, query)
      if (!item.hidden) shown += 1
    }
    for (const area of areas) area.hidden = !area.querySelector('.animal-case:not([hidden])')
    clear.hidden = input.value.length === 0
    status.textContent = !query.length ? '' : shown
      ? count.replace('{n}', String(shown)).replace('{total}', String(entries.length))
      : empty
  }

  function goToTarget(hash: string) {
    const id = shareableFragment(hash).slice(1)
    const target = document.getElementById(id)
    if (!target || !page?.contains(target)) return
    if (target.closest('[hidden]')) {
      input.value = ''
      applyFilter()
    }
    if (target instanceof HTMLDetailsElement) {
      target.open = true
      target.querySelector('summary')?.focus({ preventScroll: true })
      target.scrollIntoView()
    } else if (target.matches('h2')) {
      target.focus({ preventScroll: true })
      target.scrollIntoView()
    }
  }

  const handlers = new AbortController()
  const options = { signal: handlers.signal }
  input.addEventListener('input', applyFilter, options)
  clear.addEventListener('click', () => {
    input.value = ''
    applyFilter()
    input.focus()
  }, options)
  filter.hidden = false
  applyFilter()

  window.addEventListener('hashchange', () => goToTarget(window.location.hash), options)
  page.addEventListener('click', async event => {
    if (!(event.target instanceof Element)) return
    const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    if (anchor && anchor.hash === window.location.hash) goToTarget(anchor.hash)
    const button = event.target.closest<HTMLButtonElement>('[data-copy-case]')
    if (!button) return
    const entry = button.closest('.animal-case')!
    const link = entry.querySelector<HTMLAnchorElement>('[data-case-link]')!
    const feedback = entry.querySelector<HTMLElement>('[data-copy-status]')!
    try {
      await navigator.clipboard.writeText(link.href)
      feedback.textContent = copied
    } catch {
      feedback.textContent = copyError
    }
  }, options)
  if (navigator.clipboard) {
    for (const button of page.querySelectorAll<HTMLButtonElement>('[data-copy-case]')) button.hidden = false
  }
  goToTarget(window.location.hash)

  return () => handlers.abort()
}
