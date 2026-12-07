import { languages, type Language } from '../types'
import { actDocuments, type ActDocument } from './actGuide'
import { readEditorial } from './chapters'

const files = import.meta.glob<string>('../content/*/act/*.md', { eager: true, query: '?raw', import: 'default' })

export type ActDoc = ReturnType<typeof readEditorial>
export type ActSection = ActDoc['sections'][number]

/** Act practical guidance, per language. Each document follows the editorial format: `## id | Title` sections. */
export const actContent = Object.fromEntries(languages.map(language => [
  language, Object.fromEntries(actDocuments.map(document => [
    document, readEditorial(files[`../content/${language}/act/${document}.md`] || ''),
  ])),
])) as Record<Language, Record<ActDocument, ActDoc>>
