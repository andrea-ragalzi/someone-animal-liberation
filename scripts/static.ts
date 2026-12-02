import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import type * as Render from '../src/prerender'

const base = process.env.BASE_PATH || '/'
if (!/^\/(?:[A-Za-z0-9._-]+\/)*$/.test(base) || base.split('/').some(segment => segment === '..' || segment === '.')) throw new Error('BASE_PATH must be an absolute path ending in a slash')
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined
if (site && (!['http:', 'https:'].includes(site.protocol) || site.pathname !== '/' || site.search || site.hash || site.username || site.password)) {
  throw new Error('SITE_URL must be an http or https origin. Set the subdirectory separately with BASE_PATH.')
}
const absolute = (route: string) => site ? new URL(`${base}${route}`, site).href : `${base}${route}`
const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
const template = await readFile('dist/index.html', 'utf8')
const fontAssets = (await readdir('dist/assets')).filter(file => /^(manrope|playfair-display)-latin-wght-normal-.+\.woff2$/.test(file))
const fontPreloads = fontAssets
  .map(file => `<link rel="preload" href="${base}assets/${file}" as="font" type="font/woff2" crossorigin />`)
  .join('\n')
const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' })

try {
  const { renderPage, routes, legacyRoutes, metadata, languages, t } = await vite.ssrLoadModule('/src/prerender.tsx') as typeof Render
  const indexable = (route: string) => !['search', '404'].includes(route)
  for (const language of languages) {
    for (const route of [...routes, '404']) {
      const current = [language, route].filter(Boolean).join('/')
      const { title: name, description } = metadata(language, route)
      const title = `${name} | Someone`
      const url = absolute(`${current}/`)
      const alternates = languages.map(code => `<link rel="alternate" hreflang="${code}" href="${escape(absolute(`${[code, route].filter(Boolean).join('/')}/`))}" />`).join('\n')
      const head = [
        `<title>${escape(title)}</title>`,
        `<link rel="canonical" href="${escape(url)}" />`,
        indexable(route) ? alternates : '',
        `<meta name="robots" content="${indexable(route) ? 'index' : 'noindex'},follow" />`,
        `<meta property="og:url" content="${escape(url)}" />`,
        `<meta property="og:image" content="${escape(absolute('images/cow.webp'))}" />`,
        `<meta property="og:locale" content="${{ en: 'en_GB', it: 'it_IT', es: 'es_ES' }[language]}" />`,
      ].join('\n')
      const markup = renderPage(`${base}${current}`, base)
      const html = template
        .replace('<html lang="en">', `<html lang="${language}">`)
        .replace(/<title>.*?<\/title>/, () => head)
        .replace('</head>', () => `${fontPreloads}\n</head>`)
        .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix: string) => prefix + escape(description))
        .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix: string) => prefix + escape(title))
        .replace('<div id="root"></div>', () => `<div id="root" data-rendered-path="${escape(base + current)}">${markup}</div>`)
      const directory = path.join('dist', current)
      await mkdir(directory, { recursive: true })
      await writeFile(path.join(directory, 'index.html'), html)
      if (language === 'en' && route === '404') await writeFile('dist/404.html', html)
      if (language === 'en' && !route) await writeFile('dist/index.html', html)
    }
    for (const [legacy, destination] of legacyRoutes) {
      const current = [language, legacy].join('/')
      const [route, fragment] = destination.split('#')
      const target = `${base}${[language, route].filter(Boolean).join('/')}/${fragment ? `#${fragment}` : ''}`
      const markup = `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <meta http-equiv="refresh" content="0;url=${escape(target)}">
  <link rel="canonical" href="${escape(site ? new URL(target, site).href : target)}">
  <title>Someone</title>
</head>
<body><main><a href="${escape(target)}">${escape(t(language, 'redirect'))}</a></main></body>
</html>`
      const directory = path.join('dist', current)
      await mkdir(directory, { recursive: true })
      await writeFile(path.join(directory, 'index.html'), markup)
    }
  }
  const sitemap = site ? languages.flatMap(code => routes.filter(indexable).map(route => {
    const url = absolute(`${[code, route].filter(Boolean).join('/')}/`)
    return `<url><loc>${escape(url)}</loc></url>`
  })).join('\n') : ''
  if (sitemap) await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`)
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n${sitemap ? `Sitemap: ${absolute('sitemap.xml')}\n` : ''}`)
  console.log(`Rendered ${(routes.length + 1) * languages.length} localized pages and ${legacyRoutes.size * languages.length} legacy redirects${site ? ' and an XML sitemap' : ''}.`)
} finally { await vite.close() }
