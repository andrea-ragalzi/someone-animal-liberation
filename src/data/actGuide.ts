// Structure of the Act section: one registry shared by routing, navigation, search and tests.
// Editorial text lives in src/content/{en,it,es}/act/*.md; this file holds only structure and short labels.
import type { Localized } from '../types'

/** Practical categories, in the order they appear in the category grid. */
export const actCategories = ['food', 'nutrition', 'clothing', 'cosmetics', 'home', 'leisure', 'animals', 'medicine', 'pests', 'social'] as const
export type ActCategory = typeof actCategories[number]

export const actModules = ['what-changes', 'first-shop', 'nutrition-essentials', 'labels', 'beyond-shopping', 'non-vegan-world', 'support', 'keep-going'] as const
export type ActModule = typeof actModules[number]
export const actStepPath = (step: ActModule) => `act/start/${step}`

/** Specialist resources offered after a step's guidance. Readers see resources in their own language first. */
export const stepResources: Record<ActModule, readonly string[]> = {
  'what-changes': [],
  'first-shop': ['budget-recipes', 'veganuary-es', 'vegolosi', 'vegan-pratique', 'vegan-richa'],
  'nutrition-essentials': ['b12-guide', 'vegan-health', 'ssnv-b12', 'vegan-pratique-b12', 'ivu-nutrition', 'svb-health', 'nhs-vegan-diet', 'dge'],
  labels: ['double-check-vegan', 'vegan-trademark'],
  'beyond-shopping': ['vegan-fashion', 'beauty-without-bunnies', 'peta-household', 'faada'],
  // Scenarios and the support comparison carry their own resources.
  'non-vegan-world': [],
  support: [],
  'keep-going': [],
}
/** Where "more resources" leads from a step, as a directory category filter. */
export const stepCategory: Partial<Record<ActModule, string>> = { 'first-shop': 'food', 'nutrition-essentials': 'nutrition', labels: 'certifications' }

export const actDocuments = ['start', ...actCategories, 'certifications'] as const
export type ActDocument = typeof actDocuments[number]

export const actRoutes = ['act/resources', ...actDocuments.map(id => `act/${id}`), ...actModules.map(actStepPath)]

/** Short descriptions for the category grid: what a reader will find inside. */
export const categoryTopics: Record<ActCategory, Localized> = {
  food: ['Shopping, swaps, labels, eating out and quick meals', 'Spesa, alternative, etichette, mangiare fuori e pasti veloci', 'Compra, alternativas, etiquetas, comer fuera y comidas rápidas'],
  nutrition: ['Vitamin B12, protein, iron, calcium, iodine and life stages', 'Vitamina B12, proteine, ferro, calcio, iodio e fasi della vita', 'Vitamina B12, proteínas, hierro, calcio, yodo y etapas de la vida'],
  clothing: ['Leather, wool, silk, down, labels and second-hand', 'Pelle, lana, seta, piumino, etichette e usato', 'Cuero, lana, seda, plumón, etiquetas y segunda mano'],
  cosmetics: ['Ingredients, animal testing and what the logos mean', 'Ingredienti, test sugli animali e significato dei loghi', 'Ingredientes, pruebas en animales y qué significan los sellos'],
  home: ['Cleaning, bedding, candles, paints and furniture', 'Pulizia, biancheria, candele, vernici e mobili', 'Limpieza, ropa de cama, velas, pinturas y muebles'],
  leisure: ['Zoos, riding, racing, fishing, sanctuaries and holidays', 'Zoo, equitazione, corse, pesca, rifugi e vacanze', 'Zoos, equitación, carreras, pesca, santuarios y vacaciones'],
  animals: ['Adoption, rescued animals, care and animals in need', 'Adozione, animali salvati, cure e animali in difficoltà', 'Adopción, animales rescatados, cuidados y animales en apuros'],
  medicine: ['Medicines, capsules, vaccines and talking to clinicians', 'Farmaci, capsule, vaccini e dialogo con medici e farmacisti', 'Medicamentos, cápsulas, vacunas y cómo hablar con profesionales sanitarios'],
  pests: ['Prevention, mice, insects, gardens and traps', 'Prevenzione, topi, insetti, giardino e trappole', 'Prevención, ratones, insectos, jardín y trampas'],
  social: ['Family meals, dating, holidays, gifts and work', 'Pasti in famiglia, relazioni, feste, regali e lavoro', 'Comidas familiares, citas, fiestas, regalos y trabajo'],
}

/** Extra words readers use for a category, to help search find the right page. */
export const categoryKeywords: Record<ActCategory, Localized> = {
  food: ['groceries supermarket recipes meals cooking restaurant takeaway milk cheese eggs meat fish honey', 'supermercato ricette pasti cucinare ristorante asporto latte formaggio uova carne pesce miele', 'supermercado recetas comidas cocinar restaurante leche queso huevos carne pescado miel'],
  nutrition: ['diet health vitamins supplements protein iron calcium iodine omega pregnancy children', 'dieta salute vitamine integratori proteine ferro calcio iodio omega gravidanza bambini', 'dieta salud vitaminas suplementos proteínas hierro calcio yodo omega embarazo niños'],
  clothing: ['shoes footwear trainers sneakers boots jacket coat bag belt fashion leather wool silk fur down', 'scarpe calzature sneaker stivali giacca cappotto borsa cintura moda pelle lana seta pelliccia piumino', 'zapatos calzado zapatillas botas chaqueta abrigo bolso cinturón moda cuero lana seda piel plumón'],
  cosmetics: ['makeup toothpaste shampoo soap deodorant skincare cruelty-free tested beauty', 'trucco dentifricio shampoo sapone deodorante crema cruelty-free testati bellezza', 'maquillaje pasta dientes champú jabón desodorante crema cruelty-free testados belleza'],
  home: ['cleaning detergent laundry bedding duvet pillow candles paint glue furniture brushes', 'detersivo bucato piumone cuscino candele vernice colla mobili pennelli', 'detergente colada edredón almohada velas pintura pegamento muebles pinceles'],
  leisure: ['zoo aquarium circus bullfighting racing horse riding hunting fishing travel tourism holiday elephant dolphin', 'zoo acquario circo corrida corse equitazione caccia pesca viaggio turismo vacanza elefante delfino', 'zoo acuario circo toros carreras equitación caza pesca viaje turismo vacaciones elefante delfín'],
  animals: ['pets cat dog adopt adoption rescue sanctuary neuter spay vet pet food', 'gatto cane adottare adozione salvataggio rifugio sterilizzazione veterinario cibo', 'gato perro adoptar adopción rescate santuario esterilización veterinario comida'],
  medicine: ['medication medicines drugs pills capsules vaccine pharmacy doctor prescription', 'medicinali medicine pillole capsule vaccino farmacia medico ricetta', 'medicinas fármacos pastillas cápsulas vacuna farmacia médico receta'],
  pests: ['insects mice rats mosquitoes ants cockroaches wasps garden traps pesticides', 'insetti topi ratti zanzare formiche scarafaggi vespe giardino trappole pesticidi', 'insectos ratones ratas mosquitos hormigas cucarachas avispas jardín trampas pesticidas'],
  social: ['family friends partner dating christmas easter holidays wedding gifts work office party pressure', 'famiglia amici partner appuntamenti natale pasqua feste matrimonio regali lavoro ufficio pressione', 'familia amigos pareja citas navidad pascua fiestas boda regalos trabajo oficina presión'],
}

/** Short labels for breadcrumbs and pagers where the full title would be long. */
export const actLabels: Record<ActDocument, Localized> = {
  start: ['Getting started', 'Primi passi', 'Primeros pasos'],
  food: ['Food & grocery shopping', 'Cibo e spesa', 'Comida y compra'],
  nutrition: ['Nutrition', 'Nutrizione', 'Nutrición'],
  clothing: ['Clothing & footwear', 'Abbigliamento e scarpe', 'Ropa y calzado'],
  cosmetics: ['Cosmetics & personal care', 'Cosmetici e igiene personale', 'Cosmética e higiene'],
  home: ['Home & household', 'Casa e pulizie', 'Hogar y limpieza'],
  leisure: ['Leisure & travel', 'Tempo libero e viaggi', 'Ocio y viajes'],
  animals: ['Living with animals', 'Vivere con gli animali', 'Convivir con animales'],
  medicine: ['Health & medicine', 'Salute e farmaci', 'Salud y medicamentos'],
  pests: ['Insects & pest control', 'Insetti e infestazioni', 'Insectos y plagas'],
  social: ['Social life & traditions', 'Vita sociale e tradizioni', 'Vida social y tradiciones'],
  certifications: ['Certification guide', 'Guida alle certificazioni', 'Guía de certificaciones'],
}

/**
 * Sections of the former single Act page, mapped to where that content now lives.
 * Links shared before the redesign (e.g. /en/act/#vitamin-b12) are forwarded by the landing page.
 */
export const actMoved: Record<string, string> = {
  'getting-started': 'act/start',
  'this-week': 'act/start',
  meals: 'act/food#meals',
  'meal-more': 'act/food#meals',
  recipes: 'act/food#specialised',
  alternatives: 'act/food#meals',
  groceries: 'act/food#shopping',
  labels: 'act/food#labels',
  shopping: 'act/food#eating-out',
  constraints: 'act/nutrition#constraints',
  'beyond-the-kitchen': 'act#guide',
  'further-reading': actStepPath('keep-going'),
  'vitamin-b12': 'act/nutrition#vitamin-b12',
  'nutrition-details': 'act/nutrition#nutrients',
}

export const actDocumentFragments: Partial<Record<ActDocument, Record<string, string>>> = {
  food: { recipes: 'specialised', 'meal-more': 'meals', swaps: 'meals' },
  nutrition: { sources: 'specialised' },
  pests: { sources: 'specialised' },
}

export const formerStepPaths: Record<string, ActModule> = { materials: 'beyond-shopping', products: 'beyond-shopping' }
