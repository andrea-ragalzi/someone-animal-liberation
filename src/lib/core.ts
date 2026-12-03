export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ')
}

/**
 * Picks the edition for a visitor who arrives at the bare root without choosing a language,
 * using the first supported language in the browser's preference list. Defaults to English.
 */
export function preferredLanguage(preferences: readonly string[] = []) {
  for (const preference of preferences) {
    const code = preference.toLowerCase().split('-')[0]
    if (code === 'en' || code === 'it' || code === 'es') return code
  }
  return 'en'
}

const locales = { en: 'en-GB', it: 'it-IT', es: 'es-ES' } as const

/** Formats an ISO date (YYYY-MM-DD) for display, independent of the reader's time zone. */
export function formatDate(language: keyof typeof locales, isoDate: string) {
  return new Intl.DateTimeFormat(locales[language], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${isoDate}T12:00:00Z`))
}

export function shareableFragment(hash: string) {
  return /^#[a-z][a-z0-9-]*$/.test(hash) ? hash : ''
}
