# Someone — redesign report (2 December 2026)

See `creative-direction.md` for the audit, the three directions and the decisions. Screenshots are in `screenshots/` and Lighthouse reports in `lighthouse/` (both git-ignored and regenerable with `scripts/screenshots.mjs` and Lighthouse).

## Screenshot index

| Set | Contents |
|---|---|
| `screenshots/before/` | Baseline, home, Understand, Act, Defend and FAQ at 390 and 1440 |
| `screenshots/before-full/` | Baseline full-page home and Act at 390 |
| `screenshots/pass1/`, `pass2/`, `pass2-full/`, `pass3/`, `pass3-full/` | Iteration evidence (see below) |
| `screenshots/after/mobile/`, `after/mobile-full/` | Final home, Understand, Act, Defend and FAQ at 390 (viewport and full page) |
| `screenshots/after/desktop/`, `after/desktop-full/` | The same at 1440 |
| `screenshots/after/reduced-motion/` | Home with `prefers-reduced-motion: reduce` |
| `screenshots/responsive/` | 8 routes × 320, 360, 375, 390, 430, 768, 1024, 1440 and 1920 |
| `screenshots/a11y-text-200-understand-390.png` | Understand with 200% default text size |

## Refinement passes (from real screenshots)

1. **Pass 1 → 2.**
   - Desktop: the tagline collided with the lede in the hero, so the overlay grid became a flex column.
   - Mobile: the hero `<picture>` was inline, leaving a seam.
   - The header felt unbalanced on home, and the "Animal Liberation" descriptor was missing. The descriptor now replaces the wordmark there.
   - Desktop page openings: the photo's intrinsic height hid the title, so the photo was taken out of flow.
   - Act's horizon line was anchored to the wrong element.
   - The footer repeated the tagline.
   - The path heading copy was weak ("Three steps, in order"). It became "Understand it. Stop taking part. Defend them."
   - The standfirst was too large on phones, Act's standfirst became sans, the jump bar got a scroll cue, and lazy images now load in the full-page captures.
2. **Pass 2 → 3.**
   - The desktop hero had no breathing room, so the headline was scaled down and padding added.
   - Steps 2 and 3 mirrored each other as split rows (a template tell). Defend became a wide panorama with two-column text.
   - "Someone, not something" was raised to editorial scale.
   - The closing statement was enlarged.
   - Understand portraits hang into the empty right margin on wide screens.
3. **Pass 3 → final.**
   - Act on desktop sat in a narrow offset column. Reference rows became a two-column grid on a wider measure.
   - Following an anchor drew a focus box on the target heading. That box was removed, and the `:target` colour remains.
   - At 320px the descriptor collided with the headline in all languages, and the longer IT/ES headlines crowded the cattle. The stage was made taller, the headline smaller, and the descriptor hidden below 24rem.
   - Mobile index targets were under 44px and were raised.
   - On FAQ, revealing the filter shifted the layout (CLS 0.094). A `js` class set before paint now reserves its space.

## Tests run (final build)

| Check | Result |
|---|---|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` (unit + content validation) | 6 + 5 passed |
| `npm run build` | pass. 30 localized pages, 273 legacy redirects. Reading-page JS 5.9KB (2.6KB gzip) |
| `npx playwright test` (desktop, iPhone 13, tablet) | **48 passed, 3 skipped by design** |
| New `e2e/redesign.spec.ts` | FAQ filter, Defend filter + copy text + share link (clipboard contents verified), Act jump bar state, progress line, phone bottom navigation (position, current page, ≥44px, does not cover the footer), reduced motion, licence credits |
| Responsive sweep, 9 widths × 8 routes + IT/ES at 320/390/1440 | no horizontal overflow, no broken images, no console errors |

## Accessibility

- **Automated:** axe-core (WCAG 2.0/2.1/2.2 A and AA tags) on home, Understand, Act, Defend, FAQ, Watch and Sources, in EN, IT and ES, at three viewports. **0 violations.** Lighthouse accessibility 100 on all audited pages.
- **Manual** (`scripts/a11y-manual.mjs`, output in `accessibility-manual.txt`):
  - Keyboard order is skip link → navigation → languages → search → content. Every focus stop shows a 3px outline.
  - All non-inline controls on the five main pages are ≥44px tall on a 390px phone.
  - 200% default text size causes no horizontal overflow on 5 routes in 3 languages.
  - Reduced motion removes all animation (tested).
  - Pages also work without scripts (existing no-JS tests pass, and scripted controls stay hidden without JS).
- **Not done:** testing with real screen readers (VoiceOver/NVDA/TalkBack). This is not a claim of formal WCAG conformance.

## Performance (Lighthouse 12, lab data)

Local `vite preview` of a production build with `SITE_URL` set. Mobile uses simulated Moto G Power throttling (slow 4G, 4× CPU).

| Page | Form | Perf | A11y | Best pr. | SEO | FCP | LCP | CLS | TBT | Weight |
|---|---|---|---|---|---|---|---|---|---|---|
| /en/ | mobile | 100 | 100 | 100 | 100 | 0.9 s | 1.8 s | 0 | 0 ms | 178 KB |
| /en/understand/ | mobile | 100 | 100 | 100 | 100 | 0.9 s | 1.6 s | 0 | 0 ms | 165 KB |
| /en/act/ | mobile | 100 | 100 | 100 | 100 | 0.9 s | 1.7 s | 0 | 40 ms | 111 KB |
| /en/defend/ | mobile | 100 | 100 | 100 | 100 | 0.9 s | 1.7 s | 0 | 0 ms | 111 KB |
| /en/faq/ | mobile | 100 | 100 | 100 | 100 | — | — | 0 | — | 85 KB |
| /it/ | mobile | 100 | 100 | 100 | 100 | 0.9 s | 1.7 s | 0 | 0 ms | 179 KB |
| /en/ | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0.4 s | 0 | 0 ms | 157 KB |

The FAQ row was re-run after the layout-shift fix. Before the fix it scored 98 with CLS 0.094. Without `SITE_URL` (a plain local build), SEO is 85 because canonical and hreflang URLs are relative. That is existing, documented behaviour.

**These are laboratory numbers on a local server with no CDN or real network.** No field data (CrUX/RUM) exists for the redesign, so INP has not been measured. TBT ≤ 40ms is only a lab proxy.

## Remaining limitations

- **Skill installation.** The `claude` CLI is not available in this environment, so `claude plugin marketplace add / install` could not run. `webapp-testing`, `theme-factory` and `canvas-design` were read from github.com/anthropics/skills and followed manually. Testing used the project's Node Playwright (1.65.1, browsers already installed) instead of the skill's Python helper. To install them properly, run `claude plugin marketplace add anthropics/skills` and then `claude plugin install example-skills@anthropic-agent-skills`.
- **Hero photograph.** It is real documentary photography (cattle grazing on an open ridge at sunrise, Mandalpatti, India), but the source does not say whether these animals are free-living or owned. The alt text claims nothing beyond what is visible. Ideal replacement brief: a wide, low-horizon photograph of sanctuary residents (cows, pigs, sheep, goats or hens) moving away from the camera into open land at dawn or dusk, with a large calm sky in the upper half for type, no people, fences or buildings, and licensed CC BY/BY-SA, CC0 or with written permission.
- **Fraunces.** Only the weight axis is shipped (36KB), to keep the font budget. The optical-size and softness axes are unused.
- **Search page.** Search still loads the full React client (about 410KB, unchanged from before). Reading pages are unaffected.
- **Secondary pages.** Watch, Sources, Credits, Search and 404 adopted the new system but got fewer dedicated refinement passes than home, Understand, Act, Defend and FAQ.
- Nothing has been committed, pushed or deployed.
