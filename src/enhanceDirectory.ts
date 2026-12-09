// The complete directory is readable without JavaScript.
const names = ['activity', 'location', 'participation'] as const

export function enhanceDirectory() {
  const form = document.querySelector<HTMLFormElement>('[data-directory-filters]')
  if (!form || !form.hidden) return
  const root = form.closest<HTMLElement>('.group-finder')!
  const status = form.querySelector<HTMLElement>('[role="status"]')!
  const listings = Array.from(root.querySelectorAll<HTMLElement>('[data-directory-listing]'))
  const more = root.querySelector<HTMLElement>('[data-directory-more]')!
  const moreButton = more.querySelector('button')!
  // Without a limit every match is shown.
  const limit = Number(form.dataset.limit) || Infinity
  let expanded = false

  const read = (name: string) => String(new FormData(form).get(name) ?? '')
  function write(name: string, value: string) {
    for (const control of Array.from(form!.elements) as HTMLInputElement[]) {
      if (control.name !== name) continue
      if (control.type === 'radio') control.checked = control.value === value
      else control.value = value
    }
  }

  function applyFilters() {
    let count = 0
    for (const listing of listings) {
      const match = names.every(name => !read(name) || listing.dataset[name]?.split(' ').includes(read(name)))
      if (match) count++
      listing.hidden = !match || (count > limit && !expanded)
    }
    status.textContent = count
      ? status.dataset.template!.replace('{n}', String(count)).replace('{total}', String(listings.length))
      : status.dataset.empty!
    more.hidden = count <= limit || expanded
    moreButton.textContent = more.dataset.template!.replace('{n}', String(count))
  }

  // The address mirrors the filters, so /directory/?activity=outreach opens already filtered and can be shared.
  function remember() {
    const query = new URLSearchParams(names.flatMap(name => read(name) ? [[name, read(name)]] : []))
    history.replaceState(null, '', window.location.pathname + (query.size ? `?${query}` : '') + window.location.hash)
  }
  function choose(values: URLSearchParams) {
    for (const name of names) {
      const value = values.get(name) ?? ''
      const valid = Array.from(form!.elements).some(control => (control as HTMLInputElement).name === name && (control as HTMLInputElement).value === value)
      write(name, valid ? value : '')
    }
    expanded = false
    remember()
    applyFilters()
  }

  for (const name of names) {
    const value = new URLSearchParams(window.location.search).get(name)
    if (value) write(name, value)
  }
  form.addEventListener('change', () => { expanded = false; remember(); applyFilters() })
  form.addEventListener('submit', event => event.preventDefault())
  form.addEventListener('reset', event => { event.preventDefault(); choose(new URLSearchParams()) })
  moreButton.addEventListener('click', () => { expanded = true; applyFilters() })

  // Where the page embeds the finder, links to a filtered directory narrow the list in place.
  if (form.dataset.limit) {
    document.addEventListener('click', event => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="/directory/?"]')
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      choose(new URL(link.href).searchParams)
      root.closest('section')?.scrollIntoView({ block: 'start' })
    })
  }

  window.addEventListener('hashchange', () => {
    const target = document.getElementById(window.location.hash.slice(1))
    if (target?.closest('[data-directory-listing][hidden]')) {
      choose(new URLSearchParams())
      expanded = true
      applyFilters()
      target.scrollIntoView()
    }
  })
  applyFilters()
  form.hidden = false
}
