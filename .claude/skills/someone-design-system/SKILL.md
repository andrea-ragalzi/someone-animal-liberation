---
name: someone-design-system
description: Design system, creative direction and ethical content rules for Someone — Animal Liberation (this repository). Use this skill before changing anything visual or user-facing in this project — styles.css, components, pages, imagery, copy in src/i18n, Markdown presentation, navigation, motion, metadata or Open Graph images — and whenever adding a page, section, photo or interactive control, even for "small" tweaks, so the established look, accessibility level and ethical framing are preserved.
---

# Someone design system

Someone is an ethical veganism and animal liberation guide: **Someone. Not Ours. — Their lives are not ours to use.** Information architecture: **Understand · Act · Defend** (plus FAQ, Watch, the companion animal chapter `companions`, About, Sources, Credits), in English, Italian and Spanish.

It is not a diet, wellness, environmental, welfare-reform or recipe brand. Keep the ethical foundation (the individual animal, abolition of use) visible in every decision.

## Creative direction: The Path to Freedom

- **The animals are the protagonists.** Real photographs of individuals living freely (sanctuary or open land), never mascots, never staged rescues, never humans "granting" freedom.
- **Dark → open.** Dark surfaces (`--night`) hold arrival moments: hero, page openings, home path, next-step band, footer. Ivory (`--ivory`) holds reading and practical lookup — the open air. Use the transition to carry meaning, not decoration.
- **One signature: the horizon.** The thin line of light recurs as the reading-progress bar, chapter dividers and the next-step line (`--horizon`). Don't add a second decorative motif.
- Rationale and alternatives: `reports/redesign/creative-direction.md`.

## Tokens (src/styles.css `:root`)

| Role | Token | Value |
|---|---|---|
| Primary background | `--night` | #101713 |
| Elevated surface | `--surface` | #202c25 |
| Silver (secondary text on dark) | `--silver` | #c5d0ca |
| Muted on dark | `--silver-muted` | #9fada5 |
| Liberation green (links/focus on dark) | `--green` | #a3cb9d |
| Ivory (reading surface) | `--ivory` | #f4f3ed |
| Ink / muted ink | `--ink` / `--ink-muted` | #16201a / #48554d |
| Deep green (links/focus on ivory) | `--green-deep` | #2d5a33 |
| Sunrise amber (the film and its CTA **only**) | `--film` / `--film-light` (hover) | #e8bd70 / #f3d59f |

Components use **semantic roles** (`--bg --fg --fg-2 --fg-3 --link --rule --rule-strong --focus --accent`). Dark scopes override them in one selector list; a new dark block should be added to that list rather than hard-coding colours. Contrast is verified by axe on every route — keep new pairs at AA (4.5:1 text, 3:1 UI boundaries).

Type: **Fraunces** (display, light weights 330–420) + **Manrope** (body, UI). Two families only. Fluid scale `--step--1 … --step-4`; spacing `--space-3xs … --space-2xl`; radii `--radius-s` (2px) / `--radius-m` (4px); motion `--ease-out`, `--duration-*`; layout `--measure` (66ch), `--wrap`, `--gutter`, `--nav-height`.

## Layout and pages

Mobile-first. Base styles are the phone layout; breakpoints at 30rem, 48rem (header nav inline, homepage routes in one row), 64rem (sticky contents rail), 80rem. Validate 320, 360, 375, 390, 430, 768, 1024, 1440, 1920.

- **Navigation.** One `<nav aria-label=menu>`: fixed thumb-reach bar on phones (safe-area aware, body padded), inline in the header from 48rem. FAQ shows a short label with the full name kept for assistive tech (label-in-name).
- **Home.** Full-width captioned photo of cattle grazing at sunrise in Mandalpatti (`horizon`, the original grade, dawn motion) with “Freedom is not a human privilege.” and its one-sentence subtitle. **Never remove or replace this photograph.** Hero actions: the amber “Watch the film · 3:42” link with the graphic-content notice attached beneath it on a solid strip, and an “Explore the guide” jump to the routes; both sit on solid ground so they stay legible over the sunrise (a soft left-hand scrim covers the text side from 48rem). The hero link scrolls to the film and starts it in one step; without JS it is an anchor to `#film`. Then the We The Free film (“What really happens on animal farms?”, one-line lede, notice **before** the preview, one-control preview with amber centred play button and “Watch the film · 3:42” bar, source link, next step into Understand revealed after activation; the preview rises into the photo's dark ground from 64rem). Then “Where are you on your journey?”: three core audience cards (curious → Understand, vegan or starting → Act, ready to defend → Defend) and a quieter “Community and resources, for everyone” pair (Connect, Tools). Card colours come from the original design: green-topped surface, ivory Act card, silver-topped Defend, outlined Connect; no uniform outline. The octopus accompanies “Someone, not something.” in the next section. Analytics: `video-click` (activation, `source: hero` from the hero), `video-play` and `video-complete` (player.js events from the player).
- **Understand** = essay in ten chapters (`their-lives`, `perspective`, `respect`, `welfare`, `systems`, `veganism`, `beneficiaries`, `questions`, `necessity`, `decision`): photo opening, serif standfirst, sticky contents with active chapter, horizon progress, chapter portraits, statements, optional disclosures for history, law and evidence, one green CTA into Act at the end. It adapts the outreach flowchart as guided reading: never quizzes, required answers, decision trees or completion screens.
- **Companions / About** = type-only essays (no opening photo). Companions carries an evidence disclosure and numbered veterinary steps; About shows the editorial date (`editorialUpdated` in `src/data/site.ts`, computed from git at build time in `vite.config.ts`) under its title.
- **Act** = practical help for new and experienced vegans: task search in the opening, then three needs in order (start the eight-step guide, talk to someone, quick tools by task), a ruled category list and a country/resource-language form. Each onboarding step pairs short guidance with one purpose-built visual (`src/components/ActVisuals.tsx`, text in `src/data/act/visuals.ts`) and up to three resources ordered by reader language. Progress is opt-in, local, and shown as "read" marks, never scores. All resource metadata (URLs, languages, coverage, support format, requirements, limits) lives once in `src/data/act/resources.ts`; certifications and visuals reference resource IDs. Certification guide opens with "vegan or cruelty-free?". No real certification logos: draw generic example marks.
- **Defend** = field kit: opens (after the standfirst) with four action links and a compact regional directory list from `src/data/defendStart.ts` (links to independent directories and networks, never per-group cards or promises of country coverage), then the people-pleasing chapter, numbered conversation path, dialogue transcripts with speaker roles, dark "Why this can help" notes, filter, copy/share, and the annotated outreach flowchart as a numbered list (the one place the actual question sequence appears).
- **FAQ** = lookup: filter + copy/share per answer.

Don't make pages identical; give a new page a composition that matches its purpose.

## Editorial styling comes from Markdown shape

Content stays in `src/content/{en,it,es}/*.md`; `Markdown` in `src/components/Editorial.tsx` classifies paragraphs so content files stay presentation-free:

- Paragraph starting with a **bold full sentence** (`**…​.**`, `?`, `!`) → `.statement` (display-type opening).
- Paragraph starting with `**Name:**` → dialogue `.turn` (second speaker in a section = advocate).
- Paragraph made only of internal links (` · ` separated) → `.pathways` next steps.
- List items leading with **bold** → reference rows. Ordered lists → numbered steps (use only for real sequences).

Never hard-code educational text in components. New UI strings go in `src/i18n/messages.ts` in all three languages. Keep section IDs stable.

## Ethical content boundaries

- Don't invent studies, statistics, quotes or sources; citations must exist in `content/editorial/source-registry.json`.
- Don't present emotion as evidence; don't dilute the abolitionist position to avoid disagreement. Criticise practices, never readers.
- No dark patterns, fake urgency, guilt mechanics, quizzes, scores, popups, newsletter/donation asks, tracking or third-party requests.
- Graphic material stays behind a clearly labelled, optional link (see Watch).

## Visual assets

- Real, properly licensed photos, stored locally under `public/images/` as AVIF + WebP renditions built by `scripts/images.sh` (crop, resize, silver-green grade). Record source, author, licence and changes in `src/data/navigation.ts` `photos` (rendered on /credits) and `docs/EDITORIAL.md`. CC BY / BY-SA require attribution and change notes.
- Alt text describes what is visible; never name an animal or claim a history the source doesn't document, and don't place a photo where it implies it shows a specific animal from the text.
- Use `<Picture>` (explicit width/height, lazy by default) and pass `priority` only for the LCP image. The homepage uses the `horizon` photograph. OG cards: `node scripts/og.mjs`.
- No stock farmers, idyllic farming, aspirational animal products, placeholders or hotlinked images.

## Motion

One orchestrated moment (hero "dawn" on load); everything else answers an action (nav indicator, active chapter, progress, copy confirmation, disclosure chevron). Transform/opacity only, CSS first. Everything is disabled by `prefers-reduced-motion`; content must never depend on animation.

## Accessibility (target WCAG 2.2 AA)

Semantic landmarks, one h1, no skipped heading levels, skip link, 3px `:focus-visible` outline in `--focus`, ≥44px touch targets for controls, inputs ≥16px, `lang` on every page and language link. Scripted controls are rendered `hidden` and revealed by `src/enhance.ts`, so nothing appears broken without JavaScript. Don't claim formal compliance from automated results alone.

## Performance budget

Reading pages are prerendered and load only `src/main.tsx` + `src/enhance.ts` (test asserts < 12KB of script). Keep enhancements vanilla; don't hydrate React on reading pages. Hero must not be lazy; everything below the fold is. Lighthouse mobile target ≥ 95, CLS < 0.1.

## Browser testing workflow

```sh
npm run build && npm run preview -- --port 4173 &          # production output
node scripts/screenshots.mjs reports/redesign/screenshots/check --widths=390,1440   # add --full, --reduced, --routes=
node scripts/a11y-manual.mjs                               # keyboard order, target sizes, 200% text
npm run lint && npm run typecheck && npm test && npx playwright test   # axe runs in e2e/site.spec.ts
```

Look at the screenshots (mobile first) before calling visual work done; the script also reports overflow, broken images and console errors.

## Anti-patterns

Generic gradient heroes, identical card grids, pill badges, icon confetti, glassmorphism, purple/blue SaaS palettes, uppercase tracked eyebrows, single accented word in a headline, "→" appended to every link, numbered markers on non-sequences, testimonials or social proof, dashboard-like education pages, decorative or scroll-hijacking motion, and identical layouts across routes.
