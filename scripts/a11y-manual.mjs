import { chromium } from 'playwright-core'
const base = 'http://127.0.0.1:4173'
const browser = await chromium.launch()
const out = []
// 1. Keyboard order and visible focus on the home page (desktop).
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(`${base}/en/`)
  const seq = []
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab')
    seq.push(await page.evaluate(() => {
      const el = document.activeElement, cs = getComputedStyle(el)
      return `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent).trim().slice(0, 40)}" outline=${cs.outlineStyle}/${cs.outlineWidth}`
    }))
  }
  out.push('## Keyboard order, /en/ desktop', ...seq.map((s, i) => `${i + 1}. ${s}`))
  await page.close()
}
// 2. Touch targets on phones (non-inline controls must be ≥ 24px; we aim for 44px).
for (const route of ['en/', 'en/understand/', 'en/act/', 'en/defend/', 'en/faq/']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.goto(`${base}/${route}`)
  await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true }))
  const small = await page.evaluate(() => [...document.querySelectorAll('a, button, summary, input')].filter(el => {
    const r = el.getBoundingClientRect(); if (!r.width) return false
    const inline = el.closest('p, li') && !el.closest('nav, .step-links, .hero-actions, .pathways') && getComputedStyle(el).display === 'inline'
    const cite = el.classList.contains('citation') || el.classList.contains('photo-credit')
    return !inline && !cite && (r.height < 44 || r.width < 24)
  }).map(el => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`))
  out.push(`## Targets under 44px tall on /${route} (390px): ${small.length ? small.join('; ') : 'none'}`)
  await ctx.close()
}
// 3. 200% default text size (browser font setting) at 390px: no horizontal overflow.
for (const route of ['en/', 'en/understand/', 'en/act/', 'it/defend/', 'es/faq/']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true })
  const page = await ctx.newPage()
  await page.goto(`${base}/${route}`)
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
  await page.waitForTimeout(200)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  out.push(`## 200% text /${route}: horizontal overflow ${overflow}px`)
  if (route === 'en/understand/') await page.screenshot({ path: 'reports/redesign/screenshots/a11y-text-200-understand-390.png' })
  await ctx.close()
}
await browser.close()
console.log(out.join('\n'))
