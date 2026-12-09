import { afterEach, expect, it, vi } from 'vitest'
import type { Review, SyncState } from '../../netlify/cheat-sheet/sync'
import sync from '../../netlify/functions/cheat-sheet-sync'
import catalog from '../../netlify/functions/cheat-sheet'

const storage = vi.hoisted(() => new Map<string, { data: SyncState; etag: string }>())
const fixtures = vi.hoisted(() => ({
  workbook: vi.fn(),
  verify: vi.fn(),
  inspect: vi.fn(),
}))

vi.mock('@netlify/blobs', () => ({
  getStore: ({ name }: { name: string }) => ({
    getWithMetadata: async () => storage.get(name),
    get: async () => storage.get(name)?.data,
    setJSON: async (_key: string, data: SyncState, options: { onlyIfMatch?: string; onlyIfNew?: boolean }) => {
      const current = storage.get(name)
      const modified = options.onlyIfNew ? !current : options.onlyIfMatch === current?.etag
      if (modified) storage.set(name, { data, etag: String(Number(current?.etag ?? '0') + 1) })
      return { modified }
    },
  }),
}))
vi.mock('../../netlify/cheat-sheet/workbook', () => ({ downloadWorkbook: fixtures.workbook }))
vi.mock('../../netlify/cheat-sheet/linkCheck', () => ({ verifyLink: fixtures.verify, inspectLink: fixtures.inspect }))
vi.mock('../../netlify/cheat-sheet/reviews', () => {
  const review = (url: string): Review => ({
    url, kind: 'guide', language: 'es', area: 'global', reviewUntil: '2099-12-31',
    description: ['Fictional group', 'Gruppo fittizio', 'Grupo ficticio'],
  })
  return {
    reviews: [review('https://example.org/stale')],
  }
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.resetAllMocks()
  storage.clear()
})

const request = () => new Request('https://someone.example/.netlify/functions/cheat-sheet?section=connect')

it('never contacts the workbook when synchronization is paused', async () => {
  vi.stubEnv('VCS_REUSE_AUTHORIZED', 'false')
  expect((await sync()).status).toBe(204)
  expect((await catalog(request())).status).toBe(404)
  expect(fixtures.workbook).not.toHaveBeenCalled()
  expect(fixtures.inspect).not.toHaveBeenCalled()
  expect(fixtures.verify).not.toHaveBeenCalled()
})

it('publishes reviewed and classified workbook links from the persistent snapshot only', async () => {
  vi.stubEnv('VCS_REUSE_AUTHORIZED', undefined)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  fixtures.verify.mockResolvedValue('ok')
  fixtures.inspect.mockImplementation(async (url: string) => ({ status: 'ok', destination: url, language: 'es' }))
  fixtures.workbook.mockResolvedValue([
    { title: 'Cached group', url: 'https://example.org/stale', category: 'community' },
    { title: 'Local group', url: 'https://example.org/local', category: 'community' },
    { title: 'Duplicate direct link', url: 'https://www.meetup.com/topics/vegan', category: 'events' },
    { title: 'Profile reserved for Defend', url: 'https://linktr.ee/ExpandAwareness', category: 'community' },
  ])
  expect((await sync()).status).toBe(204)
  const expected = [
    { title: 'Cached group', source: 'vegan-cheat-sheet' },
    { title: 'Local group', source: 'vegan-cheat-sheet', language: 'es' },
  ]
  expect((await (await catalog(request())).json()).resources).toMatchObject(expected)
  expect(fixtures.inspect).not.toHaveBeenCalledWith('https://linktr.ee/ExpandAwareness')

  fixtures.workbook.mockRejectedValueOnce(new Error('Source offline'))
  expect((await sync()).status).toBe(503)
  expect(storage.get('vegan-cheat-sheet')?.etag).toBe('1')
  expect((await (await catalog(request())).json()).resources).toMatchObject(expected)
})

it('serves one classified record per resource, filtered by path', async () => {
  vi.stubEnv('VCS_REUSE_AUTHORIZED', undefined)
  fixtures.verify.mockResolvedValue('ok')
  fixtures.inspect.mockImplementation(async (url: string) => ({ status: 'ok', destination: url, language: 'en' }))
  fixtures.workbook.mockResolvedValue([
    { title: 'Animal Rights: The Abolitionist Approach', url: 'https://example.org/abolition', category: 'books' },
    { title: '/r/AskVegans', url: 'https://www.reddit.com/r/AskVegans/', category: 'community' },
    { title: '/r/Gardening', url: 'https://www.reddit.com/r/Gardening/', category: 'community' },
  ])
  expect((await sync()).status).toBe(204)
  const get = async (section?: string) => catalog(new Request(`https://someone.example/.netlify/functions/cheat-sheet${section ? `?section=${section}` : ''}`))
  const titles = async (section?: string) => ((await (await get(section)).json()).resources as { title: string }[]).map(resource => resource.title)
  // r/AskVegans is picked for Community and for objections in Understand, so it appears in both without being copied.
  expect(await titles('understand')).toEqual(['Animal Rights: The Abolitionist Approach', 'r/AskVegans'])
  expect(await titles('connect')).toEqual(['r/AskVegans'])
  expect(await titles()).toHaveLength(2)
  expect((await get('everything')).status).toBe(400)
})
