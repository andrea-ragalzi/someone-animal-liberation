import type { Language } from '../types'

const pexels = { license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/' } as const
const ccBy2 = { license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/' } as const

// Photographs shipped locally. `widths` lists responsive AVIF/WebP renditions built by scripts/images.sh.
// Only the documented place is named. No photo claims a name or history for the individual shown.
export const photos = [
  { id: 'horizon', author: 'Vistarphotos', title: 'And the cows came to graze', url: 'https://commons.wikimedia.org/wiki/File:PA230329_And_the_cows_came_to_graze_ps.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', alt: 'photoHorizon', width: 1600, height: 1200, widths: [960, 1600, 2400], modified: true },
  { id: 'octopus', author: 'Diego Delso', title: 'Pulpo común (Octopus vulgaris), Parque natural de la Arrábida, Portugal', url: 'https://commons.wikimedia.org/wiki/File:Pulpo_com%C3%BAn_(Octopus_vulgaris),_Parque_natural_de_la_Arr%C3%A1bida,_Portugal,_2020-07-21,_DD_33.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', alt: 'photoOctopus', width: 800, height: 800, widths: [800, 1400], modified: true },
  { id: 'sheep-pair', author: 'Y’amal', title: 'Animals at Wishing Well Sanctuary', url: 'https://commons.wikimedia.org/wiki/File:Animals_at_Wishing_Well_Sanctuary_(14025854344).jpg', ...ccBy2, alt: 'photoSheepPair', width: 800, height: 600, widths: [800, 1400], modified: true },
  { id: 'goats', author: 'The Case Farm', title: 'Buttercups Sanctuary for Goats', url: 'https://commons.wikimedia.org/wiki/File:Buttercups_Sanctuary_for_Goats_194_(33507368736).jpg', ...ccBy2, alt: 'photoGoats', width: 800, height: 630, widths: [800, 1400], modified: true },
  { id: 'herd', author: 'Jennifer Hultz', title: 'Valentino and Friends', url: 'https://commons.wikimedia.org/wiki/File:Valentino_and_Friends.jpg', ...ccBy2, alt: 'photoHerd', width: 800, height: 532, widths: [800, 1400], modified: true },
  { id: 'pig', author: 'Matthias Zomer', title: 'Pink Pig', url: 'https://www.pexels.com/photo/pink-pig-66627/', ...pexels, alt: 'photoPig', width: 850, height: 478, widths: [], modified: false },
  { id: 'hen', author: 'André Cogez', title: 'Portrait of a Chicken', url: 'https://www.pexels.com/photo/portrait-of-a-chicken-23640233/', ...pexels, alt: 'photoHen', width: 850, height: 1275, widths: [], modified: false },
  { id: 'sheep', author: 'Ibrahim-Can DURAN', title: 'Close-up Portrait of a Sheep in a Pastoral Field', url: 'https://www.pexels.com/photo/close-up-portrait-of-a-sheep-in-a-pastoral-field-31675603/', ...pexels, alt: 'photoSheep', width: 850, height: 1275, widths: [], modified: false },
  { id: 'hen-cage', author: 'Maqi', title: 'Battery-farm.jpg', url: 'https://commons.wikimedia.org/wiki/File:Battery-farm.jpg', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', alt: 'photoHenCage', width: 900, height: 600, widths: [480, 900], modified: true, resizedOnly: true },
  { id: 'hen-dust', author: 'Dave Crosby', title: 'Hen dustbathing.jpg', url: 'https://commons.wikimedia.org/wiki/File:Hen_dustbathing.jpg', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/', alt: 'photoHenDust', width: 2685, height: 2304, widths: [480, 960], modified: true, resizedOnly: true },
  { id: 'dairy-barn', author: 'Mikinisk', title: 'Holstein Friesian cows queuing for milking in an automatic milking system in Bronów.jpg', url: 'https://commons.wikimedia.org/wiki/File:Holstein_Friesian_cows_queuing_for_milking_in_an_automatic_milking_system_in_Bron%C3%B3w.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', alt: 'photoDairyBarn', width: 3648, height: 2736, widths: [480, 960], modified: true, resizedOnly: true },
  { id: 'calf-contact', author: 'Farm Transparency Project', title: 'Calf separation trailer 2 (cropped).jpg', url: 'https://commons.wikimedia.org/wiki/File:Calf_separation_trailer_2_(cropped).jpg', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', alt: 'photoCalfContact', width: 1222, height: 819, widths: [480, 960], modified: true, resizedOnly: true },
  { id: 'calf-bond', author: 'Flominator', title: 'Calf 5074.JPG', url: 'https://commons.wikimedia.org/wiki/File:Calf_5074.JPG', license: 'CC BY-SA 2.5', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5/', alt: 'photoCalfBond', width: 2048, height: 1536, widths: [480, 960], modified: true, resizedOnly: true },
  { id: 'tiger-cage', author: 'Vickiii1405', title: 'Tiger in a cage in Trivandrum Zoo, Kerala.jpg', url: 'https://commons.wikimedia.org/wiki/File:Tiger_in_a_cage_in_Trivandrum_Zoo,_Kerala.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', alt: 'photoTigerCage', width: 540, height: 960, widths: [480], modified: true, resizedOnly: true },
  { id: 'tiger-wild', author: 'Rana.choudhuri', title: 'A tiger at Ranthambore National Park.jpg', url: 'https://commons.wikimedia.org/wiki/File:A_tiger_at_Ranthambore_National_Park.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', alt: 'photoTigerWild', width: 1080, height: 720, widths: [480, 960], modified: true, resizedOnly: true },
  { id: 'bull-ring', author: 'Manuel Durán Blázquez', title: 'Alegrar el toro, Subalterno, Gijón, 12-8-2017.jpg', url: 'https://commons.wikimedia.org/wiki/File:Alegrar_el_toro,_Subalterno,_Gij%C3%B3n,_12-8-2017.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', alt: 'photoBullRing', width: 1772, height: 1243, widths: [480, 960], modified: true, resizedOnly: true },
  { id: 'hen-injury', author: 'Farm Transparency Project', title: 'Hen with eye infection', url: 'https://www.farmtransparency.org/photos/imi59dfxjsx7hmhlr799', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', alt: 'photoHenInjury', width: 1800, height: 1200, widths: [480, 960], modified: true, resizedOnly: true, graphic: true },
] as const

export type PhotoId = typeof photos[number]['id']

export const routes = ['', 'understand', 'act', 'defend', 'faq', 'watch', 'companions', 'about', 'resources', 'credits', 'search'] as const

export function href(language: Language, path = '') {
  const [route, fragment] = path.split('#')
  return asset(`${language}/${route ? `${route}/` : ''}${fragment ? `#${fragment}` : ''}`)
}

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
