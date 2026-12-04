import index from '../content/animal-use/index.txt?raw'
import bibliography from '../content/animal-use/sources.txt?raw'
import en from '../content/animal-use/en.txt?raw'
import it from '../content/animal-use/it.txt?raw'
import es from '../content/animal-use/es.txt?raw'
import type { Language } from '../types'

const lines = (text: string) => text.trim().split('\n')
const fields = (line: string) => line.split(' | ')

export const catalogueSources = lines(bibliography).map(line => {
  const [id, ...parts] = fields(line)
  const url = parts.pop()!
  const title = parts.join(' | ')
  return { id, title, url }
})

const sourceGroups = new Map<string, typeof catalogueSources>()
for (const source of catalogueSources) {
  const group = sourceGroups.get(source.id) ?? []
  group.push(source)
  sourceGroups.set(source.id, group)
}

const editions = { en, it, es }
export const catalogueEditions = {
  en: readEdition(editions.en),
  it: readEdition(editions.it),
  es: readEdition(editions.es),
}

function readEdition(text: string) {
  return new Map(lines(text).map(line => {
    const [id, title, animals, description, question, keywords] = fields(line)
    return [id, { title, animals, description, question, keywords }]
  }))
}

const groups = index.trim().slice(2).split('\n# ').map(block => {
  const [id, ...entries] = lines(block)
  return {
    id,
    entries: entries.map(line => {
      const [id, references] = fields(line)
      return { id, references: references.split(', ') }
    }),
  }
})

export function animalUseCatalogue(language: Language) {
  return groups.map(group => ({
    id: group.id,
    entries: group.entries.map(({ id, references }) => {
      const entry = catalogueEditions[language].get(id)
      if (!entry) throw new Error(`Missing animal-use entry: ${language}/${id}`)
      return {
        ...entry,
        id: `case-${id}`,
        sources: references.flatMap(reference => {
          const links = sourceGroups.get(reference)
          if (!links) throw new Error(`Unknown animal-use source: ${reference}`)
          return links
        }),
      }
    }),
  }))
}
