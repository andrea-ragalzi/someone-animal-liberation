import { directResources } from '../../src/data/directResources'
import { libraryPaths, pathsOf, type LibraryPath } from '../../src/data/library'
import { reviews } from '../cheat-sheet/reviews'
import { reuseAuthorized, snapshotKey, snapshotStore } from '../cheat-sheet/store'
import { libraryResources, type SyncState } from '../cheat-sheet/sync'
import { resourceIdentity } from '../cheat-sheet/urls'

// Direct services ship with the page itself, so the API never repeats them.
const directLinks = new Set(directResources.map(resource => resourceIdentity(resource.url)))

export default async function handler(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET' } })
  if (!reuseAuthorized()) return new Response(null, { status: 404, headers })
  const section = new URL(request.url).searchParams.get('section')
  if (section && !libraryPaths.includes(section as LibraryPath)) return new Response(null, { status: 400, headers })
  try {
    const state = await snapshotStore().get(snapshotKey, { type: 'json' }) as SyncState | null
    if (!state) return new Response(null, { status: 503, headers })
    const resources = libraryResources(state, reviews, new Date())
      .filter(resource => !directLinks.has(resourceIdentity(resource.url)) && (!section || pathsOf(resource).includes(section as LibraryPath)))
    return Response.json({ syncedAt: state.publication.syncedAt, resources }, { headers })
  } catch (error) {
    console.error('Vegan Cheat Sheet snapshot unavailable', error)
    return new Response(null, { status: 503, headers })
  }
}
