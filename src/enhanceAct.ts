import { normalizeSearch } from './lib/core'

export function enhanceAct() {
  // Revealing the controls and loading fonts can move an initial deep link on small screens.
  const hash = window.location.hash
  const destination = document.getElementById(hash.slice(1))
  if (destination) {
    const align = () => {
      void document.fonts.ready.then(() => requestAnimationFrame(() => {
        if (window.location.hash !== hash) return
        const { top } = destination.getBoundingClientRect()
        if (top < 48 || top > window.innerHeight * 0.75) destination.scrollIntoView()
      }))
    }
    if (document.readyState === 'complete') align()
    else window.addEventListener('load', align, { once: true })
  }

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
