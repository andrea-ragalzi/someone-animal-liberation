import { describe, expect, it } from 'vitest'
import * as core from '../lib/core'

describe('local search', () => {
  it('folds accents and whitespace in queries', () => {
    expect(core.normalizeSearch('  Ética   ANIMAL ')).toBe('etica animal')
  })
})

describe('root language negotiation', () => {
  it('uses the first supported browser language and defaults to English', () => {
    expect(core.preferredLanguage(['it-IT', 'en-GB'])).toBe('it')
    expect(core.preferredLanguage(['de-DE', 'es-419', 'en'])).toBe('es')
    expect(core.preferredLanguage(['fr-FR'])).toBe('en')
    expect(core.preferredLanguage([])).toBe('en')
  })

  it('formats the editorial date in each language without depending on the time zone', () => {
    expect(core.formatDate('en', '2026-12-03')).toBe('3 December 2026')
    expect(core.formatDate('it', '2026-12-03')).toBe('3 dicembre 2026')
    expect(core.formatDate('es', '2026-12-03')).toBe('3 de diciembre de 2026')
  })
})
