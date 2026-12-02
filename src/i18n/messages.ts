import { local, type Language, type Localized } from '../types'

const messages = {
  tagline: ['Their lives are not ours to use.', 'La loro vita non è nostra da usare.', 'Sus vidas no son nuestras para usarlas.'],
  subtitle: ['Ethical Veganism & Animal Liberation', 'Veganismo etico e liberazione animale', 'Veganismo ético y liberación animal'],
  summary: [
    'Someone is a guide to ethical veganism and animal liberation. Understand exploitation, go vegan and defend other animals.',
    'Someone è una guida al veganismo etico e alla liberazione animale. Capisci lo sfruttamento, diventa vegan e difendi gli altri animali.',
    'Someone es una guía de veganismo ético y liberación animal. Comprende la explotación, hazte vegano y defiende a los demás animales.',
  ],
  repository: ['Source code', 'Codice sorgente', 'Código fuente'],
  language: ['Language', 'Lingua', 'Idioma'],
  menu: ['Main navigation', 'Navigazione principale', 'Navegación principal'],
  skip: ['Skip to content', 'Vai al contenuto', 'Saltar al contenido'],
  contents: ['On this page', 'In questa pagina', 'En esta página'],
  resources: ['Sources', 'Fonti', 'Fuentes'],
  reference: ['Source', 'Fonte', 'Fuente'],
  credits: ['Photo credits', 'Crediti fotografici', 'Créditos fotográficos'],
  portraits: ['Animal portraits', 'Ritratti di animali', 'Retratos de animales'],
  photoCow: ['Highland cow in a misty field', 'Mucca Highland in un campo avvolto dalla nebbia', 'Vaca Highland en un campo entre la niebla'],
  photoPig: ['A pink pig', 'Un maiale rosa', 'Un cerdo rosado'],
  photoHen: ['Close-up of a hen', 'Primo piano di una gallina', 'Primer plano de una gallina'],
  photoSheep: ['Close-up of a sheep in a field', 'Primo piano di una pecora in un campo', 'Primer plano de una oveja en el campo'],
  search: ['Search', 'Cerca', 'Buscar'],
  searchLabel: ['Search the guide', 'Cerca nella guida', 'Buscar en la guía'],
  empty: ['No results', 'Nessun risultato', 'Sin resultados'],
  notFound: ['We couldn’t find this page.', 'Questa pagina non è stata trovata.', 'No se ha encontrado esta página.'],
  home: ['Back to home', 'Torna alla homepage', 'Volver al inicio'],
  redirect: ['Open the guide', 'Apri la guida', 'Abre la guía'],
} satisfies Record<string, Localized>

export type Message = keyof typeof messages
export const t = (language: Language, key: Message) => local(messages[key], language)
