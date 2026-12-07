export function enhanceActPage() {
  const root = document.querySelector<HTMLElement>('[data-act-page]')
  if (!root) return
  const listeners = new AbortController()
  const directory = root.querySelector<HTMLElement>('[data-act-directory]')

  const followFragment = () => {
    const target = document.getElementById(location.hash.slice(1))
    if (!target || !root.contains(target)) return
    if (target.dataset.destination) {
      window.location.replace(target.dataset.destination)
      return
    }
    const details = target.closest('details')
    if (details) details.open = true
    void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (listeners.signal.aborted || location.hash !== '#' + target.id) return
      const { top } = target.getBoundingClientRect()
      if (top < 0 || top > window.innerHeight * .75) target.scrollIntoView()
    }))
  }
  if (directory) {
    void import('./enhanceActDirectory').then(({ enhanceActDirectory }) => {
      if (listeners.signal.aborted) return
      enhanceActDirectory(directory, listeners)
      followFragment()
    }).catch(error => console.error(error))
  } else followFragment()
  window.addEventListener('hashchange', followFragment, { signal: listeners.signal })
  return () => listeners.abort()
}
