import { normalizeSearch } from './lib/core'

export function enhanceAct() {
  const controls = document.querySelector<HTMLElement>('[data-act-controls]')
  const status = document.querySelector<HTMLElement>('[data-act-status]')
  if (controls && status) {
    const recipes = Array.from(document.querySelectorAll<HTMLElement>('.act-recipe'), element => ({
      element,
      ingredients: normalizeSearch(element.querySelector('h3')!.textContent + ' ' + element.lastElementChild!.textContent),
    }))
    const field = (name: string) => controls.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`)!.value
    const filter = () => {
      const words = normalizeSearch(field('ingredient')).split(/\s+/).filter(Boolean)
      const minutes = Number(field('minutes'))
      const kind = field('kind')
      const method = field('method')
      const budget = field('budget')
      let count = 0
      for (const { element, ingredients } of recipes) {
        const data = element.dataset
        const match = (!minutes || Number(data.minutes) <= minutes)
          && (!kind || data.kinds!.split(' ').includes(kind))
          && (!method || data.method === method)
          && (!budget || data.budget === budget)
          && words.every(word => ingredients.includes(word))
        element.hidden = !match
        if (match) count++
      }
      status.textContent = count
        ? status.dataset.count!.replace('{n}', String(count)).replace('{total}', String(recipes.length))
        : status.dataset.empty!
    }
    controls.addEventListener('input', filter)
    controls.hidden = false
  }

  const checkboxes = Array.from(document.querySelectorAll<HTMLInputElement>('[data-grocery]'))
  const clear = document.querySelector<HTMLButtonElement>('[data-grocery-clear]')
  if (!clear || !checkboxes.length) return
  const storageKey = 'someone-act-groceries'
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(stored)) for (const item of checkboxes) item.checked = stored.includes(item.dataset.grocery)
  } catch { /* The checklist remains usable if browser storage is unavailable. */ }
  const save = () => {
    const checked = checkboxes.filter(item => item.checked).map(item => item.dataset.grocery)
    try {
      if (checked.length) localStorage.setItem(storageKey, JSON.stringify(checked))
      else localStorage.removeItem(storageKey)
    } catch { /* Keep the current list in the page. */ }
  }
  for (const item of checkboxes) item.addEventListener('change', save)
  clear.addEventListener('click', () => {
    for (const item of checkboxes) item.checked = false
    save()
  })
  clear.hidden = false
}

export function enhanceActPage() {
  const root = document.querySelector<HTMLElement>('[data-act-page]')
  if (!root) return
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  const controls = root.querySelector<HTMLElement>('[data-reference-filter]')
  let revealTarget: (target: HTMLElement) => void = () => {}
  if (controls) {
    const query = controls.querySelector<HTMLInputElement>('[name="query"]')!
    const category = controls.querySelector<HTMLSelectElement>('[name="category"]')!
    const status = controls.querySelector<HTMLSelectElement>('[name="status"]')!
    const count = controls.querySelector<HTMLElement>('[data-reference-count]')!
    const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-reference-group]'))
    const terms = (input: string) => normalizeSearch(input).replace(/\be[\s-]+(?=\d)/g, 'e').match(/[a-z0-9]+/g) ?? []
    const entries = Array.from(root.querySelectorAll<HTMLDetailsElement>('[data-reference]'), element => ({
      element,
      words: terms(element.dataset.keywords!),
      categories: element.dataset.categories!.split(' '),
    }))
    const update = () => {
      const tokens = terms(query.value)
      let visible = 0
      for (const { element, words, categories } of entries) {
        const match = (!category.value || categories.includes(category.value))
          && (!status.value || element.dataset.status === status.value)
          && tokens.every(token => words.some(word => word.startsWith(token)))
        element.hidden = !match
        if (match) visible++
      }
      for (const group of groups) group.hidden = !group.querySelector('[data-reference]:not([hidden])')
      count.textContent = visible
        ? count.dataset.template!.replace('{n}', String(visible)).replace('{total}', String(entries.length))
        : count.dataset.empty!
    }
    revealTarget = target => {
      if (!target.closest('[hidden]')) return
      query.value = category.value = status.value = ''
      update()
    }
    controls.addEventListener('input', update, options)
    update()
    controls.hidden = false
  }

  const followFragment = () => {
    const target = document.getElementById(location.hash.slice(1))
    if (!target || !root.contains(target)) return
    if (target.dataset.destination) {
      window.location.replace(target.dataset.destination)
      return
    }
    revealTarget(target)
    const details = target.closest('details')
    if (details) details.open = true
    if (target.id === 'guide' || target.id === 'act-situations') return
    void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (listeners.signal.aborted || location.hash !== '#' + target.id) return
      const { top } = target.getBoundingClientRect()
      if (top < 0 || top > window.innerHeight * .75) target.scrollIntoView()
    }))
  }
  followFragment()
  window.addEventListener('hashchange', followFragment, options)
  if (root.querySelector('[data-act-controls]')) enhanceAct()
  return () => listeners.abort()
}
