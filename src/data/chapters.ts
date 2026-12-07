import { journeys, languages, type Language } from '../types'

export const editorialPages = ['home', ...journeys, 'faq', 'watch', 'companions', 'about', 'privacy', 'directory'] as const
export type EditorialPage = typeof editorialPages[number]

const files = import.meta.glob<string>('../content/*/*.md', { eager: true, query: '?raw', import: 'default' })

export function readEditorial(markdown: string) {
  const text = markdown.replace(/\r/g, '').trim()
  const headings = [...text.matchAll(/^(## .+|### [a-z][a-z0-9-]* \| .+)$/gm)]
  const [heading, ...intro] = text.slice(0, headings[0]?.index).trim().split('\n')
  if (!heading.startsWith('# ') || !heading.slice(2).trim()) throw new Error('Missing editorial page title')
  const sections = headings.map((match, index) => {
    const heading = /^(#{2,3}) ([a-z][a-z0-9-]*) \| (.+)$/.exec(match[0])
    if (!heading) throw new Error(`Invalid editorial heading: ${match[0]}`)
    const [, marks, id, title] = heading
    const body = text.slice(match.index + match[0].length, headings[index + 1]?.index).trim()
    const level = marks === '##' ? 2 : 3
    if (!body || (index === 0 && level === 3)) throw new Error(`Invalid editorial section: ${id}`)
    return { id, title, level, markdown: body }
  })
  return { title: heading.slice(2), intro: intro.join('\n').trim(), sections }
}

export const editorial = Object.fromEntries(languages.map(language => [
  language, Object.fromEntries(editorialPages.map(page => [
    page, readEditorial(files[`../content/${language}/${page}.md`] || ''),
  ])),
])) as Record<Language, Record<EditorialPage, ReturnType<typeof readEditorial>>>
