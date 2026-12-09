// Independent services linked directly, with original descriptions. They are not part of the synced workbook,
// so the daily import never changes them, and they are not checked automatically (HappyCow refuses automated checks).
import type { Localized } from '../types'
import { resourceIdentity } from '../lib/urls'
import { expandAwarenessSite } from './cheatSheet'
import type { LibraryResource } from './library'
import { findPick } from './libraryPicks'

export type DirectResource = LibraryResource & { title: Localized; source: 'happycow' | 'meetup' | 'expand-awareness' }

/** Places a direct resource right after an existing pick. */
const after = (url: string) => findPick(url)!.rank + .5

type Fields = Omit<DirectResource, 'id' | 'source' | 'url' | 'title' | 'description' | 'language' | 'area' | 'editorial'> & { editorial?: DirectResource['editorial'] }

function happyCow(path: string, fields: Fields, title: Localized, description: Localized): DirectResource {
  const url = 'https://www.happycow.net/' + path
  return { id: resourceIdentity(url)!, url, title, description, language: 'en', area: 'global', source: 'happycow', editorial: 'reviewed', ...fields }
}

export const directResources: readonly DirectResource[] = [
  {
    id: resourceIdentity(expandAwarenessSite)!, url: expandAwarenessSite, source: 'expand-awareness',
    topics: ['outreach'], format: 'directory', audience: ['activist', 'new'], depth: 'intro', editorial: 'pick', rank: after('https://5minutes5vegans.org/en'),
    title: ['Expand Awareness', 'Expand Awareness', 'Expand Awareness'],
    description: ['Explore this independent collection when looking for material to share in conversations about animal liberation.',
      'Esplora questa raccolta indipendente per trovare materiali da condividere nelle conversazioni sulla liberazione animale.',
      'Explora esta recopilación independiente para encontrar materiales que compartir en conversaciones sobre liberación animal.'],
    language: 'und', area: 'global',
  },
  {
    id: resourceIdentity('https://www.meetup.com/topics/vegan/')!, url: 'https://www.meetup.com/topics/vegan/', source: 'meetup',
    topics: ['local'], format: 'directory', audience: ['curious', 'new', 'activist'], depth: 'intro', editorial: 'pick', rank: 0,
    title: ['Vegan groups on Meetup', 'Gruppi vegan su Meetup', 'Grupos veganos en Meetup'],
    description: ['Find local or online vegan groups. Check each group for event language, cost and accessibility.',
      'Trova gruppi vegan locali o online. Verifica con ciascun gruppo lingua, costi e accessibilità degli incontri.',
      'Encuentra grupos veganos locales o en línea. Consulta con cada grupo el idioma, el coste y la accesibilidad de sus encuentros.'],
    language: 'en', area: 'global',
  },
  happyCow('events', { topics: ['local'], format: 'directory', audience: ['new', 'activist'], depth: 'intro', editorial: 'pick', rank: .5 },
    ['Vegan events on HappyCow', 'Eventi su HappyCow', 'Eventos en HappyCow'],
    ['Find festivals and events. Check the programme and language with the organisers.', 'Trova festival ed eventi. Verifica programma e lingua con chi organizza.', 'Encuentra festivales y eventos. Confirma el programa y el idioma con la organización.']),
  happyCow('vegtopics/travel', { topics: ['eating-out'], format: 'article', audience: ['new'], depth: 'intro', editorial: 'pick', rank: after('https://veganuary.com/vegan-eating-out-tips/') - 1 },
    ['Vegan travel on HappyCow', 'Viaggiare vegan con HappyCow', 'Viajes veganos en HappyCow'],
    ['Find travel tips, places to eat and places to stay in different countries.', 'Trova consigli di viaggio, posti dove mangiare e alloggi in diversi paesi.', 'Encuentra consejos de viaje, lugares para comer y alojamientos en distintos países.']),
  happyCow('vegtopics/health/animal-ingredients', { topics: ['products', 'starting'], format: 'article', audience: ['new'], depth: 'intro', editorial: 'pick', rank: after('https://play.google.com/store/apps/details?id=com.beagle.crueltycutter') },
    ['Animal-derived ingredients', 'Ingredienti di origine animale', 'Ingredientes de origen animal'],
    ['Look up ingredient names and ask the manufacturer about ambiguous ingredients.', 'Consulta i nomi degli ingredienti e verifica con chi produce quelli di origine incerta.', 'Consulta los nombres de los ingredientes y pregunta al fabricante por los de origen dudoso.']),
  happyCow('vegtopics/fashion', { topics: ['products'], subtopics: ['clothing'], format: 'article', audience: ['new'], depth: 'intro' },
    ['Vegan clothing and accessories', 'Abbigliamento e accessori vegan', 'Ropa y accesorios veganos'],
    ['Explore ways to dress without using materials derived from animals.', 'Esplora come vestirti senza usare materiali di origine animale.', 'Explora cómo vestir sin usar materiales de origen animal.']),
  happyCow('recipes', { topics: ['cooking'], format: 'directory', audience: ['new'], depth: 'intro' },
    ['Vegan recipes on HappyCow', 'Ricette vegan su HappyCow', 'Recetas veganas en HappyCow'],
    ['Browse ideas for vegan cooking and check the ingredients in each recipe.', 'Trova idee per cucinare vegan e controlla gli ingredienti di ogni ricetta.', 'Encuentra ideas para cocinar vegano y revisa los ingredientes de cada receta.']),
  happyCow('vegtopics/health', { topics: ['nutrition'], format: 'article', audience: ['new'], depth: 'intro' },
    ['Nutrition articles on HappyCow', 'Articoli di nutrizione su HappyCow', 'Artículos de nutrición en HappyCow'],
    ['Browse introductory reading and check nutrition claims against the cited sources.', 'Consulta le letture introduttive e verifica le indicazioni nutrizionali nelle fonti citate.', 'Consulta las lecturas introductorias y contrasta las afirmaciones sobre nutrición con las fuentes citadas.']),
  happyCow('forum', { topics: ['online'], format: 'community', audience: ['curious', 'new'], depth: 'intro', editorial: 'pick', rank: after('https://veganism.social/about') },
    ['HappyCow forum', 'Forum di HappyCow', 'Foro de HappyCow'],
    ['Read community discussions and share your experience.', 'Leggi le discussioni della comunità e condividi la tua esperienza.', 'Lee las conversaciones de la comunidad y comparte tu experiencia.']),
  happyCow('blog/', { topics: ['news'], format: 'article', audience: ['new'], depth: 'intro' },
    ['HappyCow blog', 'Blog di HappyCow', 'Blog de HappyCow'],
    ['Read articles and accounts of vegan life and communities around the world.', 'Leggi articoli e testimonianze sulla vita vegan e sulle comunità nel mondo.', 'Lee artículos y testimonios sobre la vida vegana y sus comunidades en el mundo.']),
  happyCow('ambassadors', { topics: ['local'], format: 'opportunity', audience: ['activist'], depth: 'intro', editorial: 'pick', rank: .75 },
    ['HappyCow ambassadors', 'Ambassador HappyCow', 'Embajadores de HappyCow'],
    ['Learn how to help people find vegan food in your area.', 'Scopri come aiutare altre persone a trovare cibo vegan nella tua zona.', 'Descubre cómo ayudar a otras personas a encontrar comida vegana en tu zona.']),
  happyCow('sitemap', { topics: ['online'], format: 'directory', audience: ['new'], depth: 'intro' },
    ['HappyCow site map', 'Mappa del sito HappyCow', 'Mapa del sitio de HappyCow'],
    ['Browse HappyCow’s guides, tools and community pages.', 'Esplora guide, strumenti e pagine della comunità HappyCow.', 'Explora las guías, herramientas y páginas de la comunidad HappyCow.']),
]
