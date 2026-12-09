// Loaded on every reading page that has a library, so it stays tiny: the catalogue code is fetched only when a
// reader opens the full catalogue or asks to see every resource on a topic.
export function activateLibrary(catalog: HTMLDetailsElement | null) {
  if (!catalog) return
  const browse = [...catalog.parentElement!.querySelectorAll<HTMLButtonElement>('[data-library-browse]')]
  const onToggle = () => {
    if (!catalog.open) return
    catalog.removeEventListener('toggle', onToggle)
    void import('./enhanceLibrary').then(({ enhanceLibrary }) => {
      if (catalog.isConnected) enhanceLibrary(catalog)
    }).catch(error => console.error('Library catalogue unavailable', error))
  }
  const onBrowse = (event: Event) => {
    catalog.dataset.libraryTopic = (event.currentTarget as HTMLElement).dataset.libraryBrowse
    catalog.dispatchEvent(new Event('library-topic'))
    catalog.open = true
    catalog.scrollIntoView({ block: 'start' })
    catalog.querySelector('summary')!.focus({ preventScroll: true })
  }
  for (const button of browse) {
    button.hidden = false
    button.addEventListener('click', onBrowse)
  }
  catalog.addEventListener('toggle', onToggle)
  if (catalog.open) onToggle()
  return () => {
    catalog.removeEventListener('toggle', onToggle)
    for (const button of browse) button.removeEventListener('click', onBrowse)
  }
}
