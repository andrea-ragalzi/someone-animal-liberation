export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ')
}

export function shareableFragment(hash: string) {
  return /^#[a-z][a-z0-9-]*$/.test(hash) ? hash : ''
}
