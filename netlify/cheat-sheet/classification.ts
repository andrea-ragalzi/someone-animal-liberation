import type { CatalogCategory, CatalogKind } from '../../src/data/cheatSheet'
import type { Candidate } from './workbook'

const kinds: Partial<Record<CatalogCategory, CatalogKind>> = {
  ethics: 'guide', books: 'publication', films: 'video', articles: 'publication', food: 'guide',
  recipes: 'guide', clothing: 'directory', cosmetics: 'directory', apps: 'tool', travel: 'guide',
  ingredients: 'tool', community: 'directory', events: 'directory', local: 'opportunity',
  organizations: 'organization', sanctuaries: 'organization', volunteering: 'opportunity',
  training: 'guide', materials: 'guide', funding: 'opportunity', jobs: 'opportunity', support: 'guide',
}

const exclusions = /animal liberation front|animal.?liberation.?front|bite.?back|(?:^|\W)alf(?:\W|$)|companion animals?|pets vegan|for pets|veganpets|dog nutrition|vegan (?:pets|cats|dogs)|clinical trial|cancer treatment|suicide hotline|depression hotline|veganscare|level 5 veganism|what on earth is happening/i
const blockedHost = /(?:^|\.)(?:happycow\.net|linktr\.ee|linktree\.com|sci-hub\.[a-z.]+)$/i

export function classifyCandidate(candidate: Candidate): { category: CatalogCategory; kind: CatalogKind } | undefined {
  const { title, topic = '', url } = candidate
  const destination = new URL(url)
  if (blockedHost.test(destination.hostname) || exclusions.test(`${title} ${topic} ${destination.pathname}`)) return
  const category = candidate.category
  if (!category || !kinds[category]) return
  const { hostname } = destination
  if (/^(?:doi\.org|(?:.*\.)?ncbi\.nlm\.nih\.gov|link\.springer\.com|(?:www\.)?mdpi\.com)$/.test(hostname)) return

  const kind = category === 'books' ? 'publication'
    : /(?:^|\.)(?:youtube\.com|youtu\.be|vimeo\.com)$/.test(hostname) ? 'video'
    : /(?:^|\.)(?:spotify\.com|player\.fm|podcasts\.apple\.com)$/.test(hostname) ? 'audio'
    : kinds[category]
  return kind ? { category, kind } : undefined
}
