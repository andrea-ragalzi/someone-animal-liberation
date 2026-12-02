import '@fontsource-variable/manrope/wght.css'
import '@fontsource-variable/playfair-display/wght.css'
import '@fontsource-variable/playfair-display/wght-italic.css'
import './styles.css'
import { shareableFragment } from './lib/core'

const base = import.meta.env.BASE_URL
const renderedPath = document.getElementById('root')?.dataset.renderedPath
const path = window.location.pathname === base ? `${base}en` : window.location.pathname.replace(/\/$/, '')
const needsClient = !renderedPath || renderedPath !== path || path.endsWith('/search')

if (needsClient) {
  void import('./client')
} else {
  const languageLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.languages a[href]'), link => ({
    link,
    destination: link.getAttribute('href')!,
  }))
  const updateLanguageLinks = () => {
    const fragment = shareableFragment(window.location.hash)
    for (const { link, destination } of languageLinks) link.setAttribute('href', destination + fragment)
  }
  updateLanguageLinks()
  window.addEventListener('hashchange', updateLanguageLinks)
}
