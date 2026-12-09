# Editorial and asset provenance

The published guide lives in `src/content/{en,it,es}/`. The [contributor checklist](../content/editorial/content-review-checklist.md) and [claim notes](../content/editorial/claims-and-evidence.md) guide updates. The public bibliography is generated from the [source registry](../content/editorial/source-registry.json). Each locale uses the same keys, section IDs and destinations. The Valentino account is attributed to Farm Sanctuary and paired with a credited photograph from 2005. The sanctuary cared for more than one animal named Valentino. The guide uses the account of the steer who died in 2013. Hypothetical cases and written outreach examples are labelled in the text.

## Homepage introduction video

We The Free’s *3 Minute Movie* (3:42) is the homepage’s first, optional action. The hero offers “Watch the film · 3:42” with the graphic-content notice attached beneath it and “Explore the guide” as the alternative; the film section that follows asks “What really happens on animal farms?” and repeats the notice above the preview. The original pages are available in [English](https://3minutes.wtf/), [Italian](https://3minutes.wtf/it) and [Spanish](https://3minutes.wtf/es). We The Free publishes no licence for stills, so the cover uses the credited local photograph of two sheep at Wishing Well Sanctuary by Y’amal (CC BY 2.0). Nothing loads from Bunny Stream until the reader activates the preview or the hero button; either one loads the localized player with `autoplay=true` and `allow="autoplay"`, so playback starts at once where the browser allows it (otherwise the player shows its own play control). Nothing ever plays on page load. Without JavaScript the hero button leads to the film section and its external link. A link into Understand appears as the next step once the player opens. When analytics is enabled on the official site, Umami records the activation as `video-click` (with `source: hero` when it comes from the hero button), actual playback as `video-play` and the end of the film as `video-complete`. Those two come from the player’s own events over the player.js protocol, each counted once per page, with no third-party script added. The source link is recorded as `external-resource-click` and the next step as `pathway-selection` with `source: video`. Bunny documents `player.mediadelivery.net` as the current player host and says the legacy `iframe.mediadelivery.net` host (used by We The Free’s embeds and allowed in `netlify.toml`) is deprecated from 28 February 2027.

## Outreach reference

Two versions of the Anonymous for the Voiceless (AV) outreach method were used as complementary editorial references. Neither is reproduced, and none of their graphics are used. Someone is independent and not an AV publication.

- **The personal outreach study guide** (`AV_English_Outreach_Study_Guide.pdf` and its Spanish counterpart `AV_Guia_personal_outreach_ES.pdf`), a personal adaptation of the March 2026 English flowcharts and February 2026 masterclass. It supplied the principles of exploitation, respect and contradiction, the ethical definition, the victim’s perspective, the distinction between difficulty and justification, handling genuine obstacles, a clear decision and the call to activism.
- **The Italian ten-question flowchart for non-vegans** (short and extended versions). Its question order puts the victim’s perspective (6) before obstacles (7), as do the March 2026 English materials. The Spanish short flowchart supplied with the earlier material asks about obstacles first (6) and the victim’s perspective second (7).

**How they are used.** *Understand* turns the reasoning behind the questions into ten connected essay chapters, without quizzes, answers or decision trees. It follows the obstacles-first order, because a reader alone benefits from naming what stands in the way before the thought experiment, which then leads straight into the decision. *Tools* presents the annotated sequence, in the newer order, as an optional activist reference that explains the purpose of each question and notes the difference between versions. The Spanish edition quotes the wording of the Spanish AV flowchart; the Italian edition follows the Italian flowchart.

**Definitions of veganism.** The guide distinguishes the history recorded by The Vegan Society (Watson, 1944; Cross, 1949), the contemporary Vegan Society wording, and AV’s shorter activist adaptation, and says which is which.

The personal PDFs, flowchart images and recordings stay outside the repository and the published assets.

## Companion animal evidence

The companion animal chapter cites only studies and guidance verified against the publisher, PubMed/Europe PMC or the issuing body in December 2026: Dodd et al. 2021 (cat owner survey, Mitacs-funded), Dodd et al. 2021 (Canadian plant-based food analysis), Knight et al. 2022 (dog guardian survey), Knight, Bauer and Brown 2023 (cat guardian survey, ProVeg-funded), Domínguez-Oliva et al. 2023 (systematic review), Linde et al. 2024 (prospective dog study), Knight 2026 (digestibility review), Mace, Nicholles and Knight 2026 (nutritional adequacy review), Zafalon et al. 2020 (Brazilian food analysis), the BVA’s July 2024 policy position and FEDIAF’s vegetarian diets fact sheet. Funding, design and limitations are stated in the optional “How to read these studies” disclosure. The chapter needs review by a veterinary nutrition professional before it is treated as settled guidance.

## Benchmark

The review covered the twelve reference sites. These observations informed structure, scope and wayfinding. They convey no evidence of conversion or behavioural effectiveness.

| Reference | Observed pattern and application |
| --- | --- |
| [Vienna Animal Save](https://www.viennaanimalsave.org/home-eng) | Clear first-level entry points for the ethical case, practical change and getting active. Someone puts its audience routes in the homepage opening. |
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

## Collective action and participation

Defend opens with four actions (find a group near you, join a campaign or train, volunteer remotely, find a sanctuary) and a compact “Search your region” block. All of them link to independent directories, maps and networks, so Someone does not list individual groups and makes no promise of coverage in any country. Animal protection and welfare networks are labelled apart from vegan or abolitionist collectives where the difference matters, and the sanctuary action says that only the sanctuary can confirm whether it accepts volunteers. The data and its three-language text live in `src/data/defendStart.ts`. HTTP checks on 2026-12-09 reached every destination except two: `asiaforanimals.com` and `arab.org` answer automated requests with a bot challenge (403), and a reviewer confirmed by hand that their public pages open. The Latin America link is Latin Group for Animals’ members list (Spanish only), which replaced Red LAPA after `redlapa.org` stopped resolving in DNS. Volentia and VeganChatRoom were not added: their domains only serve parked-domain pages. The former `/directory/` addresses redirect to Defend (`#find-groups`); `public/_redirects` handles them on Netlify and `src/data/legacy.ts` generates static redirect pages elsewhere.

Research in Defend distinguishes qualitative reports about vegan identity, collective-action predictors and results from a structured volunteering trial with older adults. Tools distinguishes moral reasoning and testable practices from measured changes in intention or behaviour. See the [source registry](../content/editorial/source-registry.json) for study scope and limitations. The historical example draws on Library of Congress records and the National Archives’ documentation of anti-slavery petitions.

| Reference | Approach applied in Someone |
| --- | --- |
| [We The Free](https://activism.wtf/getinvolved) | Link to a local team or event and suggest an observation shift before a speaking role. |
| [Vegan Hacktivists](https://veganhacktivists.org/about) and [Flockwork](https://flockwork.org/) | Match skilled volunteers to concrete project needs, including work done remotely. |
| [Vegan Activism](https://veganactivism.org/) | Include several routes into advocacy and point volunteers to the group responsible for each listing. |

Additional practical reference reviews are recorded in [Act research notes](act-research.md).

## Photographs

All photographs are distributed locally. Each illustrates individual animals without claiming a name, history or specific conditions of care beyond what the source documents. Paired photographs show different individuals and settings, apart from the captioned Valentino portrait, which the photographer identifies.

### Wikimedia Commons (Creative Commons)

`scripts/images.sh` builds the AVIF and WebP renditions from the originals. **Changes:** cropped, resized and colour graded towards the site palette. The goat photograph is cropped to remove a garden chair. The original horizon composition is also available as a portrait crop.

| Files | Author | Licence | Source |
| --- | --- | --- | --- |
| `horizon-*`, `horizon-portrait-*` | Vistarphotos | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [And the cows came to graze](https://commons.wikimedia.org/wiki/File:PA230329_And_the_cows_came_to_graze_ps.jpg). Cattle at sunrise, Mandalpatti, Kodagu, India. Used in the homepage opening and social preview |
| `sheep-pair-*` | Y’amal | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Animals at Wishing Well Sanctuary](https://commons.wikimedia.org/wiki/File:Animals_at_Wishing_Well_Sanctuary_(14025854344).jpg). Ontario, Canada |
| `goats-*` | The Case Farm | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Buttercups Sanctuary for Goats](https://commons.wikimedia.org/wiki/File:Buttercups_Sanctuary_for_Goats_194_(33507368736).jpg). Kent, UK |
| `herd-*` | Jennifer Hultz | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Valentino and Friends](https://commons.wikimedia.org/wiki/File:Valentino_and_Friends.jpg). Farm Sanctuary, USA |
| `octopus-*` | Diego Delso | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Pulpo común (Octopus vulgaris), Parque natural de la Arrábida](https://commons.wikimedia.org/wiki/File:Pulpo_com%C3%BAn_(Octopus_vulgaris),_Parque_natural_de_la_Arr%C3%A1bida,_Portugal,_2020-07-21,_DD_33.jpg). Wild octopus, Arrábida, Portugal, 2020. Resized and colour graded; shared under the same licence |

The derived horizon image is shared under the same CC BY-SA 4.0 licence. The Open Graph cards (`public/og-{en,it,es}.jpg`, built by `scripts/og.mjs`) are adaptations of the horizon photograph under CC BY-SA 4.0.

### Documentary additions

The following sources and licences are also indexed in the public Credits page. Use the filename prefix for the original JPEG when running `scripts/images.sh <originals> --documentary-only`. The shipped renditions are resized and re-encoded without applying the brand colour grade. Layout crops may apply to the non-graphic images on the article page. Share-alike renditions retain their listed licences.

| Files | Author | Licence | Source and context |
| --- | --- | --- | --- |
| `cube-outreach-*` | Maggie Jones | [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/) | [Cube of Truth, Leicester Square](https://commons.wikimedia.org/wiki/File:Cube_of_Truth,_Leicester_Square_(45702084151).jpg), London, 3 November 2018. Cropped to focus on masked participants, resized and re-encoded. |
| `hen-cage-*` | Maqi | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Battery-farm.jpg](https://commons.wikimedia.org/wiki/File:Battery-farm.jpg), hens in a battery cage |
| `hen-dust-*` | Dave Crosby | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | [Hen dustbathing.jpg](https://commons.wikimedia.org/wiki/File:Hen_dustbathing.jpg), Hillside Animal Sanctuary |
| `dairy-barn-*` | Mikinisk | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Holstein Friesian cows queuing for milking](https://commons.wikimedia.org/wiki/File:Holstein_Friesian_cows_queuing_for_milking_in_an_automatic_milking_system_in_Bron%C3%B3w.jpg), Bronów, Poland |
| `calf-contact-*` | Farm Transparency Project | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Cropped file](https://commons.wikimedia.org/wiki/File:Calf_separation_trailer_2_(cropped).jpg) from the [investigation](https://www.farmtransparency.org/photos/l9yyacb8mteztd30c2ch), Tasmania, 2023 |
| `calf-bond-*` | Flominator | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | [Calf 5074.JPG](https://commons.wikimedia.org/wiki/File:Calf_5074.JPG), a cow licking her calf after birth |
| `tiger-cage-*` | Vickiii1405 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Tiger in a cage in Trivandrum Zoo](https://commons.wikimedia.org/wiki/File:Tiger_in_a_cage_in_Trivandrum_Zoo,_Kerala.jpg), Kerala, 2014 |
| `tiger-wild-*` | Rana.choudhuri | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [A tiger at Ranthambore National Park](https://commons.wikimedia.org/wiki/File:A_tiger_at_Ranthambore_National_Park.jpg), 2020 |
| `bull-ring-*` | Manuel Durán Blázquez | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Alegrar el toro](https://commons.wikimedia.org/wiki/File:Alegrar_el_toro,_Subalterno,_Gij%C3%B3n,_12-8-2017.jpg), Gijón, Spain, 2017 |
| `elephant-ride-*` | PA | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Elephant riding, Ayutthaya](https://commons.wikimedia.org/wiki/File:Elephant_riding,_Ayutthaya.jpg), Ayutthaya, Thailand, 2 November 2017 |
| `elephant-herd-*` | Pailoolom | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Asian elephant herd in Khao Yai National Park](https://commons.wikimedia.org/wiki/File:Asian_elephant_herd_in_Khao_Yai_National_Park.jpg), Thailand, 7 October 2025 |
| `turtle-net-*` | Doug Helton / NOAA | [Public domain (U.S. NOAA)](https://commons.wikimedia.org/wiki/Template:PD-USGov-NOAA) | [Sea turtle entangled in a ghost net](https://commons.wikimedia.org/wiki/File:Sea_turtle_entangled_in_a_ghost_net.jpg). The source provides neither a location nor a capture date |
| `turtle-swim-*` | Profmauri, colour adjustment by Togabi | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Green turtle swimming](https://commons.wikimedia.org/wiki/File:Green_turtle_swimming.JPG), Pom Pom Island, Sabah, Malaysia, 1 July 2010 |
| `hen-injury-*` | Farm Transparency Project | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Hen with eye infection](https://www.farmtransparency.org/photos/imi59dfxjsx7hmhlr799), June 2025, Teesdale, Victoria. Graphic photograph behind a disclosure on Understand. |

### Pexels

Distributed as WebP files under the [Pexels License](https://www.pexels.com/license/). They have been resized or recompressed, and the layout crops them as needed.

| File | Photographer | Original |
| --- | --- | --- |
| `pig.webp` | Matthias Zomer | [Pink Pig](https://www.pexels.com/photo/pink-pig-66627/) |
| `hen.webp` | André Cogez | [Portrait of a Chicken](https://www.pexels.com/photo/portrait-of-a-chicken-23640233/) |
| `sheep.webp` | Ibrahim-Can DURAN | [Close-up Portrait of a Sheep in a Pastoral Field](https://www.pexels.com/photo/close-up-portrait-of-a-sheep-in-a-pastoral-field-31675603/) |

Fraunces and Manrope are licensed under the SIL Open Font License 1.1. The source distributions and their license texts are included in the pinned Fontsource packages and copies are shipped with the static assets.
