// Local preview of the built site with the full library catalogue.
// `vite preview` has no Netlify Functions, so this serves `dist/` and answers
// /.netlify/functions/cheat-sheet from the real catalogue fixture, run through
// the same sync and editorial layer as production (no network checks).
//
//   npm run build && npx tsx scripts/preview-library.ts [port]
import { preview } from 'vite'
import catalog from '../src/tests/fixtures/vegan-cheat-sheet-2026-12.json'
import { directResources } from '../src/data/directResources'
import { libraryPaths, pathsOf, type LibraryPath } from '../src/data/library'
import { resourceIdentity } from '../src/lib/urls'
import type { CatalogCategory } from '../src/data/cheatSheet'
import { reviews } from '../netlify/cheat-sheet/reviews'
import { libraryResources, runSync, type SyncState } from '../netlify/cheat-sheet/sync'

const port = Number(process.argv[2] ?? 4173)
const entries = (catalog as { title: string; url: string; category: string; language?: string; area?: string }[])
  .map(entry => ({ ...entry, category: entry.category as CatalogCategory, area: entry.area ?? 'ZZ' }))
const languages = new Map(entries.map(entry => [entry.url, entry.language]))

let state: SyncState | undefined
const now = new Date()
await runSync({
  authorized: true, load: async () => entries, read: async () => null, reviews, now,
  checkLimit: entries.length + reviews.length,
  verify: async () => 'ok',
  inspect: async url => ({ status: 'ok', destination: url, language: languages.get(url) }),
  write: async next => { state = next },
})
if (!state) throw new Error('The fixture did not produce a snapshot')
const directLinks = new Set(directResources.map(resource => resourceIdentity(resource.url)))
const library = libraryResources(state, reviews, now).filter(resource => !directLinks.has(resourceIdentity(resource.url)))
const syncedAt = state.publication.syncedAt

const server = await preview({
  preview: { port, host: '127.0.0.1', strictPort: true },
  plugins: [{
    name: 'library-function',
    configurePreviewServer(server) {
      server.middlewares.use('/.netlify/functions/cheat-sheet', (request, response) => {
        const section = new URL(request.url ?? '/', 'http://local').searchParams.get('section')
        if (section && !libraryPaths.includes(section as LibraryPath)) {
          response.statusCode = 400
          return response.end()
        }
        const resources = section ? library.filter(resource => pathsOf(resource).includes(section as LibraryPath)) : library
        response.setHeader('Content-Type', 'application/json')
        response.end(JSON.stringify({ syncedAt, resources }))
      })
    },
  }],
})
console.log(`Library: ${library.length} resources from the fixture (${entries.length} workbook entries).`)
server.printUrls()
