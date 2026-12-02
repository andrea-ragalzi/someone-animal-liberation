import type { Language } from '../types'

const pexels = { license: 'Pexels License', licenseUrl: 'https://www.pexels.com/license/' } as const
const ccBy2 = { license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/' } as const

// Photographs shipped locally. `widths` lists responsive AVIF/WebP renditions built by scripts/images.sh.
// Only the documented place is named. No photo claims a name or history for the individual shown.
export const photos = [
  { id: 'horizon', author: 'Vistarphotos', title: 'And the cows came to graze', url: 'https://commons.wikimedia.org/wiki/File:PA230329_And_the_cows_came_to_graze_ps.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', alt: 'photoHorizon', width: 1600, height: 1200, widths: [960, 1600, 2400], modified: true },
  { id: 'cow', author: 'Elias Tigiser', title: 'Close-up of a Cow Head', url: 'https://www.pexels.com/photo/close-up-of-a-cow-head-9920644/', ...pexels, alt: 'photoCow', width: 1600, height: 1066, widths: [], modified: false },
  { id: 'sheep-pair', author: 'Y’amal', title: 'Animals at Wishing Well Sanctuary', url: 'https://commons.wikimedia.org/wiki/File:Animals_at_Wishing_Well_Sanctuary_(14025854344).jpg', ...ccBy2, alt: 'photoSheepPair', width: 800, height: 600, widths: [800, 1400], modified: true },
  { id: 'goats', author: 'The Case Farm', title: 'Buttercups Sanctuary for Goats', url: 'https://commons.wikimedia.org/wiki/File:Buttercups_Sanctuary_for_Goats_194_(33507368736).jpg', ...ccBy2, alt: 'photoGoats', width: 800, height: 630, widths: [800, 1400], modified: true },
  { id: 'herd', author: 'Jennifer Hultz', title: 'Valentino and Friends', url: 'https://commons.wikimedia.org/wiki/File:Valentino_and_Friends.jpg', ...ccBy2, alt: 'photoHerd', width: 800, height: 532, widths: [800, 1400], modified: true },
  { id: 'pig', author: 'Matthias Zomer', title: 'Pink Pig', url: 'https://www.pexels.com/photo/pink-pig-66627/', ...pexels, alt: 'photoPig', width: 850, height: 478, widths: [], modified: false },
  { id: 'hen', author: 'André Cogez', title: 'Portrait of a Chicken', url: 'https://www.pexels.com/photo/portrait-of-a-chicken-23640233/', ...pexels, alt: 'photoHen', width: 850, height: 1275, widths: [], modified: false },
  { id: 'sheep', author: 'Ibrahim-Can DURAN', title: 'Close-up Portrait of a Sheep in a Pastoral Field', url: 'https://www.pexels.com/photo/close-up-portrait-of-a-sheep-in-a-pastoral-field-31675603/', ...pexels, alt: 'photoSheep', width: 850, height: 1275, widths: [], modified: false },
] as const

export type PhotoId = typeof photos[number]['id']

export const routes = ['', 'understand', 'act', 'defend', 'faq', 'watch', 'resources', 'credits', 'search'] as const

export function href(language: Language, path = '') {
  const [route, fragment] = path.split('#')
  return asset(`${language}/${route ? `${route}/` : ''}${fragment ? `#${fragment}` : ''}`)
}

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
