import { type CatalogResource, type CatalogSnapshot } from '../../src/data/cheatSheet'
import type { Candidate } from './workbook'
import { classifyCandidate } from './classification'
import type { LinkInspection } from './linkCheck'
import { normalizeUrl, resourceIdentity } from './urls'
import { classify, mergeDuplicates, type HoldReason } from './editorial'
import type { LibraryResource } from '../../src/data/library'

export type Review = Omit<CatalogResource, 'title' | 'category'> & {
  category?: CatalogResource['category']
  destination?: string
  priority?: number
  title?: string
  canonical?: boolean
  reviewUntil: string
  evidence?: { reference: string; assessment: string }
}
export type LinkStatus = 'ok' | 'dead' | 'unknown'
type LinkCheck = { attemptedAt: string; verifiedAt?: string; destination?: string; language?: string }
export type SyncState = {
  publication: CatalogSnapshot
  checks: Record<string, LinkCheck>
  automatic?: Record<string, Candidate>
  publishedKeys?: Record<string, string>
}

const maxChecksPerRun = 60
const maxConcurrentChecks = 20
const maxLinkAge = 30 * 24 * 60 * 60 * 1_000

export function inDate(review: Review, now: Date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(review.reviewUntil) && review.reviewUntil >= now.toISOString().slice(0, 10)
}

function publishable(review: Review, category: CatalogResource['category'], now: Date) {
  try {
    new Intl.Locale(review.language)
  } catch {
    return false
  }
  const scientific = category === 'studies' || (category === 'nutrition' && review.kind === 'publication')
  return inDate(review, now) && /^(global|[A-Z]{2}|[0-9]{3})$/.test(review.area)
    && (!scientific || Boolean(review.evidence?.assessment.trim() && normalizeUrl(review.evidence.reference)))
}

function reviewKey(url: string, destination: string, canonical = false) {
  return JSON.stringify(canonical ? [url, destination, 'canonical'] : [url, destination])
}

export async function runSync({ authorized, load, read, write, verify, inspect, reviews, now, checkLimit = maxChecksPerRun }: {
  authorized: boolean
  load: () => Promise<Candidate[]>
  read: () => Promise<SyncState | null>
  write: (state: SyncState) => Promise<void>
  verify: (url: string, expected: string) => Promise<LinkStatus>
  inspect?: (url: string) => Promise<LinkInspection>
  checkLimit?: number
  reviews: readonly Review[]
  now: Date
}) {
  if (!authorized) return 'disabled'
  const prior = await read()
  const candidates = await load()
  const byUrl = new Map(candidates.map(item => [item.url, item]))
  const source = new Map(candidates.map(item => [resourceIdentity(item.url), item]))
  const syncedAt = now.toISOString()
  const ranked = reviews.flatMap(review => {
    const url = normalizeUrl(review.url)
    const destination = normalizeUrl(review.destination ?? review.url)
    const candidate = url ? byUrl.get(url) ?? source.get(resourceIdentity(url)) : undefined
    const category = review.category ?? candidate?.category
    if (!url || !destination || !candidate || !category || !publishable(review, category, now)) return []
    const { kind, language, area, description, approach } = review
    return [{
      key: reviewKey(candidate.url, destination, review.canonical), url: review.canonical ? destination : candidate.url, destination, priority: review.priority ?? 0,
      resource: {
        title: review.title ?? candidate.title, url: destination, category, kind, language, area, description, ...(approach && { approach }),
      },
    }]
  }).sort((a, b) => b.priority - a.priority)
  const unique = new Map<string, typeof ranked[number]>()
  for (const item of ranked) if (!unique.has(item.key)) unique.set(item.key, item)

  const reviewed = new Set(reviews.map(review => resourceIdentity(review.url)))
  const automatic = new Map<string, Candidate>()
  if (inspect) {
    for (const [identity, candidate] of source) {
      if (!reviewed.has(identity) && classifyCandidate(candidate)) automatic.set(reviewKey(candidate.url, ''), candidate)
    }
  }

  const checks: SyncState['checks'] = {}
  const queue = [...unique.keys(), ...automatic.keys()]
  for (const key of queue) {
    const check = prior?.checks[key]
    if (check) checks[key] = check
  }
  queue.sort((a, b) => (checks[a]?.attemptedAt ?? '').localeCompare(checks[b]?.attemptedAt ?? ''))
  const pending = queue.slice(0, checkLimit)
  for (let offset = 0; offset < pending.length; offset += maxConcurrentChecks) {
    await Promise.all(pending.slice(offset, offset + maxConcurrentChecks).map(async key => {
      const manual = unique.get(key)
      const candidate = automatic.get(key)
      const result: LinkInspection = manual
        ? { status: await verify(manual.url, manual.destination) }
        : await inspect!(candidate!.url)
      const verified = result.status === 'ok'
        ? { verifiedAt: syncedAt, destination: result.destination, language: result.language }
        : result.status === 'unknown' ? checks[key] : undefined
      checks[key] = { ...verified, attemptedAt: syncedAt }
    }))
  }
  const publishedKeys: Record<string, string> = {}
  const publishedAutomatic: Record<string, Candidate> = {}
  const destinations = new Set<string>()
  const resources: CatalogResource[] = []
  function publish(key: string, resource: CatalogResource, candidate?: Candidate) {
    const identity = resourceIdentity(resource.url)
    if (!identity || !validCheck(checks[key], now) || destinations.has(identity)) return
    destinations.add(identity)
    publishedKeys[resource.url] = key
    if (candidate) publishedAutomatic[resource.url] = candidate
    resources.push(resource)
  }
  for (const item of ranked) publish(item.key, item.resource)
  for (const [key, candidate] of automatic) {
    const link = checks[key]
    if (!link?.destination) continue
    const resource = automaticResource(candidate, link)
    if (resource) publish(key, resource, candidate)
  }
  await write({ publication: { syncedAt, resources }, checks, publishedKeys, automatic: publishedAutomatic })
  return 'synced'
}

function validCheck(check: LinkCheck | undefined, now: Date) {
  return Boolean(check?.verifiedAt && now.getTime() - Date.parse(check.verifiedAt) < maxLinkAge)
}

function automaticResource(candidate: Candidate, link: LinkCheck): CatalogResource | undefined {
  const classification = classifyCandidate(candidate)
  if (!classification || !link.destination) return
  const host = new URL(link.destination).hostname
  // The storefront or player’s interface language says nothing about the work itself.
  const mediaPlatform = /amazon\.|youtube\.|youtu\.be|spotify\.|player\.fm|netflix\.|vimeo\./i.test(host)
  return { ...classification, title: candidate.title, url: link.destination,
    language: mediaPlatform ? 'und' : link.language ?? 'und', area: 'ZZ', description: ['', '', ''] }
}

type CurrentEntry = { resource: CatalogResource; sourceUrl: string; checkedAt?: string; review?: Review }

function currentEntries(state: SyncState, reviews: readonly Review[], now: Date): CurrentEntry[] {
  const active = new Map(reviews.flatMap(review => {
    const url = resourceIdentity(review.url)
    const destination = normalizeUrl(review.destination ?? review.url)
    return url && destination ? [[reviewKey(url, destination), review] as const] : []
  }))
  const legacyKeys = new Map<string, string | null>()
  if (!state.publishedKeys) {
    for (const key of Object.keys(state.checks)) {
      const [, destination] = JSON.parse(key) as [string, string]
      legacyKeys.set(destination, legacyKeys.has(destination) ? null : key)
    }
  }
  return state.publication.resources.flatMap((resource): CurrentEntry[] => {
    const key = state.publishedKeys?.[resource.url] ?? legacyKeys.get(resource.url)
    if (!key) return []
    const check = state.checks[key]
    if (!validCheck(check, now)) return []
    const checkedAt = check.verifiedAt
    const candidate = state.automatic?.[resource.url]
    if (candidate) {
      if (reviews.some(review => resourceIdentity(review.url) === resourceIdentity(candidate.url))) return []
      const automatic = automaticResource(candidate, check)
      return automatic ? [{ resource: automatic, sourceUrl: candidate.url, checkedAt }] : []
    }
    const [url, destination] = JSON.parse(key) as [string, string]
    const review = active.get(reviewKey(resourceIdentity(url)!, destination))
    const category = review?.category ?? resource.category
    if (!review || !publishable(review, category, now)) return []
    const { kind, language, area, description, approach } = review
    return [{
      resource: { title: review.title ?? resource.title, url: resource.url, category, kind, language, area, description, ...(approach && { approach }) },
      sourceUrl: url, checkedAt, review,
    }]
  })
}

export function currentResources(state: SyncState, reviews: readonly Review[], now: Date) {
  return currentEntries(state, reviews, now).map(entry => entry.resource)
}

export type LibraryReview = {
  resources: LibraryResource[]
  held: { title: string; url: string; reason: HoldReason }[]
  /** Entries that only received their workbook category's defaults: candidates for a new rule or pick. */
  unmatched: { title: string; url: string; category: CatalogResource['category'] }[]
}

/** The published library with a report of what the editorial layer did, for scripts/review-library.ts. */
export function reviewLibrary(state: SyncState, reviews: readonly Review[], now: Date): LibraryReview {
  const report: LibraryReview = { resources: [], held: [], unmatched: [] }
  const classified = currentEntries(state, reviews, now).flatMap(({ resource, sourceUrl, checkedAt, review }) => {
    const result = classify({
      title: resource.title, url: resource.url, sourceUrl, category: resource.category, language: resource.language, area: resource.area,
      description: resource.description, evidence: review?.evidence, checkedAt, reviewed: Boolean(review),
    })
    if ('held' in result) {
      report.held.push({ title: resource.title, url: resource.url, reason: result.held })
      return []
    }
    if (!result.matched) report.unmatched.push({ title: resource.title, url: resource.url, category: resource.category })
    return [{ resource: result.resource, category: resource.category }]
  })
  report.resources = mergeDuplicates(classified)
  return report
}

/** The published library: verified entries with Someone's classification, picks and holds applied, duplicates merged. */
export function libraryResources(state: SyncState, reviews: readonly Review[], now: Date): LibraryResource[] {
  return reviewLibrary(state, reviews, now).resources
}
