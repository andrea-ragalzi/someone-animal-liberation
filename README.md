# Someone. — Antispeciesism and animal liberation

**Their lives belong to them.**

Someone is an independent educational guide to ethical veganism, antispeciesism and animal liberation. It starts from the individual animal whose life is at stake. **Understand** explains exploitation, **Act** helps readers become and live vegan, **Defend** offers ways to take action, **Connect** helps readers find people and events, and **Tools & Resources** links to practical and advocacy references. All routes are available in English, Italian and Spanish.

- Website: <https://someone-animal-liberation.netlify.app>
- Repository: <https://github.com/andrea-ragalzi/someone-animal-liberation>

## Development

Use Node.js 24 LTS (Node 22.13+ also supported).

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright tests the built site on desktop, tablet and mobile Chromium. Build before running it. To test against an existing local preview, set `PREVIEW_PORT` to its port. Use `npm run preview` to inspect the production output locally.

The application has no accounts or application backend. Outbound resources are opened by the visitor. Readers can choose to remember their onboarding progress in the browser. The official production site can send usage statistics to Umami Cloud.

## Deploy

Set `SITE_URL` to the public origin, for example `https://someone-animal-liberation.netlify.app`, before building. This generates absolute canonical and Open Graph URLs and the XML sitemap. The default local build omits the sitemap because the public URL is unknown. Use `BASE_PATH` for a subdirectory, with both slashes, for example `/someone/`. Keep directory index serving enabled and publish the contents of `dist/`.

- **Netlify.** The production site, `someone-animal-liberation`, deploys automatically from `main` at <https://someone-animal-liberation.netlify.app>. `netlify.toml` specifies the command, output directory, Node version and `SITE_URL`. For a fork, change `SITE_URL` in `netlify.toml` to your own origin.
- **Vercel.** Import the repository, use Node 24, set `SITE_URL`, and deploy. `vercel.json` specifies the static output and trailing-slash URL handling.
- **GitHub Pages.** Build with `SITE_URL=https://YOUR-ACCOUNT.github.io BASE_PATH=/YOUR-REPOSITORY/ npm run build` for a project site, or leave out `BASE_PATH` for a root site. Upload `dist/` as the Pages artifact from a workflow, or publish its contents using the branch-based Pages deployment. The generated real directories support direct links and `404.html` handles missing paths. Repository subdirectories do not control the origin’s root `robots.txt`.

The [external resources guide](docs/VEGAN-CHEAT-SHEET.md) documents source permissions, direct links, editorial review and daily Netlify synchronization.

Visitors who open the bare root are sent to the edition matching their browser’s first supported language (Italian or Spanish; otherwise the English home stays). On Netlify this happens server-side through `public/_redirects`; on other hosts `src/main.tsx` applies the same rule in the browser. Every language link points to an explicit `/en/`, `/it/` or `/es/` path, so a language the reader has chosen is never overridden, and language selection does not use browser storage. Act keeps directory filters in a shareable URL, independently of the edition language. Readers can choose to save their last visited onboarding step locally. Guidelines and directory links are readable without JavaScript. The former `/directory/` page no longer exists: its addresses, with or without filters, redirect to Defend.

Build output contains localized HTML per route, a custom 404 document, and locally bundled fonts and photos. Reading routes use native links and a small enhancement that preserves anchors when switching languages. Search filters the prerendered links using an index in the current language. Client-side fallback routes load the React app when needed. No edge functions or SPA rewrite are required for valid routes. Hosting documentation is available for [Netlify static routing](https://docs.netlify.com/resources/troubleshooting/request-chain/), [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json), and [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-for-github-pages).

### Umami Cloud Analytics

1. In Umami Cloud, add a website for `someone-animal-liberation.netlify.app`. Open the website’s tracking code and copy the UUID from `data-website-id`. [Umami tracking setup](https://docs.umami.is/docs/collect-data).
2. In Netlify, set `VITE_UMAMI_WEBSITE_ID` to that UUID in the **Production** deploy context, with the **Builds** scope. Trigger a new production build when ready to publish. The website ID is public and is embedded in the build. Use the website ID rather than an API key. [Netlify environment variables](https://docs.netlify.com/build/configure-builds/environment-variables/).
3. Confirm a visit and a campaign in the Umami dashboard after publishing. Visits with Do Not Track enabled or a tracker blocker might be excluded.

The tracker requires a production build, a valid website ID and the exact origin `https://someone-animal-liberation.netlify.app`. Local previews, deploy previews, branch domains and mirrors do not load it. Removing the variable and rebuilding disables tracking. Session recording, identification and automatic event collection are off.

Pageviews use the localized route. In-page anchors and filter changes share a pageview. Campaign links use `utm_source`, `utm_medium` and `utm_campaign`. Use public campaign labels of up to 64 characters with letters, digits, hyphens or underscores. The Instagram bio, Instagram story, WhatsApp share and street QR links can all use the bare root. The language redirect preserves these parameters.

| Event | Property |
| --- | --- |
| `pathway-selection` | `pathway` |
| `language-change` | `to` |
| `external-resource-click` | `resource` |
| `activism-group-click` | `group` |
| `contact-click` | `channel` |

Before release, run the browser check with a test ID. Playwright serves the built pages under an intercepted official origin and intercepts the tracker and analytics requests. The check does not send analytics to Umami Cloud.

```sh
export VITE_UMAMI_WEBSITE_ID=11111111-2222-4333-8444-555555555555
npm run build
npm run test:e2e -- e2e/analytics.spec.ts
unset VITE_UMAMI_WEBSITE_ID
```

## Architecture and content maintenance

- `src/content/{en,it,es}/` holds the top-level editorial pages. Act’s guide and onboarding documents are in the `act/` subdirectory of each edition. Start each file with `# Page title`, then use `## stable-id | Section title` for chapters and `### stable-id | Subsection title` for linked subsections. Ordinary Markdown subheadings use no ID. Use the same ordered IDs across languages so shared headings survive language changes. Use Markdown for introductions, including contextual links and citations. Media entries use the same subsection format, and their order may vary by edition while section IDs stay shared.
- Add source records to `content/editorial/source-registry.json` before using their bracketed keys in Markdown. The renderer turns those keys into numbered links to the bibliography. For internal links, use a language-neutral path such as `/act/food/#meals` or a local fragment such as `#meals`.
- `src/data/legacy.ts` maps old addresses to their current destinations. `scripts/static.ts` writes localized HTML and redirect files after Vite emits browser bundles. Redirects also work on static hosting without JavaScript.
- `src/data/site.ts` holds the public contact configuration and `editorialUpdated`, shown in the footer and on About. It is set automatically at build time to the date of the last commit that changed reader-facing content (`src/content`, `src/data`, `src/i18n`, `content/editorial`); uncommitted edits there count as today. The Act verification dates (`certificationsVerified`, `lastVerified`) stay manual, because they record when someone actually checked the resources.
- Run `npm run validate` after editorial changes. It checks localized structure, source keys, link destinations and legacy redirects. Run the full build and browser suite before publishing.

For the Act route and data model, see the [Act research and maintenance notes](docs/act-research.md). Before further editorial expansion, run the [five-minute usability test](docs/USABILITY-TEST.md). See the [contributor checklist](content/editorial/content-review-checklist.md), [editorial and asset provenance](docs/EDITORIAL.md) and the [design notes](DESIGN.md).
