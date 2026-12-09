import { posix } from 'node:path'
import { XMLParser } from 'fast-xml-parser'
import { strFromU8, unzipSync } from 'fflate'
import { cheatSheetUrl, type CatalogCategory } from '../../src/data/cheatSheet'
import { normalizeSearch } from '../../src/lib/core'
import { boundedBody } from './download'
import { normalizeUrl } from './urls'

export type Candidate = { title: string; url: string; category?: CatalogCategory; topic?: string }

type XmlText = string | { '#text'?: string }
type RichText = { t?: XmlText; r?: { t?: XmlText }[] }
type Cell = { '@_r': string; '@_t'?: string; v?: string; f?: string | { '#text'?: string }; is?: RichText }
type SheetData = {
  worksheet: {
    sheetData?: { row?: { '@_r': string; c?: Cell[] }[] }
    hyperlinks?: { hyperlink?: { '@_ref': string; '@_r:id': string }[] }
  }
}
type Relationships = { Relationships?: { Relationship?: { '@_Id': string; '@_Target': string }[] } }
type Workbook = { workbook: { sheets?: { sheet?: { '@_name': string; '@_r:id': string }[] } } }

const xml = new XMLParser({
  ignoreAttributes: false,
  trimValues: false,
  parseTagValue: false,
  isArray: name => ['row', 'c', 'sheet', 'si', 'r', 'hyperlink', 'Relationship'].includes(name),
})
const original = new URL(cheatSheetUrl)
const sourceId = original.pathname.split('/')[3]
const maxDownload = 5 * 1024 * 1024
const tableCategories: Record<string, CatalogCategory> = {
  STUDIES: 'studies', FORUMS: 'community', BOOKS: 'books', MOVIES: 'films', FASHION: 'clothing', PODCASTS: 'ethics',
}
const homeHeadings: [RegExp, CatalogCategory][] = [
  [/activism organizations|activist organizations|campaigns/i, 'organizations'],
  [/burnout|emotional support/i, 'support'],
  [/funding|grants/i, 'funding'],
  [/jobs|employment/i, 'jobs'],
  [/documentaries|vegan films/i, 'films'],
  [/cookbooks|recipes/i, 'recipes'],
  [/books on veganism|book recommendations/i, 'books'],
  [/random studies|published studies|health consensus/i, 'studies'],
  [/health & nutrition|vegan nutrition|protein myths/i, 'nutrition'],
  [/vegan friendly news|blogs and magazines|newsletters/i, 'articles'],
  [/environmental statistics/i, 'studies'],
  [/activists to follow/i, 'materials'],
  [/eating out|food guides|vegan challenges|resources for new vegans/i, 'food'],
  [/communit(?:y|ies)|communites|reddit|discord|vegans of color/i, 'community'],
  [/events|meetups/i, 'events'],
  [/travel/i, 'travel'],
  [/ingredients/i, 'ingredients'],
  [/clothing|fashion/i, 'clothing'],
  [/vegan apps/i, 'apps'],
  [/veganism debunked|vegan inspirational speeches|ethics|antispeciesism/i, 'ethics'],
  [/sanctuar/i, 'sanctuaries'],
  [/volunteer/i, 'volunteering'],
  [/training/i, 'training'],
  [/materials|links to help activists/i, 'materials'],
  [/cosmetics/i, 'cosmetics'],
]

const advocacyTechnology: [RegExp, CatalogCategory][] = [
  [/^hive$/i, 'community'],
  [/^hive resource library|^ai prompts for animal advocates/i, 'materials'],
  [/^sentient futures|^open paws|^vegan hacktivists$/i, 'organizations'],
  [/^faunalytics: ai/i, 'studies'],
]

type Lane = { first: number; last: number; fallback?: CatalogCategory }

function lanesFor(table: string): Lane[] {
  const lanes: Record<string, [number, number][]> = {
    HOME: [[2, 5], [7, 10], [12, 15], [17, 20]],
    STUDIES: [[2, 5], [7, 11]],
    FORUMS: Array.from({ length: 8 }, (_, index): [number, number] => [2 + index * 2, 3 + index * 2]),
    AI: [[2, 4], [5, 7]],
    BOOKS: [[2, 9]], MOVIES: [[2, 9]], FASHION: [[2, 9]], PODCASTS: [[2, 4]],
  }
  return (lanes[table] ?? []).map(([first, last]) => ({ first, last, fallback: tableCategories[table] }))
}

function column(address: string) {
  return [...(address.match(/^[A-Z]+/)?.[0] ?? '')].reduce((value, char) => value * 26 + char.charCodeAt(0) - 64, 0)
}

function cellText(rich?: RichText) {
  const value = (text?: XmlText) => typeof text === 'string' ? text : text?.['#text'] ?? ''
  return rich?.r ? rich.r.map(run => value(run.t)).join('') : value(rich?.t)
}

export async function readWorkbook(input: Uint8Array): Promise<Candidate[]> {
  if (input.length > maxDownload) throw new Error('Workbook exceeds the download size limit')
  let expanded = 0
  const files = unzipSync(input, { filter: ({ name, originalSize }) => {
    if (!/^xl\/(?:workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/(?:_rels\/)?[^/]+\.xml(?:\.rels)?)$/.test(name)) return false
    expanded += originalSize
    if (expanded > 24 * 1024 * 1024) throw new Error('Workbook exceeds the extraction size limit')
    return true
  } })
  function parse<T>(path: string): T | undefined {
    if (!Object.hasOwn(files, path)) return
    const text = strFromU8(files[path])
    if (/<!\s*(DOCTYPE|ENTITY)\b/i.test(text)) throw new Error('Unexpected XML declaration in workbook')
    return xml.parse(text) as T
  }
  const relations = (file: string) => new Map(
    (parse<Relationships>(file)?.Relationships?.Relationship ?? []).map(item => [item['@_Id'], item['@_Target']]),
  )
  const workbook = parse<Workbook>('xl/workbook.xml')
  const shared = (parse<{ sst: { si?: RichText[] } }>('xl/sharedStrings.xml')?.sst?.si ?? []).map(cellText)
  const sheets = workbook?.workbook?.sheets?.sheet ?? []
  const workbookLinks = relations('xl/_rels/workbook.xml.rels')
  const candidates = new Map<string, Candidate>()

  for (const tab of sheets) {
    const target = workbookLinks.get(tab['@_r:id'])
    if (!target) continue
    const path = target.startsWith('/') ? target.slice(1) : posix.join('xl', target)
    const sheet = parse<SheetData>(path)?.worksheet
    const table = tab['@_name'].replace(/^[^\p{L}]+/u, '').trim().toUpperCase()
    const lanes = lanesFor(table)
    const links = relations(posix.join(posix.dirname(path), '_rels', posix.basename(path) + '.rels'))
    const hrefs = new Map((sheet?.hyperlinks?.hyperlink ?? []).map(link => [link['@_ref'], links.get(link['@_r:id'])]))
    const headings = new Map<number, { topic: string; category?: CatalogCategory }>()
    for (const row of sheet?.sheetData?.row ?? []) {
      if (lanes.length && Number(row['@_r']) < 6) continue
      const cells = (row.c ?? []).map(cell => {
        const label = (cell['@_t'] === 's' ? shared[Number(cell.v)] : cell.is ? cellText(cell.is) : cell.v) ?? ''
        const formula = typeof cell.f === 'string' ? cell.f : cell.f?.['#text']
        const formulaUrl = formula?.match(/^\s*=?HYPERLINK\(\s*"([^"]+)"/i)?.[1]
        return { label: label.trim(), column: column(cell['@_r']), url: normalizeUrl(hrefs.get(cell['@_r']) ?? formulaUrl ?? label) }
      })
      for (const lane of lanes) {
        if (table !== 'HOME' || cells.some(cell => cell.column >= lane.first && cell.column <= lane.last && cell.url)) continue
        const heading = cells.find(cell => cell.column === lane.first)?.label ?? ''
        const category = homeHeadings.find(([pattern]) => pattern.test(heading))?.[1]
        if (category || /^\p{Extended_Pictographic}/u.test(heading)) {
          headings.set(lane.first, { topic: heading, category })
        }
      }
      for (const cell of cells) {
        if (!cell.url) continue
        const url = new URL(cell.url)
        if ((url.hostname === original.hostname && url.pathname.includes(sourceId))
          || /^(www\.)?vegancheatsheet\.org$/.test(url.hostname)) continue
        const lane = lanes.find(lane => cell.column >= lane.first && cell.column <= lane.last)
        const first = lane && cells.find(item => item.column === lane.first)
        const heading = first?.label.replace(/\s+/g, ' ')
        const label = cell.label.replace(/\s+/g, ' ')
        const usableTitle = (value?: string) => value && value.length <= 300 && !normalizeUrl(value)
          && !/^(?:link|click here|view|watch|website|visit|source|download|[a-z]?)$/i.test(normalizeSearch(value))
        const nearbyTitle = cells.filter(item => item.column < cell.column && !item.url && usableTitle(item.label)).at(-1)?.label
        const lanesUseLinkedTitle = table === 'FORUMS' || table === 'AI' || !lane
        const title = lanesUseLinkedTitle && usableTitle(label) ? label
          : usableTitle(heading) ? heading : usableTitle(label) ? label : nearbyTitle
        if (!title) continue
        const section = lane && headings.get(lane.first)
        const category = (lane && (section?.category ?? lane.fallback)) ?? tableCategories[table]
          ?? (table === 'AI' ? advocacyTechnology.find(([pattern]) => pattern.test(title))?.[1] : undefined)
        const topic = section?.topic
        const prior = candidates.get(cell.url)
        if (!prior || (!prior.category && category)) {
          candidates.set(cell.url, { title, url: cell.url, ...(category && { category }), ...(topic && { topic }) })
        }
      }
    }
  }
  if (!candidates.size) throw new Error('The workbook contains no recognizable resources')
  return [...candidates.values()]
}

export async function downloadWorkbook(): Promise<Candidate[]> {
  const response = await fetch(new URL(`/spreadsheets/d/${sourceId}/export?format=xlsx`, original), {
    signal: AbortSignal.timeout(8_000),
  })
  return readWorkbook(await boundedBody(response, maxDownload))
}
