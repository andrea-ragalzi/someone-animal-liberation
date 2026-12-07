import { languages, type Language } from '../types'
import { actDocuments, type ActDocument } from './actGuide'
import { readEditorial } from './chapters'

const files = import.meta.glob<string>('../content/*/act/*.md', { eager: true, query: '?raw', import: 'default' })

export type ActDoc = ReturnType<typeof readEditorial>
export type ActSection = ActDoc['sections'][number]

/** Act knowledge base, per language. Each document follows the editorial format: `## id | Title` sections. */
export const actContent = Object.fromEntries(languages.map(language => [
  language, Object.fromEntries(actDocuments.map(document => [
    document, readEditorial(files[`../content/${language}/act/${document}.md`] || ''),
  ])),
])) as Record<Language, Record<ActDocument, ActDoc>>

/** Groups level-3 sections under their level-2 chapter. */
export function chaptersOf(sections: ActSection[]) {
  const chapters: { section: ActSection; subsections: ActSection[] }[] = []
  for (const section of sections) {
    if (section.level === 2) chapters.push({ section, subsections: [] })
    else chapters.at(-1)!.subsections.push(section)
  }
  return chapters
}

/** The first bold sentence of a module (its objective), without Markdown. */
export function objectiveOf(markdown: string) {
  return /^\*\*(.+?)\*\*/.exec(markdown.trim())?.[1] ?? ''
}
