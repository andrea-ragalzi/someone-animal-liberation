import type { Localized } from '../types'

export const directoryFilters = {
  activity: {
    label: ['Activity', 'Attività', 'Actividad'],
    options: {
      outreach: ['Outreach and education', 'Sensibilizzazione e formazione', 'Divulgación y formación'],
      care: ['Sanctuary and rescue', 'Rifugi e salvataggio', 'Santuarios y rescate'],
      projects: ['Skills and projects', 'Competenze e progetti', 'Habilidades y proyectos'],
      campaigns: ['Campaigns', 'Campagne', 'Campañas'],
      finder: ['Directories and networks', 'Elenchi e reti', 'Buscadores y redes'],
    },
  },
  location: {
    label: ['Location', 'Luogo', 'Lugar'],
    options: {
      international: ['International listings', 'Elenchi internazionali', 'Listados internacionales'],
      italy: ['Italy', 'Italia', 'Italia'],
      spain: ['Spain', 'Spagna', 'España'],
      us: ['United States', 'Stati Uniti', 'Estados Unidos'],
    },
  },
  participation: {
    label: ['Participation', 'Partecipazione', 'Participación'],
    options: {
      'in-person': ['In person', 'In presenza', 'Presencial'],
      remote: ['Remote', 'A distanza', 'A distancia'],
      varies: ['Depends on the listing', 'Dipende dal progetto', 'Depende del proyecto'],
    },
  },
} as const satisfies Record<string, { label: Localized; options: Record<string, Localized> }>

type Filters = typeof directoryFilters
type Listing = { [K in keyof Filters]: readonly (keyof Filters[K]['options'])[] }

export const directoryListings: Readonly<Record<string, Listing>> = {
  'we-the-free': { activity: ['outreach'], location: ['international'], participation: ['in-person'] },
  'anonymous-for-the-voiceless': { activity: ['outreach'], location: ['international'], participation: ['in-person'] },
  'vegan-hacktivists': { activity: ['projects'], location: ['international'], participation: ['remote'] },
  'vegan-activism': { activity: ['finder'], location: ['international'], participation: ['varies'] },
  'animal-rights-advocates': { activity: ['outreach', 'campaigns'], location: ['international'], participation: ['remote'] },
  'farm-sanctuary': { activity: ['care', 'outreach'], location: ['us'], participation: ['in-person', 'remote'] },
  ippoasi: { activity: ['care'], location: ['italy'], participation: ['in-person'] },
  'rete-santuari': { activity: ['care', 'finder'], location: ['italy'], participation: ['varies'] },
  'santuario-gaia': { activity: ['care'], location: ['spain'], participation: ['in-person'] },
  microsanctuary: { activity: ['care', 'finder'], location: ['international'], participation: ['varies'] },
  'sanctuary-finder': { activity: ['care', 'finder'], location: ['international'], participation: ['varies'] },
  'frente-antiespecista': { activity: ['outreach', 'campaigns'], location: ['spain'], participation: ['in-person', 'remote'] },
  'igualdad-animal': { activity: ['campaigns'], location: ['spain'], participation: ['remote'] },
  'humane-league': { activity: ['campaigns'], location: ['us'], participation: ['in-person', 'remote'] },
}
