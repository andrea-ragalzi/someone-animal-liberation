// Someone's resource library: one record per resource, classified on independent axes.
// The workbook's own category (src/data/cheatSheet.ts) is kept as provenance only. Topics, format, audience
// and depth come from the editorial layer in netlify/cheat-sheet/editorial.ts and the picks in libraryPicks.ts,
// so a daily sync can never overwrite them.
import type { Language, Localized } from '../types'
import { local } from '../types'
import type { CatalogSource } from './cheatSheet'

/** The four main routes. A resource belongs to every path its topics belong to. */
export const libraryPaths = ['understand', 'act', 'defend', 'connect'] as const
export type LibraryPath = typeof libraryPaths[number]

/** Topics (categories), in display order, with the path each one belongs to. */
export const topicPaths = {
  ethics: 'understand', 'animal-lives': 'understand', exploitation: 'understand', justice: 'understand',
  objections: 'understand', environment: 'understand', stories: 'understand',
  starting: 'act', cooking: 'act', nutrition: 'act', products: 'act', 'eating-out': 'act', everyday: 'act',
  outreach: 'defend', groups: 'defend', strategy: 'defend', voices: 'defend', wellbeing: 'defend', work: 'defend',
  online: 'connect', local: 'connect', identity: 'connect', news: 'connect',
} as const satisfies Record<string, LibraryPath>
export type Topic = keyof typeof topicPaths
export const topics = Object.keys(topicPaths) as Topic[]

/** Subtopics narrow a topic. They only appear as a filter once their topic is selected. */
export const subtopicsByTopic = {
  ethics: ['rights', 'psychology', 'faith'],
  'animal-lives': ['minds', 'sanctuaries'],
  exploitation: ['farming', 'fishing', 'entertainment', 'experimentation', 'wildlife'],
  nutrition: ['evidence', 'fitness'],
  products: ['clothing', 'cosmetics'],
  strategy: ['history'],
  work: ['jobs', 'grants'],
  stories: ['children'],
} as const satisfies Partial<Record<Topic, readonly string[]>>
export type Subtopic = (typeof subtopicsByTopic)[keyof typeof subtopicsByTopic][number]

export const formats = ['book', 'film', 'video', 'podcast', 'article', 'study', 'course', 'app', 'community', 'organization', 'profile', 'shop', 'directory', 'opportunity'] as const
export type Format = typeof formats[number]

/** Who a resource serves best: people who are not vegan, new vegans, active advocates, children and families. */
export const audiences = ['curious', 'new', 'activist', 'families'] as const
export type Audience = typeof audiences[number]

export const depths = ['intro', 'further', 'academic'] as const
export type Depth = typeof depths[number]

/** Editorial notes shown before the link, so a reader can decide before opening it. */
export const notes = ['graphic', 'distressing', 'health', 'welfare'] as const
export type Note = typeof notes[number]

/** Controlled tags. They are searchable in all three languages but are not shown as filters. */
export const tags = ['feminism', 'race', 'law', 'fitness', 'budget', 'parenting', 'dating', 'humor', 'science', 'companions', 'fiction', 'religion', 'technology', 'lgbtq'] as const
export type Tag = typeof tags[number]

/**
 * Editorial status, separate from the technical link check:
 * - pick: selected and described by Someone, shown first.
 * - reviewed: described or verified individually by Someone.
 * - listed: imported from the original collection and classified by rules, not yet reviewed individually.
 */
export type EditorialStatus = 'pick' | 'reviewed' | 'listed'

export type LibraryResource = {
  /** Stable identity derived from the source URL. */
  id: string
  title: string | Localized
  url: string
  source: CatalogSource
  topics: Topic[]
  subtopics?: Subtopic[]
  tags?: Tag[]
  format: Format
  /** Base language (BCP 47 language subtag) or 'und' when nobody has established it. */
  language: string
  /** 'global', an ISO 3166 region, or 'ZZ' when unknown. */
  area: string
  audience: Audience[]
  depth: Depth
  description?: Localized
  notes?: Note[]
  editorial: EditorialStatus
  /** Lower is shown first. Only picks carry a rank. */
  rank?: number
  /** Last successful automated link check (ISO date-time). Absent for services that are not checked automatically. */
  checkedAt?: string
  /** Scientific review for studies and clinical references. */
  evidence?: { reference: string; assessment: string }
  /** The same resource elsewhere, such as an app on another store or a creator's other channel. */
  alternates?: { label: string; url: string }[]
}

export const resourceTitle = (resource: Pick<LibraryResource, 'title'>, language: Language) =>
  typeof resource.title === 'string' ? resource.title : local(resource.title, language)

export const pathsOf = (resource: Pick<LibraryResource, 'topics'>) => [...new Set(resource.topics.map(topic => topicPaths[topic]))]

export const topicsIn = (path: LibraryPath) => topics.filter(topic => topicPaths[topic] === path)

/** Picks first by rank, then reviewed entries, then the original collection's order. */
export function editorialOrder(resources: readonly LibraryResource[]) {
  const weight = { pick: 0, reviewed: 1, listed: 2 } as const
  return resources.map((resource, index) => ({ resource, index }))
    .sort((a, b) => weight[a.resource.editorial] - weight[b.resource.editorial]
      || (a.resource.rank ?? 0) - (b.resource.rank ?? 0) || a.index - b.index)
    .map(({ resource }) => resource)
}

export type LibrarySnapshot = { syncedAt: string; resources: LibraryResource[] }
