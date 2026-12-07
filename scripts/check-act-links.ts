import { externalResources } from '../src/data/act/resources'
import { certifications } from '../src/data/act/certifications'

const ids = new Set<string>()
const destinations = new Set<string>()
const checks = new Map<string, Set<string>>()
let issues = 0

function queue(url: string, id: string) {
  const clean = new URL(url)
  if (clean.protocol !== 'https:' || clean.username || clean.password) throw new Error(`Invalid destination: ${url}`)
  clean.hash = ''
  const owners = checks.get(clean.href) ?? new Set<string>()
  owners.add(id)
  checks.set(clean.href, owners)
}

for (const resource of externalResources) {
  const key = new URL(resource.url).href.replace(/\/$/, '')
  if (ids.has(resource.id) || destinations.has(key)) {
    console.error(`Duplicate resource: ${resource.id} ${resource.url}`)
    issues++
  }
  ids.add(resource.id)
  destinations.add(key)
  const age = Date.now() - Date.parse(resource.lastVerified)
  if (resource.status !== 'verified' || !Number.isFinite(age) || age < 0 || age > 180 * 86400000) {
    console.log(`Editorial review due: ${resource.id} (${resource.status}, ${resource.lastVerified})`)
    issues++
  }
  for (const url of [resource.url, ...(resource.sources ?? []), ...Object.values(resource.countryLinks ?? {}), ...Object.values(resource.languageLinks ?? {})]) queue(url, resource.id)
}
for (const scheme of certifications) {
  queue(scheme.url, scheme.id)
  if (scheme.directory) queue(scheme.directory, scheme.id)
}

const pending = [...checks]
async function checkLinks() {
  for (let next = pending.pop(); next; next = pending.pop()) {
    const [url, owners] = next
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
      await response.body?.cancel()
      if (!response.ok || response.redirected) issues++
      const result = response.redirected ? ` → ${response.url}` : ''
      console.log(`${response.status} ${url}${result} (${[...owners].join(', ')})`)
    } catch (error) {
      issues++
      console.error(`Review ${url} (${[...owners].join(', ')}): ${error instanceof Error ? error.message : error}`)
    }
  }
}

await Promise.all(Array.from({ length: 8 }, checkLinks))
console.log(`Checked ${checks.size} URLs. ${issues} need attention. Check content and ethics manually.`)
if (issues) process.exitCode = 1
