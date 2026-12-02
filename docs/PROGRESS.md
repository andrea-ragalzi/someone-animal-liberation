# Development progress

Historical record of the original release, before the continuous editorial guide. Current architecture and checks are described in [README](../README.md).

1. Foundation. Empty workspace inspected. Establish the static Vite app, local assets, language-aware routes, and editorial design.
2. Education. Implement structured, reference-linked chapters for all three journeys with a shared reading layout.
3. Interactions. Implement validated branching experiences, search, checklists, sharing, and local progress.
4. Editorial. Write and localize the content, record asset and reference provenance, and flag expert-review needs.
5. Quality. Exercise routes and primary flows in production, inspect responsive screenshots, run accessibility and performance checks, and document deployment.

## Phase results

- Foundation. Implemented the Vite shell, language-aware URLs, local variable fonts, WebP portraits, and responsive layouts. Search normalization first failed on diacritics and whitespace, then passed.
- Education. Authored 33 chapters in each of three languages. The content validator caught a duplicate stable chapter ID shared by two journeys. Renamed the practical chapter and updated its checklist link.
- Interactions. Implemented local search and filters, progress, both checklists, 15 objections, 17 branching experiences, consent-gated links, QR and print. Branch tests first failed on unknown answers and invalid graphs, then passed after traversal and validation were implemented.
- Editorial. Added the source registry, evidence descriptions, specialist review flags, and photo credits. See [editorial and asset provenance](EDITORIAL.md).
- Quality. Tested the static output in Chromium at desktop, tablet, and mobile sizes. Matched Playwright to the cached browser revision and scoped Vitest to its own suite. The first mobile Lighthouse run reported performance 66. Deferring the educational data and hydrating the matching prerender raised it to 91 before the final font and image adjustments.

## Release verification

- `npm run lint`, `npm run typecheck`, `npm test` and the production build passed. Vitest passed 10 tests.
- Playwright passed 32 tests across desktop Chromium and Chromium tablet and mobile emulations. One mobile-menu test was inapplicable on desktop. Seven representative screens had no axe violations under the selected WCAG tags at each viewport. Browser checks do not certify WCAG 2.2 AA.
- Inspected nine screenshots across the homepage, an Italian chapter and a Spanish simulator profile at 1440, 820 and 390 CSS pixels.
- The production crawl fetched 288 indexable pages and checked 3,672 localized internal links. The sitemap lists 288 indexable pages. The build contains 297 localized HTML pages, including search, progress and 404 pages. A second build verified subdirectory links, canonical URLs, the sitemap and asset paths for GitHub Pages.
- Local Lighthouse 13.6.0 with throttled mobile defaults gave the English homepage **96 / 100 / 100 / 100** in performance, accessibility, best practices and SEO. Its LCP was 2.8 seconds and CLS 0. The English individuality chapter scored **100 / 100 / 100 / 100** in both the desktop and mobile runs. Scores describe these local runs. Production hosting and assistive-technology testing remain unverified.
