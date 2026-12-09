// Renders the 1200×630 Open Graph cards (one per language) from the horizon photograph.
// Usage: node scripts/og.mjs   (writes public/og-{en,it,es}.jpg)
import { mkdtemp, readdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const fonts = path.join(root, 'node_modules/@fontsource-variable')
const fraunces = (await readdir(path.join(fonts, 'fraunces/files'))).find(file => file === 'fraunces-latin-wght-normal.woff2')
const manrope = (await readdir(path.join(fonts, 'manrope/files'))).find(file => file === 'manrope-latin-wght-normal.woff2')
const cards = {
  en: [['Freedom is not', 'a human privilege.'], 'Their lives belong to them.', 'Ethical Veganism & Animal Liberation'],
  it: [['La libertà non è', 'un privilegio umano.'], 'La loro vita appartiene a loro.', 'Veganismo etico e liberazione animale'],
  es: [['La libertad no es', 'un privilegio humano.'], 'Sus vidas les pertenecen.', 'Veganismo ético y liberación animal'],
}
const dir = await mkdtemp(path.join(tmpdir(), 'someone-og-'))
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
for (const [language, [claim, tagline, descriptor]] of Object.entries(cards)) {
  const html = `<!doctype html><html lang="${language}"><style>
    @font-face { font-family: F; src: url("file://${fonts}/fraunces/files/${fraunces}") format("woff2"); font-weight: 100 900; }
    @font-face { font-family: M; src: url("file://${fonts}/manrope/files/${manrope}") format("woff2"); font-weight: 200 800; }
    body { margin: 0; width: 1200px; height: 630px; background: #101713 url("file://${root}/public/images/horizon-1600.webp") 50% 80% / cover; color: #f4f3ed; position: relative; overflow: hidden; }
    body::before { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(16 23 19 / .7), transparent 62%), linear-gradient(0deg, rgb(16 23 19 / .8), transparent 40%); }
    main { position: absolute; left: 72px; top: 70px; right: 72px; }
    h1 { margin: 0; font: 330 118px/.9 F; letter-spacing: -.045em; }
    h1 span { display: block; }
    p { margin: 26px 0 0; font: 380 34px/1.25 F; color: #c5d0ca; max-width: 24ch; text-wrap: balance; }
    small { position: absolute; left: 72px; bottom: 54px; font: 650 22px/1 M; color: #c5d0ca; }
    small b { color: #a3cb9d; font-weight: 650; }
  </style><main><h1>${claim.map(line => `<span>${line}</span>`).join('')}</h1><p>${tagline}</p></main><small>${descriptor}</small></html>`
  const file = path.join(dir, `${language}.html`)
  await writeFile(file, html)
  await page.goto(`file://${file}`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: path.join(root, `public/og-${language}.jpg`), type: 'jpeg', quality: 82 })
}
await browser.close()
console.log('Wrote public/og-en.jpg, public/og-it.jpg, public/og-es.jpg')
