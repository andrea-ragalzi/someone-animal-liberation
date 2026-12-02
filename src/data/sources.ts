import registry from '../../content/editorial/source-registry.json'

export const sources = registry.sources

export const sourcesByKey = new Map<string, { id: string; number: number }>(sources.map((source, index) => [
  source.key, { id: source.id, number: index + 1 },
]))

export const sourcesById = new Map<string, typeof sources[number]>(sources.map(source => [source.id, source]))
