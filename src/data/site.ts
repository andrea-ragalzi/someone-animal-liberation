import type { Localized } from '../types'

// Set these only to contact details Andrea has designated for publication.
export const contact: { email?: string; instagram?: string; repository: string } = {
  email: 'contact.someoneal@gmail.com',
  instagram: 'https://www.instagram.com/andreaseperso/',
  repository: 'https://github.com/andrea-ragalzi/someone-animal-liberation',
}

// Date of the last change to reader-facing content, computed from git at build time (see vite.config.ts).
declare const __CONTENT_UPDATED__: string
export const editorialUpdated = __CONTENT_UPDATED__

const player = 'https://iframe.mediadelivery.net/embed/245757/'
export const introVideo: Localized<{ embed: string; page: string; duration: string }> = [
  { embed: player + 'a3428333-9a5e-4105-a2e0-1e8c176fb938', page: 'https://3minutes.wtf/', duration: 'PT3M42S' },
  { embed: player + 'd96075d9-1180-4224-a1b6-d1f3db37f42b', page: 'https://3minutes.wtf/it', duration: 'PT3M42S' },
  { embed: player + '76cd1e65-8959-4351-b5a5-9b63e9d6f855', page: 'https://3minutes.wtf/es', duration: 'PT3M42S' },
]
