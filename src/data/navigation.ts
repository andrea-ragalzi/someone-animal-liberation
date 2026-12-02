import type { Language } from '../types'

export const photos = [
  { id: 'cow', author: 'Elias Tigiser', title: 'Close-up of a Cow Head', url: 'https://www.pexels.com/photo/close-up-of-a-cow-head-9920644/', alt: 'photoCow', width: 1600, height: 1066 },
  { id: 'pig', author: 'Matthias Zomer', title: 'Pink Pig', url: 'https://www.pexels.com/photo/pink-pig-66627/', alt: 'photoPig', width: 850, height: 478 },
  { id: 'hen', author: 'André Cogez', title: 'Portrait of a Chicken', url: 'https://www.pexels.com/photo/portrait-of-a-chicken-23640233/', alt: 'photoHen', width: 850, height: 1275 },
  { id: 'sheep', author: 'Ibrahim-Can DURAN', title: 'Close-up Portrait of a Sheep in a Pastoral Field', url: 'https://www.pexels.com/photo/close-up-portrait-of-a-sheep-in-a-pastoral-field-31675603/', alt: 'photoSheep', width: 850, height: 1275 },
] as const

export const routes = ['', 'understand', 'act', 'defend', 'faq', 'watch', 'resources', 'credits', 'search'] as const

export function href(language: Language, path = '') {
  const [route, fragment] = path.split('#')
  return asset(`${language}/${route ? `${route}/` : ''}${fragment ? `#${fragment}` : ''}`)
}

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
