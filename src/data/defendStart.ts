import type { Localized } from '../types'

/**
 * The links that open Defend. Every destination is an independent directory, map or network run by someone else:
 * Someone does not list individual groups, so nothing here promises coverage of a given country or city.
 */
export type FinderKind = 'network' | 'collective'

/** Short labels, shown only where the kind of organisation is not obvious from its name. */
export const finderKinds: Record<FinderKind, Localized> = {
  network: ['Animal protection and welfare network', 'Rete di protezione e benessere animale', 'Red de protección y bienestar animal'],
  collective: ['Vegan or abolitionist collective', 'Collettivo vegano o abolizionista', 'Colectivo vegano o abolicionista'],
}

export interface FinderLink {
  /** Stable key, also reported by the privacy-friendly click count. */
  id: string
  label: Localized
  url: string
  note?: Localized
  kind?: FinderKind
}

const same = (name: string): Localized => [name, name, name]

export const defendActions: readonly {
  id: string
  title: Localized
  intro?: Localized
  links: readonly FinderLink[]
  /** One sentence shown under the links. */
  after?: Localized
  /** The action the sentence leads on to, linked at its end (the title of that action is the link text). */
  afterTo?: string
}[] = [
  {
    id: 'find-local-group',
    title: ['Find a group near you', 'Trova un gruppo vicino a te', 'Encuentra un grupo cerca de ti'],
    links: [
      { id: 'animal-rights-map', label: same('Animal Rights Map'), url: 'https://animalrightsmap.org/',
        note: ['A map of animal rights groups around the world.', 'Una mappa di gruppi per i diritti animali in tutto il mondo.', 'Un mapa de grupos por los derechos animales de todo el mundo.'] },
      { id: 'we-the-free-map', label: ['We The Free: official map of teams', 'We The Free: mappa ufficiale dei gruppi', 'We The Free: mapa oficial de equipos'], url: 'https://activism.wtf/countries',
        note: ['For street outreach.', 'Per l’outreach di strada.', 'Para la divulgación en la calle.'], kind: 'collective' },
      { id: 'anonymous-for-the-voiceless-map', label: ['Anonymous for the Voiceless: official map of chapters', 'Anonymous for the Voiceless: mappa ufficiale dei gruppi', 'Anonymous for the Voiceless: mapa oficial de grupos'], url: 'https://cubeoftruth.com/en/chapters',
        note: ['For street outreach.', 'Per l’outreach di strada.', 'Para la divulgación en la calle.'], kind: 'collective' },
    ],
    after: ['No group near you? You can still take part from home:', 'Non c’è un gruppo vicino a te? Puoi comunque partecipare da casa:', '¿No hay ningún grupo cerca de ti? Aun así puedes participar desde casa:'],
    afterTo: 'volunteer-remotely',
  },
  {
    id: 'join-campaign',
    title: ['Join a campaign or train', 'Partecipa a una campagna o fai formazione', 'Participa en una campaña o fórmate'],
    links: [
      { id: 'vegan-activism', label: same('Vegan Activism'), url: 'https://veganactivism.org/',
        note: ['Activism opportunities from organisations around the world, reviewed by the site.', 'Opportunità di attivismo di organizzazioni di tutto il mondo, selezionate dal sito.', 'Oportunidades de activismo de organizaciones de todo el mundo, seleccionadas por el sitio.'] },
    ],
  },
  {
    id: 'volunteer-remotely',
    title: ['Volunteer remotely', 'Fai volontariato da remoto', 'Haz voluntariado a distancia'],
    links: [
      { id: 'flockwork', label: same('Flockwork'), url: 'https://flockwork.org/',
        note: ['Matches skilled volunteers with animal protection organisations for remote projects.', 'Mette in contatto volontari con competenze specifiche e organizzazioni per la protezione animale per progetti da remoto.', 'Conecta a personas voluntarias con habilidades específicas y organizaciones de protección animal para proyectos a distancia.'] },
    ],
  },
  {
    id: 'find-sanctuary',
    title: ['Find a sanctuary', 'Trova un santuario', 'Encuentra un santuario'],
    links: [
      { id: 'sanctuary-directory', label: ['International directory, by country', 'Directory internazionale per paese', 'Directorio internacional por país'], url: 'https://ourplanettheirstoo.org/sanctuaries/' },
      { id: 'gfas', label: ['Sanctuaries accredited or verified by GFAS', 'Strutture accreditate o verificate da GFAS', 'Santuarios acreditados o verificados por GFAS'], url: 'https://sanctuaryfederation.org/find-a-sanctuary/',
        note: ['Global Federation of Animal Sanctuaries.', 'Global Federation of Animal Sanctuaries.', 'Global Federation of Animal Sanctuaries.'] },
    ],
    after: ['To find out whether a sanctuary accepts volunteers, contact it directly.', 'Per sapere se un santuario accetta volontari bisogna contattare la struttura.', 'Para saber si un santuario acepta voluntariado, hay que contactar con el propio santuario.'],
  },
]

export const defendRegions: readonly {
  id: string
  name: Localized
  links: readonly FinderLink[]
}[] = [
  { id: 'africa', name: ['Africa', 'Africa', 'África'], links: [
    { id: 'africa-farmed-animals', label: same('Farmed Animal Advocacy Directory'), url: 'https://africafarmedanimals.info/' },
  ] },
  { id: 'latin-america', name: ['Latin America and the Caribbean', 'America Latina e Caraibi', 'América Latina y el Caribe'], links: [
    { id: 'latin-group-for-animals', label: ['Latin Group for Animals: members', 'Latin Group for Animals: membri', 'Latin Group for Animals: integrantes'], url: 'https://latingroupforanimals.org/integrantes/',
      note: ['The list is in Spanish.', 'L’elenco è in spagnolo.', 'El listado está en español.'] },
  ] },
  { id: 'north-america', name: ['North America', 'Nord America', 'Norteamérica'], links: [
    { id: 'we-the-free-countries', label: ['We The Free: teams by country', 'We The Free: gruppi per paese', 'We The Free: equipos por país'], url: 'https://activism.wtf/countries', kind: 'collective' },
  ] },
  { id: 'asia', name: ['Asia', 'Asia', 'Asia'], links: [
    { id: 'asia-for-animals', label: ['Asia for Animals: network directory', 'Asia for Animals: elenco della rete', 'Asia for Animals: directorio de la red'], url: 'https://www.asiaforanimals.com/network-directory', kind: 'network' },
  ] },
  { id: 'mena', name: ['Middle East and North Africa', 'Medio Oriente e Nord Africa', 'Oriente Medio y Norte de África'], links: [
    { id: 'arab-org', label: ['Arab.org: animal welfare directory', 'Arab.org: directory sul benessere animale', 'Arab.org: directorio de bienestar animal'], url: 'https://arab.org/directory/activity/animal-welfare/', kind: 'network' },
  ] },
  { id: 'europe', name: ['Europe', 'Europa', 'Europa'], links: [
    { id: 'eurogroup', label: ['Eurogroup for Animals: members', 'Eurogroup for Animals: organizzazioni socie', 'Eurogroup for Animals: organizaciones miembro'], url: 'https://www.eurogroupforanimals.org/who-we-are/our-members', kind: 'network' },
  ] },
  { id: 'oceania', name: ['Oceania and the Pacific', 'Oceania e Pacifico', 'Oceanía y el Pacífico'], links: [
    { id: 'alliance-for-animals', label: ['Alliance for Animals: networks', 'Alliance for Animals: reti', 'Alliance for Animals: redes'], url: 'https://www.allianceforanimals.org.au/networks', kind: 'network' },
    { id: 'tpiaaa', label: ['Pacific Island Animal Advocacy Alliance: members', 'Pacific Island Animal Advocacy Alliance: membri', 'Pacific Island Animal Advocacy Alliance: miembros'], url: 'https://www.tpiaaa.org/members', kind: 'network' },
  ] },
]

/** Anchors on the Defend page that the editorial text may link to. */
export const defendStartIds: readonly string[] = ['find-groups', 'find-by-region', ...defendActions.map(action => action.id)]
