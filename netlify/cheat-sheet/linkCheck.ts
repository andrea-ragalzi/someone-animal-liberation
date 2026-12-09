import { Resolver } from 'node:dns/promises'
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import ipaddr from 'ipaddr.js'
import type { LinkStatus } from './sync'
import { normalizeUrl } from './urls'

function publicAddress(address: string) {
  return ipaddr.process(address).range() === 'unicast'
}

const restrictedDomains = ['happycow.net', 'linktr.ee', 'linktree.com']
const publisher = (hostname: string) => hostname.replace(/^www\./, '')
const publisherRedirectHosts: Record<string, string> = {
  'link.springer.com': 'idp.springer.com',
  'www.nature.com': 'idp.nature.com',
}

export function approvedRedirect(source: string, final: string, expected?: string) {
  if (expected) {
    const actual = new URL(final)
    const target = new URL(expected)
    if (actual.protocol !== target.protocol) return false
    if (['link.springer.com', 'www.nature.com'].includes(actual.hostname) && actual.hostname === target.hostname
      && actual.searchParams.get('error') === 'cookies_not_supported') {
      actual.searchParams.delete('error')
      actual.searchParams.delete('code')
    }
    return actual.href === target.href
  }
  const original = new URL(source)
  const destination = new URL(final)
  const platformAlias = (original.hostname === 'youtu.be' && publisher(destination.hostname) === 'youtube.com')
    || (original.hostname === 'discord.gg' && publisher(destination.hostname) === 'discord.com' && destination.pathname.startsWith('/invite/'))
  return (platformAlias || publisher(original.hostname) === publisher(destination.hostname))
    && (original.protocol !== 'https:' || destination.protocol === 'https:')
    && (original.pathname === '/' || destination.pathname !== '/' || Boolean(destination.search))
}

type Probe = { status: number; location?: string; language?: string }

function languageCode(value?: string) {
  try {
    return value ? new Intl.Locale(value.trim()).baseName : undefined
  } catch {
    return undefined
  }
}

async function probe(url: URL, method: 'HEAD' | 'GET', signal: AbortSignal): Promise<Probe> {
  const hostname = url.hostname.replace(/^\[|\]$/g, '')
  if (ipaddr.isValid(hostname)) throw new Error('Links must use a public DNS name')
  if (restrictedDomains.some(domain => hostname === domain || hostname.endsWith('.' + domain))) {
    throw new Error('Automated checks are unavailable for this service')
  }
  const resolver = new Resolver({ timeout: 1_000, tries: 1 })
  const results = await Promise.allSettled([resolver.resolve4(hostname), resolver.resolve6(hostname)])
  const addresses = results.flatMap((result, index) => result.status === 'fulfilled'
    ? result.value.map(address => ({ address, family: index === 0 ? 4 : 6 })) : [])
  signal.throwIfAborted()
  const address = addresses.find(record => publicAddress(record.address))
  if (!address || addresses.some(record => !publicAddress(record.address))) throw new Error('Non-public link destination')

  const request = url.protocol === 'https:' ? httpsRequest : httpRequest
  return new Promise<Probe>((resolve, reject) => {
    const connection = request(url, {
      method, signal, agent: false, family: address.family,
      lookup: (_host, _options, callback) => callback(null, address.address, address.family),
      headers: { 'User-Agent': 'Someone resource link checker (+https://someone-animal-liberation.netlify.app)' },
    }, response => {
      const status = response.statusCode ?? 0
      const location = response.headers.location
      const preferred = response.headers['content-language']
      const finish = (language?: string) => {
        resolve({ status, location, language: languageCode(language) })
        response.destroy()
      }
      if (method === 'HEAD' || status < 200 || status >= 300 || !response.headers['content-type']?.includes('text/html')) {
        finish(preferred)
        return
      }
      let sample = ''
      response.setEncoding('utf8')
      response.on('data', (data: string) => {
        sample += data.slice(0, 8192 - sample.length)
        const markup = sample.match(/<html\b[^>]*\blang\s*=\s*["']?([\w-]+)/i)?.[1]
        if (markup || sample.length >= 8192 || /<\/head>/i.test(sample)) finish(markup ?? preferred)
      })
      response.on('end', () => finish(preferred))
      response.on('error', reject)
    })
    connection.on('error', reject)
    connection.end()
  })
}

export type LinkInspection = { status: LinkStatus; destination?: string; language?: string }

export async function inspectLink(source: string, expected?: string): Promise<LinkInspection> {
  const signal = AbortSignal.timeout(4_000)
  let current = source
  try {
    for (let hop = 0; hop <= 5; hop++) {
      const url = new URL(current)
      let response = await probe(url, expected ? 'HEAD' : 'GET', signal)
      if (expected && [403, 405, 501].includes(response.status)) response = await probe(url, 'GET', signal)
      if (response.status >= 200 && response.status < 300) {
        return approvedRedirect(source, current, expected)
          ? { status: 'ok', destination: current, language: response.language } : { status: 'dead' }
      }
      if ([301, 302, 303, 307, 308].includes(response.status) && response.location) {
        const redirected = new URL(response.location, url)
        if (!response.location.includes('#')) redirected.hash = url.hash
        const destination = normalizeUrl(redirected.href)
        if (!destination || (!expected && !approvedRedirect(source, destination))) return { status: 'dead' }
        if (expected) {
          const approvedHost = new URL(expected).hostname
          const allowed = [publisher(approvedHost), publisher(new URL(source).hostname), publisherRedirectHosts[approvedHost]]
          if (!allowed.includes(publisher(redirected.hostname)) || redirected.protocol !== 'https:') return { status: 'dead' }
        }
        current = destination
      } else {
        return { status: [404, 410].includes(response.status) ? 'dead' : 'unknown' }
      }
    }
    return { status: 'dead' }
  } catch {
    return { status: 'unknown' }
  }
}

export const verifyLink = async (source: string, expected: string) => (await inspectLink(source, expected)).status
