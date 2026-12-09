// Reports what Someone's editorial layer does to a sync snapshot, so a daily import never changes the library
// silently. Usage: npx tsx scripts/review-library.ts <snapshot.json>
// (a SyncState written by scripts/bootstrap-cheat-sheet.ts or downloaded with `netlify blobs:get vegan-cheat-sheet snapshot-v1`).
import { readFile } from 'node:fs/promises'
import { reviews } from '../netlify/cheat-sheet/reviews'
import { reviewLibrary, type SyncState } from '../netlify/cheat-sheet/sync'
import { libraryPaths, pathsOf, topics } from '../src/data/library'
import { picks } from '../src/data/libraryPicks'
import { resourceIdentity } from '../src/lib/urls'

const input = process.argv[2]
if (!input) throw new Error('Provide the path of a sync snapshot (SyncState JSON)')
const state = JSON.parse(await readFile(input, 'utf8')) as SyncState
const { resources, held, unmatched } = reviewLibrary(state, reviews, new Date())

const count = <T extends string>(keys: readonly T[], of: (key: T) => number) => Object.fromEntries(keys.map(key => [key, of(key)]))
console.log(`Published ${resources.length} resources from ${state.publication.resources.length} verified workbook entries.`)
console.log('By path:', count(libraryPaths, path => resources.filter(resource => pathsOf(resource).includes(path)).length))
console.log('By topic:', count(topics, topic => resources.filter(resource => resource.topics.includes(topic)).length))
console.log(`Editorial: ${resources.filter(r => r.editorial === 'pick').length} picks, ${resources.filter(r => r.editorial === 'reviewed').length} reviewed, ${resources.filter(r => r.editorial === 'listed').length} listed.`)
console.log(`Language not established: ${resources.filter(r => r.language === 'und').length}.`)

const published = new Set(resources.flatMap(resource => [resource.id, resourceIdentity(resource.url)]))
const orphaned = picks.filter(pick => !published.has(resourceIdentity(pick.url)))
console.log(`\nPicks not in the published catalogue (removed from the workbook, failed the link check, or URL changed): ${orphaned.length}`)
for (const pick of orphaned) console.log(`  ${pick.title} · ${pick.url}`)
console.log(`\nHeld (${held.length}):`)
for (const entry of held) console.log(`  [${entry.reason}] ${entry.title} · ${entry.url}`)
console.log(`\nClassified by category defaults only, consider a rule in netlify/cheat-sheet/editorial.ts (${unmatched.length}):`)
for (const entry of unmatched) console.log(`  [${entry.category}] ${entry.title} · ${entry.url}`)
