# Creative direction — The Path to Freedom

## Audit summary (baseline, before)

Screenshots: `screenshots/before/`.

- **Home, mobile.** The first viewport is all text. The only animal is a cropped strip far below the fold. The three paths are squeezed into a two-column table next to 12px copy.
- **Home, desktop.** The cow portrait is a side panel and the headline does not interact with it. It reads as a competent blog cover.
- **Understand, Act, Defend, FAQ.** All four share one template: a grey intro band, a text column and the index. Nothing tells a reader whether they are in a reflective essay, a practical checklist or a conversation toolkit.
- **Navigation, mobile.** Two header rows: four links and three language codes take about 200px before any content.
- **Reading.** Citation markers break lines, the mobile index sits after the full intro, there is no orientation while reading, and dialogue turns look like ordinary paragraphs.
- **Visual language.** Ivory, charcoal and terracotta with Playfair. It is tidy but generic, and close to the warm-cream-serif-plus-clay look that many generated sites share.
- **Technical strengths to keep.** Prerendered static HTML per locale, under 12KB of JS on reading pages, Markdown content with stable IDs, legacy redirects, axe tests and no third parties.

## Three directions considered

| | A. The Open Gate (photographic, dark→light) | B. Horizon Line (illustrated SVG) | C. Portrait Gallery (intimate close-ups) |
|---|---|---|---|
| Idea | Real sanctuary and open-land photography graded silver-green. Pages move from dark, confined tones into open ivory "daylight" where reading happens. | A hand-drawn SVG landscape with animal silhouettes walking along one continuous horizon across the site. | Each section is led by a large frontal portrait. Eye contact carries perspective-taking. |
| Ethical clarity | High. Real individuals, and the dark→light movement mirrors confinement→freedom without staging a rescue. | Medium. Silhouettes risk becoming mascots or decoration. | High for individuality, weak on *freedom* because close-ups show no space. |
| Originality | High once the horizon motif is carried into the UI as the progress line and dividers. | High, but hard to execute without looking like clip-art. | Medium. A common editorial pattern. |
| Mobile usability | Good. Art-directed portrait crops, compact hero. | Good, and SVG is light. | Weaker. Big portraits push content down. |
| Emotional impact | Strong (dawn light, open sky). | Moderate. | Strong but static. |
| Readability | Long-form reading moves to an ivory surface, so contrast is easiest there. | Neutral. | Neutral. |
| Cost / performance | Medium cost. Hero AVIF 4–12KB thanks to the low-detail sky. | High craft cost. | Low cost, heavier images. |

**Selected: A, with C's portraits used sparingly inside chapters.** B's idea survives as an interface motif: a single luminous *horizon line* that marks the hero's ridge, the reading progress and the transitions between sections.

## Decisions

- **Signature element:** *the horizon.* The hero is a real dawn photograph of cattle on an open ridge (Mandalpatti, Karnataka). The headline sits in the open sky above the animals. The same line of light reappears as the reading-progress bar ("moving toward the horizon") and as the dividers. All other decoration is cut.
- **Dark → open.** Dark surfaces (#101713) hold the arrival moments: hero, page openings, Defend. Long-form reading and practical lookup happen on ivory (#F4F3ED), the "open air". The palette transition carries the concept rather than ornament.
- **Type:** Fraunces, light weights at display sizes, for its soft organic contrast. It replaces Playfair, which reads as luxury fashion. Manrope is kept for reading and controls. Two families only.
- **Purpose-specific pages:**
  - *Understand* is an essay. Wide opening, statements set as display type, sticky contents with active chapter, horizon progress line, pathways styled as next steps.
  - *Act* is a reference card. Sticky jump bar with short labels, numbered steps (a real sequence), nutrient lookup rows, ivory throughout.
  - *Defend* is a field kit. Dark opening, 10-step conversation path, dialogues set as transcripts with speaker roles, filter, copy and share on each exchange.
  - *FAQ* is a lookup. Filter, question index, copy/share per answer.
- **Navigation:** a compact header, plus a four-item bottom bar on phones (Understand, Act, Defend, FAQ) inside thumb reach and safe-area aware.
- **Motion:** one orchestrated moment. The hero light rises (image brightens, headline settles) on load. Everything else is feedback: progress, active chapter, press states, copy confirmation. All of it is disabled under `prefers-reduced-motion`.

## Revisions after reviewing the plan against generic defaults

- *First instinct:* a centred hero headline with a gradient scrim and two pill buttons. **Changed:** the headline is left-aligned and anchored to the photo's horizon, the scrim follows the sky's own falloff, and there is one solid primary CTA plus a text link.
- *First instinct:* three equal cards for Understand / Act / Defend. **Changed:** one continuous vertical path with three distinct stops (dark essay excerpt, ivory practical list, open-sky photograph), numbered because it is a real sequence.
- *First instinct:* tracked uppercase eyebrows over each heading (as in the old subtitle). **Removed everywhere.**
- *First instinct:* icons beside every nav item. **Removed.** Text labels plus a current-page line.
