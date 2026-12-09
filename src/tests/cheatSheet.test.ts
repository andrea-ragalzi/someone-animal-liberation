import { strToU8, zipSync } from 'fflate'
import { describe, expect, it, vi } from 'vitest'
import type { Review } from '../../netlify/cheat-sheet/sync'
import { runSync } from '../../netlify/cheat-sheet/sync'
import { readWorkbook } from '../../netlify/cheat-sheet/workbook'

const fixture = zipSync(Object.fromEntries(Object.entries({
  'xl/workbook.xml': '<workbook><sheets><sheet name="🏠 HOME" r:id="rId1"/><sheet name="📕 BOOKS" r:id="rId2"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet11.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/></Relationships>',
  'xl/sharedStrings.xml': '<sst><si><r><t xml:space="preserve">Guida </t></r><r><t>fittizia</t></r></si></sst>',
  'xl/worksheets/sheet11.xml': `<worksheet><sheetData>
    <row r="6"><c r="G6" t="inlineStr"><is><t>Vegan Health &amp; Nutrition</t></is></c><c r="L6" t="inlineStr"><is><t>Online &amp; Local Vegan Activism Organizations</t></is></c></row>
    <row r="10"><c r="G10" t="s"><v>0</v></c><c r="I10" t="inlineStr"><is><t>Visit</t></is></c>
    <c r="L10" t="inlineStr"><is><t>Voluntariado ficticio</t></is></c><c r="O10" t="str"><f>HYPERLINK("https://example.org/help","Visit")</f><v>Visit</v></c></row>
    <row r="11"><c r="G11" t="inlineStr"><is><t>Duplicate</t></is></c><c r="I11" t="inlineStr"><is><t>https://EXAMPLE.org/guide?utm_source=sheet</t></is></c></row>
  </sheetData><hyperlinks><hyperlink ref="I10" r:id="rId1"/></hyperlinks></worksheet>`,
  'xl/worksheets/_rels/sheet11.xml.rels': '<Relationships><Relationship Id="rId1" Target="https://example.org/guide" TargetMode="External"/></Relationships>',
  'xl/worksheets/sheet2.xml': `<worksheet><sheetData><row r="10">
    <c r="B10" t="inlineStr"><is><t>A fictional book</t></is></c><c r="I10" t="inlineStr"><is><t>https://example.org/book</t></is></c>
  </row></sheetData></worksheet>`,
}).map(([name, xml]) => [name, strToU8(xml)])))

const reviews: Review[] = [
  { url: 'https://example.org/guide', kind: 'guide', language: 'it', area: 'IT', reviewUntil: '2027-01-03',
    description: ['Fictional guide', 'Guida fittizia', 'Guía ficticia'] },
  { url: 'https://example.org/help', category: 'volunteering', kind: 'opportunity', language: 'es', area: 'global',
    reviewUntil: '2027-01-03', description: ['Fictional listing', 'Risorsa fittizia', 'Recurso ficticio'], approach: 'abolitionist' },
]

const now = new Date('2027-01-01T04:00:00Z')
const source = async () => readWorkbook(fixture)

describe('Vegan Cheat Sheet synchronization', () => {
  it('imports hyperlinks, formulas and plain URLs, retaining titles and default categories across worksheets', async () => {
    expect(await source()).toEqual([
      { title: 'Guida fittizia', url: 'https://example.org/guide', category: 'nutrition', topic: 'Vegan Health & Nutrition' },
      { title: 'Voluntariado ficticio', url: 'https://example.org/help', category: 'organizations', topic: 'Online & Local Vegan Activism Organizations' },
      { title: 'A fictional book', url: 'https://example.org/book', category: 'books' },
    ])
    await expect(readWorkbook(new Uint8Array([0, 1, 2]))).rejects.toThrow()
  })

  it('does not fetch or read the cache without authorization', async () => {
    const load = vi.fn(source)
    const read = vi.fn(async () => null)
    const write = vi.fn()
    expect(await runSync({ authorized: false, load, read, write, verify: vi.fn(), reviews, now })).toBe('disabled')
    expect(load).not.toHaveBeenCalled()
    expect(read).not.toHaveBeenCalled()
    expect(write).not.toHaveBeenCalled()
  })

  it('only publishes reviewed, reachable entries and keeps the snapshot on source failure', async () => {
    const verify = vi.fn(async (url: string) => url.endsWith('guide') ? 'ok' as const : 'dead' as const)
    const write = vi.fn()
    const inputs = { authorized: true, load: source, read: async () => null, write, verify, reviews, now }
    expect(await runSync(inputs)).toBe('synced')
    expect(verify.mock.calls.map(([url]) => url).sort()).toEqual(['https://example.org/guide', 'https://example.org/help'])
    const snapshot = write.mock.calls[0][0]
    expect(snapshot.publication).toEqual({ syncedAt: now.toISOString(), resources: [{
      title: 'Guida fittizia', url: 'https://example.org/guide', category: 'nutrition', kind: 'guide',
      language: 'it', area: 'IT', description: ['Fictional guide', 'Guida fittizia', 'Guía ficticia'],
    }] })
    write.mockClear()
    await expect(runSync({ ...inputs, load: async () => { throw new Error('network outage') }, read: async () => snapshot })).rejects.toThrow('network outage')
    expect(write).not.toHaveBeenCalled()
    expect(await runSync({ ...inputs, read: async () => snapshot, now: new Date('2027-01-04T04:00:00Z') })).toBe('synced')
    expect(write.mock.calls[0][0].publication.resources).toEqual([])
  })

  it('deduplicates reviewed redirect targets and retains recent checks on transient failures', async () => {
    const destination = 'https://example.org/shared'
    const redirected = reviews.map((review, priority) => ({ ...review, destination, priority }))
    const write = vi.fn()
    const inputs = { authorized: true, load: source, read: async () => null, write, reviews: redirected, now }
    await runSync({ ...inputs, verify: async () => 'ok' })
    const snapshot = write.mock.calls[0][0]
    expect(snapshot.publication.resources).toMatchObject([
      { title: 'Voluntariado ficticio', url: destination, approach: 'abolitionist' },
    ])
    await runSync({ ...inputs, read: async () => snapshot, verify: async () => 'unknown', now: new Date('2027-01-02T03:00:00Z') })
    expect(write.mock.calls[1][0].publication.resources).toEqual(snapshot.publication.resources)
  })

})

it('classifies community resources in Connect and recognizes slash variants for deduplication', async () => {
  const { catalogSections } = await import('../data/cheatSheet')
  const { resourceIdentity } = await import('../../netlify/cheat-sheet/urls')
  expect(catalogSections.community).toBe('connect')
  expect(resourceIdentity('https://www.meetup.com/topics/vegan/?utm_source=sheet'))
    .toBe(resourceIdentity('https://www.meetup.com/topics/vegan'))
})

it('requires a current editorial assessment before publishing scientific resources', async () => {
  const write = vi.fn()
  const verify = vi.fn(async () => 'ok' as const)
  await runSync({
    authorized: true, load: source, read: async () => null, write, verify, now,
    reviews: [{ ...reviews[0], category: 'studies', kind: 'publication' }],
  })
  expect(write.mock.calls[0][0].publication.resources).toEqual([])
  expect(verify).not.toHaveBeenCalled()
})

it('classifies relevant workbook categories without promoting medical, generic or unrelated links', async () => {
  const { classifyCandidate } = await import('../../netlify/cheat-sheet/classification')
  expect(classifyCandidate({ title: 'Vegan recipes', url: 'https://example.org/recipes', category: 'recipes' })).toMatchObject({ kind: 'guide' })
  expect(classifyCandidate({ title: 'Vegan discussion forum', url: 'https://example.org/discuss', category: 'community' })).toMatchObject({ kind: 'directory' })
  expect(classifyCandidate({ title: 'A treatment guide', url: 'https://example.org/guide', category: 'nutrition' })).toBeUndefined()
  expect(classifyCandidate({ title: 'Training', url: 'https://example.org/guide', category: 'training', topic: 'Animal Liberation Front' })).toBeUndefined()
})

it('withholds a cached entry when its own review is revoked, even if another link resolves to the same destination', async () => {
  const { currentResources } = await import('../../netlify/cheat-sheet/sync')
  const destination = 'https://example.org/shared'
  const redirected = reviews.map((review, priority) => ({ ...review, destination, priority }))
  const write = vi.fn()
  await runSync({
    authorized: true, load: source, read: async () => null, write, now,
    verify: async () => 'ok', reviews: redirected,
  })
  const snapshot = write.mock.calls[0][0]
  expect(currentResources(snapshot, redirected, now)).toHaveLength(1)
  expect(currentResources(snapshot, [redirected[0]], now)).toEqual([])
})

it('accepts same-publisher redirects and rejects unrelated destinations or home-page fallbacks', async () => {
  const { approvedRedirect } = await import('../../netlify/cheat-sheet/linkCheck')
  const url = 'https://example.org/vegan-recipes'
  expect(approvedRedirect(url, 'https://www.example.org/recipes/')).toBe(true)
  expect(approvedRedirect(url, 'https://example.org/')).toBe(false)
  expect(approvedRedirect(url, 'https://another.example/recipes/')).toBe(false)
  expect(approvedRedirect(url, 'http://example.org/recipes/')).toBe(false)
  expect(approvedRedirect(url, 'https://another.example/recipes/', 'https://another.example/recipes/')).toBe(true)
})
