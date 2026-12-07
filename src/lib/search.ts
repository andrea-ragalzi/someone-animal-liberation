// Local, dependency-free ranking shared by the site search and the Act search.
// It folds accents, joins E-numbers ("E 120" → "e120"), expands synonyms, tolerates small typos
// and falls back to partial matches with a spelling suggestion when nothing matches every word.
import { normalizeSearch } from './core'

export type Searchable = { title: string; description: string; body?: string; keywords?: string; exactKeywords?: boolean }

const fold = (value: string) => normalizeSearch(value)
  .replace(/\be[\s-]+(\d{3,4}[a-z]?)\b/g, 'e$1')
  .replace(/\bb[\s-]+12\b/g, 'b12')
  .replace(/\bmake[\s-]+up\b/g, 'makeup')
  .replace(/\bcruelty[\s-]+free\b/g, 'crueltyfree')
export const words = (value: string) => fold(value).match(/[a-z0-9]+/g) ?? []

const fields = [['title', 10], ['keywords', 7], ['description', 3], ['body', 1]] as const

function distance(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, row[j])
    }
    if (best > limit) return limit + 1
    previous = row
  }
  return previous[b.length]
}

const typoLimit = (token: string) => token.length >= 8 ? 2 : token.length >= 5 ? 1 : 0

/** How well one query word matches a list of words, from 0 (no match) to 1 (exact). */
function wordScore(token: string, list: readonly string[], fuzzy: boolean) {
  let best = 0
  const exact = /\d/.test(token)
  const limit = fuzzy && !exact ? typoLimit(token) : 0
  for (const word of list) {
    if (word === token) return 1
    if (exact) continue
    if (token.length >= 2 && word.startsWith(token)) best = Math.max(best, token.length >= 4 ? .85 : .6)
    else if (limit && best < .5 && distance(token, word, limit) <= limit) best = .5
  }
  return best
}

export type SearchTerms = { stop: string; soft: string; groups: string[] }

export function createSearch<T extends Searchable>(entries: T[], terms: SearchTerms) {
  const stop = new Set(terms.stop.split(' '))
  const soft = new Set(terms.soft.split(' '))
  const synonyms = new Map<string, string[]>()
  for (const group of terms.groups) {
    const forms = words(group)
    for (const form of forms) synonyms.set(form, [...new Set([...(synonyms.get(form) ?? []), ...forms])])
  }
  const prepared = entries.map(entry => ({
    entry,
    words: { title: words(entry.title), keywords: words(entry.keywords ?? ''), description: words(entry.description), body: words(entry.body ?? '') },
    phrase: fold(entry.title),
    aliases: entry.exactKeywords ? entry.keywords?.split(',').map(fold) : undefined,
  }))
  const vocabulary = [...new Set(prepared.flatMap(item => [...item.words.title, ...item.words.keywords]))].filter(word => word.length > 3)

  function tokenScore(token: string, item: typeof prepared[number]) {
    let best = 0
    for (const variant of synonyms.get(token) ?? [token]) {
      const factor = variant === token ? 1 : .9
      for (const [field, weight] of fields) {
        const score = wordScore(variant, item.words[field], field === 'title' || field === 'keywords') * weight * factor
        if (score > best) best = score
      }
    }
    return best
  }

  return function search(query: string) {
    const tokens = words(query).filter(token => !stop.has(token))
    const required = tokens.filter(token => !soft.has(token))
    const needed = required.length ? required : tokens
    const optional = required.length ? tokens.filter(token => soft.has(token)) : []
    if (!needed.length) return { results: [] as T[], partial: false, suggestion: '' }
    const phrase = fold(query)
    const found = new Set<string>()
    const scored = prepared.map(item => {
      const scores = needed.map(token => {
        const score = tokenScore(token, item)
        if (score) found.add(token)
        return score
      })
      const matched = scores.filter(Boolean).length
      const bonus = optional.reduce((total, token) => total + tokenScore(token, item) * .2, 0)
        + (item.phrase === phrase || item.aliases?.includes(phrase) ? 25 : item.phrase.startsWith(phrase) ? 8 : 0)
      return { item, matched, score: scores.reduce((total, score) => total + score, 0) + bonus }
    })
    const complete = scored.filter(result => result.matched === needed.length)
    const pool = complete.length ? complete : scored.filter(result => result.matched > 0)
    pool.sort((a, b) => b.matched - a.matched || b.score - a.score)
    // A spelling suggestion for words that matched nothing anywhere.
    let suggestion = ''
    if (!complete.length) {
      const fixed = needed.map(token => {
        if (found.has(token) || /\d/.test(token)) return token
        let best = token
        let bestDistance = 3
        for (const word of vocabulary) {
          const value = distance(token, word, 2)
          if (value < bestDistance) { best = word; bestDistance = value }
        }
        return best
      }).join(' ')
      if (fixed !== needed.join(' ')) suggestion = fixed
    }
    return { results: pool.map(result => result.item.entry), partial: !complete.length && pool.length > 0, suggestion }
  }
}
