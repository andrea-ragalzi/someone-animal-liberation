import type { Localized } from '../types'

export const cheatSheetUrl = 'https://docs.google.com/spreadsheets/d/19Cm5yHp16zSTSFrQ3B_3_vIK0b5QlJ8jpyPVrPrCKS0/edit'

export const veganCheatSheetSite = 'https://vegancheatsheet.org/'
export const expandAwarenessSite = 'https://linktr.ee/ExpandAwareness'

export const catalogSources = {
  'vegan-cheat-sheet': 'Vegan Cheat Sheet · Vegan Hacktivists',
  'expand-awareness': 'Expand Awareness',
  happycow: 'HappyCow',
  meetup: 'Meetup',
} as const

export type CatalogSource = keyof typeof catalogSources

export const catalogSections = {
  ethics: 'understand', books: 'understand', films: 'understand', studies: 'understand', articles: 'understand',
  food: 'act', nutrition: 'act', recipes: 'act', clothing: 'act', cosmetics: 'act', apps: 'act', travel: 'act', ingredients: 'act',
  community: 'connect', events: 'connect', local: 'connect',
  organizations: 'defend', sanctuaries: 'defend', volunteering: 'defend', training: 'defend',
  materials: 'defend', funding: 'defend', jobs: 'defend', support: 'defend',
} as const

export type CatalogCategory = keyof typeof catalogSections
export type CatalogSection = typeof catalogSections[CatalogCategory]
export type CatalogKind = 'guide' | 'publication' | 'video' | 'audio' | 'tool' | 'directory' | 'organization' | 'opportunity'
export type CatalogApproach = 'abolitionist' | 'reformist' | 'plant-based'
export type CatalogResource = {
  title: string
  url: string
  category: CatalogCategory
  kind: CatalogKind
  language: string
  area: string
  description: Localized
  approach?: CatalogApproach
  source?: CatalogSource
}
export type CatalogSnapshot = { syncedAt: string; resources: CatalogResource[] }
