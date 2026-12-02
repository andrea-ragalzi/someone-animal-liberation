import { describe, expect, it } from 'vitest'
import * as core from '../lib/core'

describe('local search', () => {
  it('folds accents and whitespace in queries', () => {
    expect(core.normalizeSearch('  Ética   ANIMAL ')).toBe('etica animal')
  })
})
