# Victim-centred editorial experience and Socratic narrative redesign — implementation report

Date: 3 December 2026. Scope: content, structure and supporting code in all three languages. Nothing has been committed, pushed or deployed.

## What changed

### Understand: the flowchart as guided reading

Understand is now ten connected chapters. Each one establishes what the next needs. There are no quizzes, required answers, decision trees, scores or completion screens. Rhetorical questions appear at turning points only, and no premise is assumed before the reader has been given reasons to accept it.

| Chapter (stable ID) | Outreach source | What the reader should be able to say afterwards |
| --- | --- | --- |
| 1 `their-lives` Their lives belong to them (`sentience`, `freedom`) | Q1 groundwork | Animals are individuals whose experiences matter to them (Valentino’s documented story; sentience; what freedom means for a hen, a cow, a tiger) |
| 2 `perspective` When someone becomes something (`exploitation`) | Q1 “qualify and explain” | Products are bodies; what exploitation is, and what it is not; how commercial language hides individuals (Hilda) |
| 3 `respect` Can you respect someone while exploiting them? (`normalisation`, `speciesism`) | Q2–Q3 | Respect ≠ affection or better conditions; the contradiction; meat paradox, selective empathy, speciesism |
| 4 `welfare` Better treatment is not necessarily freedom (`happy-hen`, `sanctuary`) | Study-guide objections | Welfare vs liberation; the happy hen, separating demonstrable harm, economic participation and the abolitionist objection; **“Her existence does not create an entitlement to what her body produces.”** |
| 5 `systems` What happens when their bodies belong to someone else? (`meat`, `dairy`, `eggs`, `fishing`, `aquatic-scale`, `clothing`, `breeding`, `beyond-food`, `research`, `ownership`, `consent-language`) | — | Ordinary, legal practice; what happens when usefulness declines; slavery and feminist parallels with their limits; advocacy vs legal and clinical language (history and terminology in disclosures) |
| 6 `veganism` What is veganism? (`definition-history`) | Q4 | Ethical rejection of exploitation; Vegan Society wording vs Cross’s 1949 principle vs AV’s activist adaptation |
| 7 `beneficiaries` Who benefits from your decision? | Q5 | **“Veganism is not primarily about what you gain. It is about whose exploitation you stop supporting.”** No invented per-person figures |
| 8 `questions` What is stopping you? | Q6/Q7, study-guide objection method | Barrier vs difficulty vs preference vs tradition vs justification |
| 9 `necessity` If you were the victim | Q6/Q7, Q8 | The clearly labelled thought experiment; “your victims”; urgency of the decision vs time for genuine barriers |
| 10 `decision` Vegan from now on? | Q8–Q9 | The question asked plainly, with no pledge, account or stored answer; one transition: **Act — Live vegan** |

Legacy anchors (`perspective`, `sentience`, `freedom`, `speciesism`, `welfare`, `happy-hen`, `systems`, `dairy`, `eggs`, `meat`, `fishing`, `beyond-food`, `veganism`, `questions`, `necessity`, `sanctuary`) all still exist, so old links and the 91 redirects still resolve.

**Question order.** The two supplied flowcharts differ. The Italian flowchart and the March 2026 English material ask the victim question (6) before obstacles (7). The Spanish short flowchart, and the list in the brief, put obstacles first. Understand follows the brief (obstacles, then the victim, then the decision). Defend presents the newer order and explains the difference.

### Homepage

The hero now opens with a concrete situation: the dog or cat the reader knows, the products they no longer connect to individuals, and *They are someone too*. The ethical definition follows under “Someone, not something.” The primary CTA is **Understand their lives / Scopri chi sono / Descubre quiénes son**. Two direct routes sit beneath it: **Act — Live vegan** and **Defend — Already vegan**.

### Act

- Opens with **Start with your next meal**.
- The commitment section separates the decision (today) from skills (over time). It adds an if–then planning tip, cited.
- New section: **When health, money or access limit your choices** (medical conditions, eating disorders, budget, kitchens, institutional food).
- New section: curated reliable resources for each language: NHS, BDA, Vegan Society / SSNV, SSNV supplements summary / Comunidad de Madrid, Unión Vegetariana Española, plus HappyCow. Each link was checked live.
- No newsletter, community features, challenges or tracking.

### New page: Your cat is someone, and so are the others (`/companions/`)

The chapter covers:

- The selective-empathy narrative, and who is in the bowl.
- A special duty towards one animal, as distinct from an entitlement to harm others.
- Dogs vs cats, and what being an obligate carnivore does and does not imply.
- Favourable, contradictory and uncertain evidence side by side, with an optional study-by-study disclosure listing design, funding and limitations.
- Six steps for investigating an alternative with a veterinary professional (never a homemade diet).
- An honest section on when no safe alternative exists.
- Care without ownership: breeding, adoption, dependency, and restrictions justified by safety.

### Defend

- **Veganism is not the finish line.** Personal veganism vs liberation. It names passive veganism and separates taking part in exploitation from failing to intervene, without calling silence irrelevant or equating inactive vegans with exploiters. It acknowledges real constraints and shows the many forms activism can take.
- **Whose comfort are you protecting?** Vegan people-pleasing and conformity, citing research on moral-rebel rejection, do-gooder derogation, bias against vegans, impression management, anticipated stigma, conformity, and the conditions under which moral choices inspire rather than irritate. It distinguishes strategic communication from approval-seeking and does not present aggression as more effective.
- **Practical outreach.** A ten-step conversation method (begin → explain → shared principle → contradiction → difficulty vs justification → victim → remaining obstacles → decision → respectful exit → new vegans as advocates). The nine existing dialogues remain, plus a new vegan-to-vegan dialogue.
- **The flowchart, question by question.** An optional activist reference that gives the purpose of each question. It is clearly labelled as not an official AV publication.
- Campaign links updated: the AV Cube of Truth chapter pages in all three languages, We The Free, Vegan Hacktivists, Vegan Activism, Microsanctuary Resource Center, and one sanctuary per language (Farm Sanctuary, Vitadacani, Fundación El Hogar).
- A burnout section was added.

### FAQ

32 objections, up from 24. New: human superiority, personal choice, humane slaughter, backyard eggs, medical conditions, passive veganism, social pressure, and the responsibility to defend. Every answer now starts with the direct ethical response, then the factual context and a link to practical help. The acknowledge → examine → victim → alternative → decision pattern is used where it fits, not everywhere.

### About page and transparency

`/about/` covers:

- The project is independent: no funding, ads, donations or tracking, and not an AV publication.
- Its abolitionist position.
- The source policy.
- How to contribute through the existing public GitHub repository. No contact details were invented.

A meaningful **last updated** date (`editorialUpdated` in `src/data/site.ts`) appears in every footer and under the About title. It is localised and independent of time zone.

### Language detection

- **Netlify.** `public/_redirects` sends the bare root to `/it/` or `/es/` based on `Accept-Language`.
- **Other hosts.** `src/main.tsx` applies the same rule in the browser.
- **Explicit choices.** Only the bare root is negotiated. Every language link points to an explicit path, so a chosen language is never overridden, and nothing is stored.
- **SEO.** An `hreflang="x-default"` alternate was added.

## Sources verified for this work

These sources were added to `content/editorial/source-registry.json`. Each was checked against the publisher, Europe PMC/PubMed, Crossref or the issuing body:

- The Vegan Society history page.
- Caviola et al. 2019.
- Minson & Monin 2012.
- Monin et al. 2008.
- MacInnis & Hodson 2017.
- Markowski & Roxburgh 2019.
- Greenebaum 2012.
- Asch 1956.
- Bolderdijk et al. 2017.
- The BVA 2024 policy position (PDF text read).
- FEDIAF’s vegetarian diets fact sheet.
- The six companion-animal publications named in the brief.
- Contradictory evidence: Dodd et al. 2021 (Canadian food analysis) and Zafalon et al. 2020.

Notes from verification:

- The brief’s PubMed 33509191 is Dodd et al., *BMC Veterinary Research* 2021 (cat owner survey, funded by Mitacs).
- Knight 2026 (digestibility) is a narrative review, not a systematic one.
- Mace, Nicholles & Knight 2026 found deficiencies and excesses across *all* pet food types; only 10 of 54 studies found no problems.
- Knight et al. 2023 was funded by ProVeg International.
- Linde et al. 2024 had 15 dogs, no control group and an unblinded examining veterinarian.

Claims I could not source were removed or softened. One example is the claim that carers feed eggs back to hens. One duplicate, uncited source (FAOSTAT 2019) was removed. Five previously uncited sources are now used where they add value.

## Verification performed

All results are local, against a fresh `npm run build`:

- `npm run validate`, `npm run lint`, `npm run typecheck` and `npm test` pass. That is 10 unit and content tests, including new tests for the ten-chapter structure, a citation check covering every registry entry, root language negotiation and date formatting.
- `npx playwright test`: 66 passed, 3 skipped (the existing device-specific skips), across desktop, tablet and mobile Chromium.
- axe (WCAG 2.0/2.1/2.2 A/AA tags) passes on all 11 routes in all three languages, including the new `companions` and `about` routes.
- New end-to-end tests cover:
  - Root language negotiation for it-IT, es-ES and de-DE.
  - The homepage routes.
  - Understand having exactly ten chapters, no form controls, and the decision leading to Act.
  - Footer links to the companion chapter and About, with the date.
  - Defend’s ten-step flowchart and the people-pleasing chapter.
- Reading pages still load only the small script (the main bundle is 6.3 KB, under the 12 KB budget).
- `scripts/a11y-manual.mjs`:
  - Keyboard focus order is correct, with a visible 3px outline.
  - No touch targets are under 44px on the tested routes.
  - At 200% text there is no horizontal overflow.
- Screenshots were captured mobile first at 390px, then at 1440px, and inspected (`reports/socratic-redesign/screenshots/`). They report no overflow, broken images or console errors. Two visual issues were found and fixed: the decision CTA styling had pointed at the old chapter, and the desktop CTA wrapping was awkward.

## Production status (checked read-only, not changed)

The live site at `someone-animal-liberation.netlify.app` still serves the previous release:

- `/en/companions/` and `/en/about/` return 404.
- `/` with `Accept-Language: it` returns the English page with status 200.
- The existing routes, legacy redirects, sitemap and robots.txt respond normally.

**None of the new behaviour has been verified in production.** It will deploy automatically when these changes reach `main`.

## Remaining limitations

1. **Netlify language redirect.** The `Language=` syntax follows Netlify’s documentation. The documentation does not cover forcing (`302!`) over an existing root `index.html`, so this is an inference. Test it after deployment with `curl -H "Accept-Language: it" -I https://someone-animal-liberation.netlify.app/`. The browser fallback works whatever the result.
2. **Translations.** I wrote the Italian and Spanish editions independently, not word for word. Native readers should still review them aloud. The Spanish follows Spain usage; the AV flowchart’s Latin-American phrasing (“qué tan rápido”) was adapted.
3. **Companion animal chapter.** This needs review by a veterinary nutrition professional before it is treated as settled. The cat evidence is limited, and the BVA and some researchers disagree.
4. **Photography.** No new photographs were sourced. The companion and About pages are type-only, and there is no cat photograph. Any new image needs a verified licence, credit and alt text in all three languages.
5. **Usability testing.** Not performed. The five-minute protocol for 3–5 non-vegan participants, plus a vegan round, is in `docs/USABILITY-TEST.md`. No results are claimed.
6. **Lighthouse.** Not re-run for this change. Earlier scores are in `reports/redesign/`. Assistive-technology testing with real screen readers was not done, and automated checks do not establish WCAG conformance.
7. **Unsourced general statements.** A few broad statements remain without a dedicated citation because they describe general practice. Examples: most wool and down animals end at a slaughterhouse; commercial breeding sometimes harms health. These should get sources or be softened at the next editorial review.
8. **Last-updated date.** `editorialUpdated` is maintained by hand.
