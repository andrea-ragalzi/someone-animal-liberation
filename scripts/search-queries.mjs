// Search QA helper: runs realistic Act queries in a real browser, in every edition, and prints the top results.
// Usage: node scripts/search-queries.mjs [base-url]   (requires a running preview server, default http://127.0.0.1:4173)
import { chromium } from 'playwright-core'
const base = process.argv[2] || 'http://127.0.0.1:4173'
const queries = {
  en: ['E120','gelatine','vegan shoes','vegan toothpaste','cruelty-free','vitamin B12','cheap vegan meals','vegan restaurants','vegan mentoring','vegan products in Argentina','animal sanctuaries','vegan wine','household cleaning','vegan or cruelty free'],
  it: ['E120','gelatina','scarpe vegan','dentifricio vegan','cruelty-free','vitamina B12','pasti vegan economici','ristoranti vegani','mentore vegan','prodotti vegani in Argentina','santuari per animali','vino vegano','detersivi'],
  es: ['E120','gelatina','zapatos veganos','pasta de dientes vegana','cruelty-free','vitamina B12','comidas veganas baratas','restaurantes veganos','mentoría vegana','productos veganos en Argentina','santuarios de animales','vino vegano','productos de limpieza'],
}
const browser = await chromium.launch()
const page = await browser.newPage()
for (const [lang, qs] of Object.entries(queries)) {
  for (const q of qs) {
    await page.goto(`${base}/${lang}/act/resources/?q=${encodeURIComponent(q)}`, { waitUntil: 'networkidle' })
    await page.waitForSelector('[data-resource-status]:not(:empty)')
    const status = await page.textContent('[data-resource-status]')
    const top = await page.$$eval('[data-resource-list] > li:not([hidden])', els => els.slice(0, 4).map(e => (e.dataset.actResult === 'guidance' ? '[G] ' : '') + e.querySelector('h3').textContent.trim() + ' (' + (e.querySelector('.resource-provider')?.textContent ?? '') + ')'))
    console.log(`${lang} | ${q} | ${status}\n   ${top.join('\n   ')}`)
  }
}
await browser.close()
