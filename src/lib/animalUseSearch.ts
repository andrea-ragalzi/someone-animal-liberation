import type { Language } from '../types'
import { normalizeSearch } from './core'

const synonyms = {
  en: [
    'horse horses mare mares stallion stallions equine equestrian',
    'cow cows cattle bovine beef veal calf calves',
    'chicken chickens hen hens poultry rooster roosters chick chicks',
    'pig pigs swine pork bacon hog hogs',
    'sheep lamb lambs ewe ewes mutton ovine',
    'rabbit rabbits bunny bunnies',
    'dog dogs puppy puppies canine',
    'monkey monkeys macaque macaques primate primates',
    'shrimp shrimps prawn prawns',
    'turtle turtles terrapin terrapins',
    'bee bees honeybee honeybees',
    'gelatin gelatine', 'greyhound greyhounds grayhound grayhounds',
    'bycatch by-catch', 'aquaculture pisciculture', 'zoo zoos zoological',
  ],
  it: [
    'cavallo cavalli cavalla cavalle equino equini equitazione equestri',
    'mucca mucche vacca vacche bovino bovini bovina vitello vitelli',
    'pollo polli gallina galline pollame gallo galli pulcino pulcini',
    'maiale maiali suino suini porco porci',
    'pecora pecore ovino ovini agnello agnelli',
    'coniglio conigli', 'cane cani cucciolo cuccioli',
    'scimmia scimmie macaco macachi primate primati',
    'gambero gamberi gamberetto gamberetti',
    'tartaruga tartarughe testuggine testuggini',
    'ape api', 'asino asini somaro somari',
    'pelle pelli cuoio', 'mangime mangimi',
    'acquacoltura itticoltura piscicoltura',
    'accidentale accidentali accessoria accessorie bycatch',
  ],
  es: [
    'caballo caballos yegua yeguas equino equinos hípica ecuestre ecuestres',
    'vaca vacas bovino bovinos ganado ternera terneras ternero terneros res',
    'pollo pollos gallina gallinas gallo gallos pollito pollitos',
    'cerdo cerdos porcino porcinos puerco puercos chancho chanchos',
    'oveja ovejas ovino ovinos cordero corderos',
    'conejo conejos', 'perro perros cachorro cachorros',
    'mono monos simio simios primate primates macaco macacos',
    'camarón camarones gamba gambas langostino langostinos',
    'tortuga tortugas', 'abeja abejas',
    'burro burros asno asnos', 'cuero cueros piel pieles',
    'pienso piensos forraje forrajes',
    'acuicultura piscicultura piscifactoría piscifactorías',
    'incidental incidentales accidental accidentales accesoria accesorias bycatch',
    'buho buhos lechuza lechuzas', 'gripe influenza',
  ],
} satisfies Record<Language, string[]>

const searchWords = (text: string) => normalizeSearch(text).match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []

export function catalogueMatcher(language: Language) {
  const terms = new Map(synonyms[language].flatMap(group => {
    const variants = searchWords(group)
    return variants.map(word => [word, variants] as const)
  }))
  return {
    words: searchWords,
    matches(words: string[], query: string[]) {
      return query.every(token => {
        const variants = terms.get(token)
        return variants ? variants.some(word => words.includes(word)) : words.some(word => word.startsWith(token))
      })
    },
  }
}
