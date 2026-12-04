import { normalizeSearch } from './core'

export function findEntries<T extends { title: string; description: string; body?: string }>(entries: T[], query: string) {
  const tokens = normalizeSearch(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return entries
  return entries.flatMap(entry => {
    const title = normalizeSearch(entry.title)
    const description = normalizeSearch(entry.description)
    const body = normalizeSearch(entry.body || '')
    if (!tokens.every(token => title.includes(token) || description.includes(token) || body.includes(token))) return []
    return [{ entry, score: tokens.reduce((score, token) => score + (title.includes(token) ? 5 : description.includes(token) ? 2 : 1), 0) }]
  }).sort((a, b) => b.score - a.score).map(result => result.entry)
}
