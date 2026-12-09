const tracking = /^(utm_.+|fbclid|gclid|mc_cid|mc_eid)$/i

export function normalizeUrl(input: string): string | undefined {
  try {
    const url = new URL(input.trim())
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return
    for (const key of [...url.searchParams.keys()]) {
      if (tracking.test(key)) url.searchParams.delete(key)
    }
    return url.href
  } catch {
    return undefined
  }
}

// Keep the navigable URL intact. Ignore common aliases only when comparing links.
export function resourceIdentity(input: string): string | undefined {
  const normalized = normalizeUrl(input)
  if (!normalized) return
  const url = new URL(normalized)
  const host = url.host.toLowerCase().replace(/^www\./, '')
  let path = url.pathname.replace(/\/+$/, '')
  const video = host === 'youtu.be' ? path.slice(1) : host === 'youtube.com' ? url.searchParams.get('v') : null
  if (video && /^[A-Za-z0-9_-]{11}$/.test(video)) return `youtube.com/watch?v=${video}`
  const book = /^amazon\.[a-z.]+$/.test(host) && path.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/i)?.[1]
  if (book) return `amazon/dp/${book.toUpperCase()}`
  if (host === 'reddit.com' && /^\/r\/[^/]+$/i.test(path)) path = path.toLowerCase()
  url.searchParams.sort()
  return host + path + url.search + url.hash
}
