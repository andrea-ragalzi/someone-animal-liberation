# Editorial and asset provenance

The published guide lives in `src/content/{en,it,es}/`. The [contributor checklist](../content/editorial/content-review-checklist.md) and [claim notes](../content/editorial/claims-and-evidence.md) guide updates. The public bibliography is generated from the [source registry](../content/editorial/source-registry.json). Each locale uses the same keys, section IDs and destinations. The Hilda account is attributed to the organisation that rescued her. Hypothetical cases and written outreach examples are labelled in the text.

## Benchmark

The review covered the twelve reference sites. These observations informed structure, scope and wayfinding. They convey no evidence of conversion or behavioural effectiveness.

| Reference | Observed pattern and application |
| --- | --- |
| [Vienna Animal Save](https://www.viennaanimalsave.org/home-eng) | Clear first-level entry points for the ethical case, practical change and getting active. Someone puts all three routes in the homepage opening. |
| [Bite Size Vegan](https://bitesizevegan.org/topics/) | Parallel paths by reader need and by subject. Someone pairs continuous reading with chapter links, search and an objection library. |
| [Animal Ethics](https://www.animal-ethics.org/) | A taxonomy spanning sentience, ethical theories, interests and exploitation. Someone uses those distinctions to move from the individual to the system. |
| [Cube of Truth](https://cubeoftruth.com/en) | Direct emphasis on justice, human supremacy and personal responsibility. Someone makes the diagnosis of exploitation explicit and pairs it with an immediate action. |
| [How Do I Go Vegan](https://www.howdoigovegan.com/going-vegan-is-easy/) | A practical starting point tied to abolitionist reasoning, with nutrition, recipes and products nearby. Someone puts a grocery plan next to meals and nutrition. |
| [Acti-Veg](https://www.acti-veg.com/) | Topic-led education followed by practical guidance for food, clothing and cosmetics. Someone includes cross-links into choices beyond food. |
| [Challenge 22](https://challenge22.com/plant-based-weekly-meal-plan/) | Concrete meals and recipe categories. Someone provides three meals from a short list of ordinary ingredients. |
| [The Vegan Society](https://www.vegansociety.com/go-vegan/definition-veganism) | The possible-and-practicable scope and practical treatment of non-food choices and medicines. Someone uses that scope when discussing necessity. |
| [Activism 101](https://cubeoftruth.com/en/activism101) | Street outreach training and protocols collected in one place. Someone offers a reusable conversation framework and links to training. |
| [We The Free](https://activism.wtf/ibc) | Outreach moves from asking and listening towards a feasible next step. Someone models this in written practice examples and includes debriefing and sustainability. |
| [Vegan Activism](https://veganactivism.org/) | Opportunities vary by activity, location and commitment. Someone offers first steps for in-person, remote and skills-based work. |
| [vBriefings](https://vbriefings.org/topic/objections/) | Objections organised for lookup alongside supporting references. Someone keeps substantial answers directly addressable and searchable. |

## Photographs

All photographs are distributed locally. Each illustrates individual animals without claiming a name, history or specific conditions of care beyond what the source documents. The site places them beside text without implying that the animal shown is the one discussed.

### Wikimedia Commons (Creative Commons)

`scripts/images.sh` builds the AVIF and WebP renditions from the originals. **Changes:** cropped, resized and colour graded towards the site palette. The goat photograph is cropped to remove a garden chair. The phone hero is a portrait crop of the same image.

| Files | Author | Licence | Source |
| --- | --- | --- | --- |
| `horizon-*`, `horizon-portrait-*` | Vistarphotos | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [And the cows came to graze](https://commons.wikimedia.org/wiki/File:PA230329_And_the_cows_came_to_graze_ps.jpg). Cattle at sunrise, Mandalpatti, Kodagu, India |
| `sheep-pair-*` | Y’amal | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Animals at Wishing Well Sanctuary](https://commons.wikimedia.org/wiki/File:Animals_at_Wishing_Well_Sanctuary_(14025854344).jpg). Ontario, Canada |
| `goats-*` | The Case Farm | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Buttercups Sanctuary for Goats](https://commons.wikimedia.org/wiki/File:Buttercups_Sanctuary_for_Goats_194_(33507368736).jpg). Kent, UK |
| `herd-*` | Jennifer Hultz | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Valentino and Friends](https://commons.wikimedia.org/wiki/File:Valentino_and_Friends.jpg). Farm Sanctuary, USA |

The derived horizon image is shared under the same CC BY-SA 4.0 licence. The Open Graph cards (`public/og-{en,it,es}.jpg`, built by `scripts/og.mjs`) are adaptations of the horizon photograph under CC BY-SA 4.0.

### Pexels

Distributed as WebP files under the [Pexels License](https://www.pexels.com/license/). They have been resized or recompressed, and the layout crops them as needed.

| File | Photographer | Original |
| --- | --- | --- |
| `cow.webp`, `cow-medium.webp`, `cow-small.webp` | Elias Tigiser | [Close-up of a Cow Head](https://www.pexels.com/photo/close-up-of-a-cow-head-9920644/) |
| `pig.webp` | Matthias Zomer | [Pink Pig](https://www.pexels.com/photo/pink-pig-66627/) |
| `hen.webp` | André Cogez | [Portrait of a Chicken](https://www.pexels.com/photo/portrait-of-a-chicken-23640233/) |
| `sheep.webp` | Ibrahim-Can DURAN | [Close-up Portrait of a Sheep in a Pastoral Field](https://www.pexels.com/photo/close-up-portrait-of-a-sheep-in-a-pastoral-field-31675603/) |

Fraunces and Manrope are licensed under the SIL Open Font License 1.1. The source distributions and their license texts are included in the pinned Fontsource packages and copies are shipped with the static assets.
