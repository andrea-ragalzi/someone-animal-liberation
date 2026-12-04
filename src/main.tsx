import '@fontsource-variable/manrope/wght.css'
import '@fontsource-variable/fraunces/wght.css'
import './styles.css'
import { preferredLanguage, shareableFragment } from './lib/core'
import { enhance } from './enhance'

const base = import.meta.env.BASE_URL
const renderedPath = document.getElementById('root')?.dataset.renderedPath
const path = window.location.pathname === base ? `${base}en` : window.location.pathname.replace(/\/$/, '')
const needsClient = renderedPath !== path
const clientUnavailable = (error: unknown) => {
  document.documentElement.classList.add('client-unavailable')
  console.error(error)
}
// Only the bare root is negotiated. Every language link points to an explicit /en/, /it/ or /es/ path,
// so a language the reader has chosen is never overridden.
const negotiated = window.location.pathname === base ? preferredLanguage(navigator.languages) : 'en'

if (negotiated !== 'en') {
  window.location.replace(`${base}${negotiated}/${window.location.hash}`)
} else if (needsClient) {
  void import('./client').catch(clientUnavailable)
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
  enhance()
  const search = document.querySelector<HTMLElement>('.search-guide')
  if (search) void import('./enhanceSearch').then(({ enhanceSearch }) => enhanceSearch(search)).catch(clientUnavailable)
  if (path.endsWith('/directory')) void import('./enhanceDirectory').then(({ enhanceDirectory }) => enhanceDirectory()).catch(clientUnavailable)
  if (path.endsWith('/act')) void import('./enhanceAct').then(({ enhanceAct }) => enhanceAct()).catch(clientUnavailable)
  if (path.endsWith('/animal-use')) void import('./enhanceAnimalUse').then(({ enhanceAnimalUse }) => enhanceAnimalUse())
}
