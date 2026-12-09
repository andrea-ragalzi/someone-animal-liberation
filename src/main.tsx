import '@fontsource-variable/manrope/wght.css'
import '@fontsource-variable/fraunces/wght.css'
import './styles.css'
import { preferredLanguage, shareableFragment } from './lib/core'
import { rememberLandingReferrer } from './lib/analyticsReferrer'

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

const websiteId: string = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim() ?? ''
const analyticsEnabled = import.meta.env.PROD && import.meta.env.MODE === 'production'
    && location.origin === 'https://someone-animal-liberation.netlify.app'
    && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(websiteId)
if (analyticsEnabled && negotiated === 'en') {
  void import('./analytics').then(({ startAnalytics }) => startAnalytics(websiteId)).catch(() => {})
}

if (negotiated !== 'en') {
  if (analyticsEnabled) rememberLandingReferrer()
  window.location.replace(`${base}${negotiated}/${window.location.search}${window.location.hash}`)
} else if (needsClient) {
  void import('./client').catch(clientUnavailable)
} else {
  const updateLanguageLinks = () => {
    const fragment = shareableFragment(location.hash)
    for (const link of document.querySelectorAll('.languages a[href]')) {
      link.setAttribute('href', link.getAttribute('href')!.split('#')[0] + fragment)
    }
  }
  updateLanguageLinks()
  window.addEventListener('hashchange', updateLanguageLinks)
  if (document.querySelector('.journey, [data-video]')) {
    void import('./enhance').then(({ enhance }) => enhance()).catch(clientUnavailable)
  }
  if (document.querySelector('[data-page-share]')) {
    void import('./enhancePageShare').then(({ pageSharing }) => pageSharing()).catch(clientUnavailable)
  }
  const search = document.querySelector<HTMLElement>('.search-guide')
  if (search) void import('./enhanceSearch').then(({ enhanceSearch }) => enhanceSearch(search)).catch(clientUnavailable)
  if (document.querySelector('[data-directory-filters]')) void import('./enhanceDirectory').then(({ enhanceDirectory }) => enhanceDirectory()).catch(clientUnavailable)
  if (document.querySelector('[data-act-page]')) void import('./enhanceAct').then(({ enhanceActPage }) => enhanceActPage()).catch(clientUnavailable)
  if (path.endsWith('/animal-use')) void import('./enhanceAnimalUse').then(({ enhanceAnimalUse }) => enhanceAnimalUse())
}
