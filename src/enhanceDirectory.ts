// The complete directory is readable without JavaScript.
export function enhanceDirectory() {
  const form = document.querySelector<HTMLFormElement>('[data-directory-filters]')
  if (!form || !form.hidden) return
  const fields = Array.from(form.querySelectorAll('select'))
  const status = form.querySelector<HTMLElement>('[role="status"]')!
  const listings = Array.from(document.querySelectorAll<HTMLElement>('[data-directory-listing]'))

  function applyFilters() {
    let count = 0
    for (const listing of listings) {
      const match = fields.every(({ name, value }) =>
        !value || listing.dataset[name]?.split(' ').includes(value))
      listing.hidden = !match
      if (match) count++
    }
    status.textContent = count
      ? status.dataset.template!.replace('{n}', String(count)).replace('{total}', String(listings.length))
      : status.dataset.empty!
  }

  form.addEventListener('change', applyFilters)
  form.addEventListener('submit', event => event.preventDefault())
  form.addEventListener('reset', event => {
    event.preventDefault()
    for (const field of fields) field.value = ''
    applyFilters()
  })
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(window.location.hash.slice(1))
    if (target?.closest('[data-directory-listing][hidden]')) {
      form.reset()
      target.scrollIntoView()
    }
  })
  applyFilters()
  form.hidden = false
}
