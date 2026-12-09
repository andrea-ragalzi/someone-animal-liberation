import { inspectLink, verifyLink } from '../cheat-sheet/linkCheck'
import { reviews } from '../cheat-sheet/reviews'
import { reuseAuthorized, snapshotKey, snapshotStore } from '../cheat-sheet/store'
import { runSync, type SyncState } from '../cheat-sheet/sync'
import { downloadWorkbook } from '../cheat-sheet/workbook'

export default async function handler() {
  if (!reuseAuthorized()) return new Response(null, { status: 204 })
  try {
    const store = snapshotStore()
    let etag: string | undefined
    await runSync({
      authorized: true, load: downloadWorkbook, verify: verifyLink, inspect: inspectLink, reviews, now: new Date(),
      read: async () => {
        const prior = await store.getWithMetadata(snapshotKey, { type: 'json' })
        etag = prior?.etag
        return (prior?.data as SyncState | undefined) ?? null
      },
      write: async state => {
        const result = await store.setJSON(snapshotKey, state, etag ? { onlyIfMatch: etag } : { onlyIfNew: true })
        if (!result.modified) console.info('A concurrent catalog sync wrote a snapshot')
      },
    })
    return new Response(null, { status: 204 })
  } catch (error) {
    console.error('Vegan Cheat Sheet sync failed', error)
    return new Response(null, { status: 503 })
  }
}
