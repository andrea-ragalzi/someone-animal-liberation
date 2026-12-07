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
// Netlify exposes the commit as COMMIT_REF; other hosts can set BUILD_ID.
const build = (process.env.COMMIT_REF || process.env.BUILD_ID || '').slice(0, 12)
const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
const template = await readFile('dist/index.html', 'utf8')
const fontAssets = (await readdir('dist/assets')).filter(file => /^(manrope|fraunces)-latin-wght-normal-.+\.woff2$/.test(file))
const fontPreloads = fontAssets
  .map(file => `<link rel="preload" href="${base}assets/${file}" as="font" type="font/woff2" crossorigin />`)
  .join('\n')
const topics = {
  en: ['Ethical veganism', 'Animal liberation', 'Antispeciesism'],
  it: ['Veganismo etico', 'Liberazione animale', 'Antispecismo'],
  es: ['Veganismo ético', 'Liberación animal', 'Antiespecismo'],
} as const
const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' })

try {
  const { renderPage, routes, legacyRoutes, metadata, languages, t } = await vite.ssrLoadModule('/src/prerender.tsx') as typeof Render
  const indexable = (route: string) => !['search', '404'].includes(route)
  for (const language of languages) {
    for (const route of [...routes, '404']) {
      const current = [language, route].filter(Boolean).join('/')
      const page = metadata(language, route)
      const home = !route
      const title = home ? `Someone — ${t(language, 'subtitle')}` : `${page.title} — Someone`
      const description = home ? `${t(language, 'tagline')} ${t(language, 'summary')}` : page.description
      const url = absolute(`${current}/`)
      const website = { '@type': 'WebSite', '@id': absolute('#website'), name: 'Someone', alternateName: `Someone — ${t('en', 'subtitle')}`, url: absolute(''), inLanguage: languages }
      const structuredData = site && indexable(route) ? {
        '@context': 'https://schema.org',
        '@graph': [
          home ? { ...website, description: t('en', 'summary'), slogan: t('en', 'tagline') } : website,
          {
            '@type': 'WebPage',
            '@id': `${url}#webpage`,
            url,
            name: title,
            description,
            inLanguage: language,
            isPartOf: { '@id': absolute('#website') },
            about: topics[language].map(name => ({ '@type': 'Thing', name })),
            primaryImageOfPage: { '@type': 'ImageObject', url: absolute(`og-${language}.jpg`) },
          },
        ],
      } : undefined
      const alternates = languages.map(code => `<link rel="alternate" hreflang="${code}" href="${escape(absolute(`${[code, route].filter(Boolean).join('/')}/`))}" />`)
        // The bare root negotiates the language, so it is the default for the home page; other pages default to English.
        .concat(`<link rel="alternate" hreflang="x-default" href="${escape(absolute(route ? `en/${route}/` : ''))}" />`)
        .join('\n')
      const head = [
        `<title>${escape(title)}</title>`,
        `<link rel="canonical" href="${escape(url)}" />`,
        indexable(route) ? alternates : '',
        `<meta name="robots" content="${indexable(route) ? 'index' : 'noindex'},follow" />`,
        // Identifies the deployed revision, so reviews of different editions can confirm they saw the same build.
        build ? `<meta name="build" content="${escape(build)}" />` : '',
        `<meta property="og:url" content="${escape(url)}" />`,
        `<meta property="og:image" content="${escape(absolute(`og-${language}.jpg`))}" />`,
        `<meta property="og:image:type" content="image/jpeg" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta property="og:image:alt" content="${escape(`Someone. ${t(language, 'tagline')} ${t(language, 'photoHorizon')}`)}" />`,
        `<meta property="og:locale" content="${{ en: 'en_GB', it: 'it_IT', es: 'es_ES' }[language]}" />`,
        ...languages.filter(code => code !== language).map(code => `<meta property="og:locale:alternate" content="${{ en: 'en_GB', it: 'it_IT', es: 'es_ES' }[code]}" />`),
        `<meta name="twitter:title" content="${escape(title)}" />`,
        `<meta name="twitter:description" content="${escape(description)}" />`,
        `<meta name="twitter:image" content="${escape(absolute(`og-${language}.jpg`))}" />`,
        `<meta name="twitter:image:alt" content="${escape(`Someone. ${t(language, 'tagline')} ${t(language, 'photoHorizon')}`)}" />`,
        structuredData ? `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>` : '',
      ].filter(Boolean).join('\n')
      const markup = renderPage(`${base}${current}`, base)
      const html = template
        .replace('<html lang="en">', `<html lang="${language}">`)
        .replace(/<title>.*?<\/title>/, () => head)
        .replace('</head>', () => `${fontPreloads}\n</head>`)
        .replace(/href="\/(mark\.svg|site\.webmanifest)"/g, (_, file: string) => `href="${base}${file}"`)
        .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix: string) => prefix + escape(description))
        .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix: string) => prefix + escape(title))
        .replace(/<div id="root">[\s\S]*?<\/main>\s*<\/div>/, () => `<div id="root" data-rendered-path="${escape(base + current)}">${markup}</div>`)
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
  <title>Someone — ${escape(t(language, 'subtitle'))}</title>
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
