export const languages = ['en', 'it', 'es'] as const
export type Language = typeof languages[number]
export const journeys = ['understand', 'act', 'defend', 'connect', 'tools'] as const
export type Journey = typeof journeys[number]
export type Localized<T = string> = readonly [T, T, T]
export const local = <T>(value: Localized<T>, language: Language) => value[languages.indexOf(language)]
