const key = 'someone.analytics.landing-referrer'

export function rememberLandingReferrer() {
  if (!document.referrer || navigator.doNotTrack === '1') return
  const referrer = new URL(document.referrer)
  if (referrer.origin === location.origin || !/^https?:$/.test(referrer.protocol)) return
  try {
    sessionStorage.setItem(key, referrer.origin)
  } catch {
    // The language redirect still works when browser storage is blocked.
  }
}

export function takeLandingReferrer(referrer?: URL) {
  try {
    const origin = sessionStorage.getItem(key)
    if (origin) sessionStorage.removeItem(key)
    if (referrer?.origin === location.origin && referrer.pathname === '/' && /^\/(it|es)\/$/.test(location.pathname)) {
      return origin ?? ''
    }
  } catch {
    // Fall back to the referrer exposed by the browser.
  }
  return ''
}
