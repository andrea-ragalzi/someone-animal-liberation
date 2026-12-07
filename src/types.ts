export const languages = ['en', 'it', 'es'] as const
export type Language = typeof languages[number]
export const journeys = ['understand', 'act', 'defend', 'connect', 'tools'] as const
export type Journey = typeof journeys[number]
export type Localized = readonly [string, string, string]
export const local = (value: Localized, language: Language) => value[languages.indexOf(language)]
