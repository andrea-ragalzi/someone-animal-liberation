// Visual review helper. Captures the main routes at the agreed review widths.
// Usage: node scripts/screenshots.mjs <output-dir> [--widths=390,1440] [--routes=en/,en/act/] [--full] [--base=http://127.0.0.1:4173]
// Requires a running preview server (npm run preview -- --port 4173).
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright-core'

const args = Object.fromEntries(process.argv.slice(3).map(arg => {
  const [key, value = 'true'] = arg.replace(/^--/, '').split('=')
  return [key, value]
}))
const out = process.argv[2] || 'reports/redesign/screenshots/latest'
const base = args.base || 'http://127.0.0.1:4173'
const widths = (args.widths || '390,1440').split(',').map(Number)
const routes = (args.routes || 'en/,en/understand/,en/act/,en/defend/,en/faq/').split(',')
const heights = { 320: 640, 360: 740, 375: 667, 390: 844, 430: 932, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 }

await mkdir(out, { recursive: true })
const browser = await chromium.launch()
const problems = []
for (const width of widths) {
  const mobile = width < 768
  const context = await browser.newContext({
    viewport: { width, height: heights[width] || 900 },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: args.reduced ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  page.on('console', message => { if (message.type() === 'error') problems.push(`${width} console: ${message.text()}`) })
  page.on('pageerror', error => problems.push(`${width} pageerror: ${error.message}`))
  for (const route of routes) {
    await page.goto(`${base}/${route}`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    if (args.full) {
      // Scroll through the page so lazy images load before a full-page capture.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * .8) { window.scrollTo(0, y); await new Promise(resolve => setTimeout(resolve, 120)) }
        window.scrollTo(0, 0)
      })
      await page.waitForLoadState('networkidle')
    }
    // Let the one-off hero animation finish unless motion is reduced.
    await page.waitForTimeout(args.reduced ? 250 : 2300)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (overflow > 0) problems.push(`${width} ${route}: horizontal overflow ${overflow}px`)
    const broken = await page.evaluate(() => [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.src))
    if (broken.length) problems.push(`${width} ${route}: broken images ${broken.join(', ')}`)
    const name = `${route.replace(/\/$/, '').replace(/\//g, '-') || 'root'}-${width}`
    await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: Boolean(args.full) })
  }
  await context.close()
}
await browser.close()
console.log(problems.length ? problems.join('\n') : 'No overflow, broken images or console errors detected.')
