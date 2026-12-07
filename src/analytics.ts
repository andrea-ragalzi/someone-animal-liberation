import { routes } from './data/routes'
import { takeLandingReferrer } from './lib/analyticsReferrer'
import { languages } from './types'

type Hit = { url: string; referrer: string; name?: string; data?: Record<string, string> }
type Tracker = {
  track: (build: (defaults: { screen: string; language: string }) => object) => Promise<unknown>
}

const pages = new Set(languages.flatMap(language =>
  routes.map(route => route ? `/${language}/${route}/` : `/${language}/`)))
const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign']
const canonicalPath = (pathname: string) => pathname === '/' ? '/en/' : pathname.replace(/\/?$/, '/')

function campaignQuery(url: URL) {
  const params = new URLSearchParams()
  for (const key of campaignKeys) {
    const value = url.searchParams.get(key)
    if (value && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value)) params.set(key, value)
  }
  return params.size ? '?' + params : ''
}

function initialReferrer() {
  const referrer = document.referrer ? new URL(document.referrer) : undefined
  const landingReferrer = takeLandingReferrer(referrer)
  if (landingReferrer || !referrer) return landingReferrer
  if (referrer.origin === location.origin) {
    const path = canonicalPath(referrer.pathname)
    return pages.has(path) ? path : ''
  }
  return /^https?:$/.test(referrer.protocol) ? referrer.origin : ''
}

export function startAnalytics(websiteId: string) {
  const script = document.createElement('script')
  script.src = 'https://cloud.umami.is/script.js'
  script.async = true
  script.referrerPolicy = 'no-referrer'
  Object.assign(script.dataset, {
    websiteId,
    hostUrl: 'https://gateway.umami.is',
    autoTrack: 'false',
    doNotTrack: 'true',
    domains: location.hostname,
  })

  const trackerReady = new Promise<Tracker | undefined>(resolve => {
    script.onload = () => resolve((window as Window & { umami?: Tracker }).umami)
    script.onerror = () => resolve(undefined)
  })

  function send(hit: Hit) {
    void trackerReady.then(tracker => tracker?.track(({ screen, language }) => ({
      website: websiteId,
      hostname: location.hostname,
      screen,
      language,
      ...hit,
    }))).catch(() => { /* An unavailable tracker must not affect navigation. */ })
  }

  let previousPath: string | undefined
  function pageview() {
    const url = new URL(location.href)
    const path = canonicalPath(url.pathname)
    if (path === previousPath || !pages.has(path)) return
    const referrer = previousPath ?? initialReferrer()
    previousPath = path
    send({ url: path + campaignQuery(url), referrer })
  }

  // Native links load a new document. History changes cover client-side routes
  // and Back/Forward, while query-only filter and fragment changes share a pageview.
  for (const method of ['pushState', 'replaceState'] as const) {
    const update = history[method].bind(history)
    history[method] = (...args) => {
      update(...args)
      pageview()
    }
  }
  window.addEventListener('popstate', pageview)

  function linkClick(event: MouseEvent) {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
    const path = canonicalPath(location.pathname)
    if (!link || !pages.has(path)) return

    const track = (name: string, key: string, value: string) =>
      send({ url: path, referrer: '', name, data: { [key]: value } })
    const { analyticsContact, resourceExternal } = link.dataset
    const group = link.closest<HTMLElement>('[data-directory-listing]')?.dataset.directoryListing
    if (analyticsContact) {
      track('contact-click', 'channel', analyticsContact)
    } else if (resourceExternal) {
      track('external-resource-click', 'resource', resourceExternal)
    } else if (group && link.origin !== location.origin && link.protocol === 'https:') {
      track('activism-group-click', 'group', group)
    } else if (link.origin === location.origin) {
      const language = languages.find(code => code === link.hreflang)
      const pathway = /^\/(?:en|it|es)\/(understand|act|defend)\/$/.exec(link.pathname)?.[1]
      if (language && link.closest('.languages')) track('language-change', 'to', language)
      else if (pathway && !link.hash && link.pathname !== path) track('pathway-selection', 'pathway', pathway)
    }
  }

  document.addEventListener('click', linkClick, { capture: true, passive: true })
  document.addEventListener('auxclick', event => {
    if (event.button === 1) linkClick(event)
  }, { capture: true, passive: true })
  pageview()
  document.head.append(script)
}
