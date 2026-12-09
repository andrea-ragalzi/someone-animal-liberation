# External resources and the library

Vegan Hacktivists granted Someone permission to reuse resources from the [Vegan Cheat Sheet](https://vegancheatsheet.org/). The website synchronizes the [original Google workbook](https://docs.google.com/spreadsheets/d/19Cm5yHp16zSTSFrQ3B_3_vIK0b5QlJ8jpyPVrPrCKS0/edit) daily. Each library section and About credit the publisher and link to both originals. Expand Awareness, HappyCow and Meetup are independent direct links with original descriptions (`src/data/directResources.ts`). They are never synchronized or overwritten.

## Information architecture

Understand, Act, Defend and Community (`connect`) remain the main routes. Each route ends with a **Library** section with three levels.

1. **Guided path.** Three ordered steps for that route, prerendered and readable without JavaScript (`guidedPaths` in `src/data/libraryPicks.ts`).
2. **Recommended by topic.** A ruled list of the route’s topics, each with a scope sentence and up to four editorial picks. Picks that already appear in the guided path aren’t repeated. Picks are also prerendered.
3. **Full catalogue.** A closed disclosure that loads the catalogue only when opened. It provides multilingual search, eight entries per page and contextual filters. The *See all resources on this topic* button opens it filtered to that topic.

The site search (`/search/`) adds an **In the library** group from the first query, with contextual Section, Format and Language filters. It is loaded on demand, so the search page stays within the 12KB script budget.

### Taxonomy

Each resource is one record (`LibraryResource` in `src/data/library.ts`) with independent axes:

| Axis | Values | Shown as |
|---|---|---|
| Topic → path | 23 topics: 7 Understand, 6 Act, 6 Defend, 4 Community | Topic list, Topic filter |
| Subtopic | e.g. farming, fishing, entertainment, experiments, wildlife; rights, psychology, faith | Filter shown once a topic is chosen |
| Format | book, film, video, podcast, article, study, course, app, community, organisation, profile, shop, directory, opportunity | Metadata, filter |
| Language | BCP 47 language, `und` (not established), `mul`, `zxx` (no dialogue) | Metadata when known, filter |
| Region | `global`, ISO region, `ZZ` | Metadata when specific, filter |
| Audience | not vegan yet, new vegans, activists, children and families | Filter |
| Depth | introduction, going further, academic | Metadata, filter |
| Tags | feminism, racism, law, religion, technology, fitness… | Search keywords in all three languages |
| Notes | graphic footage, distressing scenes, health claims, welfare reform | Shown **before** the link |

A resource with several topics appears in each topic and route without being duplicated. Entries that the workbook lists more than once, such as a creator’s site and profiles, an app on two stores, or two editions of a book, are merged into one record with *Also on* links (`mergeDuplicates`).

### Two separate checks

- **Technical:** the daily job verifies that the link works and leads to the same resource (`checkedAt`, shown as *Link checked on …*). Independent services aren’t checked automatically, and their entries say so.
- **Editorial and scientific:** *Selected by Someone* (pick), *Described by Someone* (reviewed) or *Not yet reviewed individually* (classified by rules only). Studies also require an evidence assessment in `netlify/cheat-sheet/reviews.ts` and link to the primary source.

The *How resources are chosen and checked* disclosure explains this to readers.

## The editorial layer survives synchronization

The sync job stores the workbook as published. Someone’s classification is applied **when the catalogue is served** (`libraryResources` in `netlify/cheat-sheet/sync.ts`), so a refresh cannot overwrite it.

- `netlify/cheat-sheet/editorial.ts` holds category defaults, rules written against the real catalogue, title corrections, regional data for local communities and **holds**. Holds are unpublished entries with a reason: `off-topic`, `scope`, `homepage`, `unauthorized-copy`, `not-vegan`, `diet`.
- `src/data/libraryPicks.ts` holds picks and their translated descriptions. A pick overrides every imported field except the link check, matched by URL identity on the workbook or destination URL.
- New workbook entries are never lost. They receive their category’s defaults and appear as *Not yet reviewed individually*.

After a sync, run `npx tsx scripts/review-library.ts <snapshot.json>`. It reports counts by route and topic. It also lists picks missing from the catalogue (removed upstream, failing the link check or with a changed URL), holds, and entries that only received defaults. To review those entries, add a rule or pick and run `npm test`. `src/tests/library.test.ts` classifies the real December 2026 catalogue (`src/tests/fixtures/vegan-cheat-sheet-2026-12.json`). It fails if an entry is unclassified, if a pick no longer matches a real entry or if any route lacks its guided path.

At the first classification, the 750 verified entries became 680 resources. 44 entries were held and 26 duplicates merged. 122 resources belong to more than one topic.

## Daily synchronization

Netlify runs `cheat-sheet-sync` at **03:15 UTC** on the published deploy. Import is enabled by default after permission. To pause, set `VCS_REUSE_AUTHORIZED=false` for both Builds and Functions and redeploy. The prerendered guided paths and picks remain available.

The importer reads every tab, extracts hyperlinks and plain URLs, and classifies relevant material from the workbook’s categories. Unclassified entries and ambiguous, off-topic or unsafe sections are held for review. Studies and clinical nutrition references require editorial review of the primary source.

The job checks a rotating queue of up to 60 eligible destinations per day, starting with new or least recently checked entries. New links require a successful check. Same-publisher redirects are accepted if the resource has not collapsed to a home page. Other redirect destinations require review. URL normalization ignores common tracking parameters and trailing slash differences for duplicates. Verified links can survive transient errors for up to 30 days. An unsuccessful workbook download or parse preserves the previous snapshot. Netlify Blobs conditional writes prevent concurrent runs from overwriting one another.

The language of a page comes from the publisher’s metadata, an editorial pick or a regional rule. It is left unspecified (`und`) when a storefront or player’s interface language cannot establish the language of the work.

## Run or inspect

- `npm run build && npm run preview:library` serves the built site at http://127.0.0.1:4173 with the full catalogue. The script answers the catalogue API from the real workbook fixture, using the production editorial layer and no network checks. Plain `npm run preview` has no Netlify Functions, so it shows the catalogue as unavailable.

- `npx tsx scripts/review-cheat-sheet.ts` lists the current workbook candidates.
- `npx tsx scripts/bootstrap-cheat-sheet.ts /tmp/snapshot.json` verifies the live workbook and produces a first snapshot. An optional second path supplies a previous snapshot for an incremental refresh.
- `npx tsx scripts/review-library.ts /tmp/snapshot.json` reports what the editorial layer does to a snapshot.
- To seed an empty Netlify store, run `netlify blobs:set vegan-cheat-sheet snapshot-v1 --input /tmp/snapshot.json`. Subsequent daily refreshes update the store automatically. The Netlify Functions page also has a **Run now** control.
- The catalogue API is `/.netlify/functions/cheat-sheet`, optionally with `?section=understand|act|defend|connect`. It returns classified `LibraryResource` records. Any other section value returns 400.
- `npm test` exercises the importer, the taxonomy over the real catalogue, publication rules and the cached fallback. `npx playwright test e2e/cheat-sheet.spec.ts` covers the three levels without JavaScript, contextual filters, site search, axe on the open library and walk-throughs for the three audiences.
