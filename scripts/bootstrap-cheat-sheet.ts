import { readFile, writeFile } from 'node:fs/promises'
import { libraryPaths, pathsOf } from '../src/data/library'
import { inspectLink, verifyLink } from '../netlify/cheat-sheet/linkCheck'
import { reviews } from '../netlify/cheat-sheet/reviews'
import { reuseAuthorized } from '../netlify/cheat-sheet/store'
import { libraryResources, runSync, type SyncState } from '../netlify/cheat-sheet/sync'
import { downloadWorkbook } from '../netlify/cheat-sheet/workbook'

const output = process.argv[2]
if (!output || !reuseAuthorized()) throw new Error('Provide a snapshot output path with import enabled')

const previous = process.argv[3]
const prior = previous ? JSON.parse(await readFile(previous, 'utf8')) as SyncState : null
const candidates = await downloadWorkbook()
console.log(`Read ${candidates.length} links from the original Google workbook.`)
await runSync({
  authorized: true, load: async () => candidates, verify: verifyLink, inspect: inspectLink, reviews,
  read: async () => prior, checkLimit: prior ? 60 : candidates.length + reviews.length, now: new Date(),
  write: async state => {
    await writeFile(output, JSON.stringify(state), { flag: 'wx' })
    const library = libraryResources(state, reviews, new Date())
    const counts = Object.fromEntries(libraryPaths.map(path => [path, library.filter(resource => pathsOf(resource).includes(path)).length]))
    console.log(`Checked ${Object.keys(state.checks).length} candidates. Library resources per path:`, counts)
    console.log('Run scripts/review-library.ts on this snapshot for holds and unclassified entries.')
  },
})
