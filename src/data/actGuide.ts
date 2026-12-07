// Structure of the Act section: one registry shared by routing, navigation, search and tests.
// Editorial text lives in src/content/{en,it,es}/act/*.md; this file holds only structure and short labels.
import type { Localized } from '../types'

/** Knowledge-base categories, in the order they appear in the category grid. */
export const actCategories = ['food', 'nutrition', 'clothing', 'cosmetics', 'home', 'leisure', 'animals', 'medicine', 'pests', 'social'] as const
export type ActCategory = typeof actCategories[number]

/** Getting-started modules, in reading order. Each is a section of start.md and has its own page. */
export const actModules = ['first-shop', 'nutrition-essentials', 'labels', 'materials', 'products', 'beyond-shopping', 'non-vegan-world', 'keep-going'] as const
export type ActModule = typeof actModules[number]

/** Reference pages built from Markdown and structured data. */
export const actReferences = ['situations', 'ingredients', 'brands', 'certifications', 'glossary', 'questions'] as const
export type ActReference = typeof actReferences[number]

/** Markdown documents in src/content/{language}/act/. */
export const actDocuments = ['start', ...actCategories, ...actReferences] as const
export type ActDocument = typeof actDocuments[number]

export type ActPage = 'start' | ActCategory | ActReference

export const actRoutes = [
  'act/start',
  ...actModules.map(module => `act/start/${module}`),
  ...actCategories.map(category => `act/${category}`),
  ...actReferences.map(reference => `act/${reference}`),
]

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
export const actLabels: Record<ActPage, Localized> = {
  start: ['Getting started', 'Primi passi', 'Primeros pasos'],
  food: ['Food & cooking', 'Cibo e cucina', 'Comida y cocina'],
  nutrition: ['Nutrition', 'Nutrizione', 'Nutrición'],
  clothing: ['Clothing & footwear', 'Abbigliamento e scarpe', 'Ropa y calzado'],
  cosmetics: ['Cosmetics & personal care', 'Cosmetici e igiene personale', 'Cosmética e higiene'],
  home: ['Home & household', 'Casa e pulizie', 'Hogar y limpieza'],
  leisure: ['Leisure & travel', 'Tempo libero e viaggi', 'Ocio y viajes'],
  animals: ['Living with animals', 'Vivere con gli animali', 'Convivir con animales'],
  medicine: ['Health & medicine', 'Salute e farmaci', 'Salud y medicamentos'],
  pests: ['Insects & pest control', 'Insetti e infestazioni', 'Insectos y plagas'],
  social: ['Social life & traditions', 'Vita sociale e tradizioni', 'Vida social y tradiciones'],
  situations: ['Everyday situations', 'Situazioni quotidiane', 'Situaciones cotidianas'],
  ingredients: ['Ingredient checker', 'Controllo ingredienti', 'Comprobador de ingredientes'],
  brands: ['Brand directory', 'Elenco dei marchi', 'Directorio de marcas'],
  certifications: ['Certification guide', 'Guida alle certificazioni', 'Guía de certificaciones'],
  glossary: ['Glossary', 'Glossario', 'Glosario'],
  questions: ['Practical questions', 'Domande pratiche', 'Preguntas prácticas'],
}

/** Frequently needed destinations shown on the Act landing page, with a one-line description. */
export const actQuickLinks: { path: string; label: Localized; note: Localized }[] = [
  { path: 'act/ingredients', label: ['Ingredient checker', 'Controllo ingredienti', 'Comprobador de ingredientes'], note: ['E-numbers and names to look up', 'Additivi E e nomi da verificare', 'Aditivos E y nombres para consultar'] },
  { path: 'act/nutrition#vitamin-b12', label: ['Vitamin B12', 'Vitamina B12', 'Vitamina B12'], note: ['Set up a reliable source of B12', 'Organizza una fonte affidabile di B12', 'Asegura una fuente fiable de B12'] },
  { path: 'act/food#labels', label: ['Read a label', 'Leggere un’etichetta', 'Leer una etiqueta'], note: ['What to check in a few seconds', 'Che cosa controllare in pochi secondi', 'Qué comprobar en pocos segundos'] },
  { path: 'act/certifications', label: ['Certifications', 'Certificazioni', 'Certificaciones'], note: ['Vegan Trademark, V-Label, Leaping Bunny', 'Vegan Trademark, V-Label, Leaping Bunny', 'Vegan Trademark, V-Label, Leaping Bunny'] },
  { path: 'act/brands', label: ['Brand directory', 'Elenco dei marchi', 'Directorio de marcas'], note: ['Checked claims, with dates', 'Dichiarazioni verificate, con data', 'Declaraciones comprobadas, con fecha'] },
  { path: 'act/food#eating-out', label: ['Eating out', 'Mangiare fuori', 'Comer fuera'], note: ['Restaurants, travel and takeaways', 'Ristoranti, viaggi e asporto', 'Restaurantes, viajes y comida para llevar'] },
  { path: 'act/questions', label: ['Practical questions', 'Domande pratiche', 'Preguntas prácticas'], note: ['Short answers across every category', 'Risposte brevi per ogni categoria', 'Respuestas breves de todas las categorías'] },
  { path: 'act/glossary', label: ['Glossary', 'Glossario', 'Glosario'], note: ['Vegan, cruelty-free, plant-based…', 'Vegan, cruelty-free, vegetale…', 'Vegano, cruelty-free, vegetal…'] },
]

/**
 * Sections of the former single Act page, mapped to where that content now lives.
 * Links shared before the redesign (e.g. /en/act/#vitamin-b12) are forwarded by the landing page.
 */
export const actMoved: Record<string, string> = {
  'getting-started': 'act/start',
  'this-week': 'act/start',
  meals: 'act/food#meals',
  'meal-more': 'act/food#meal-more',
  recipes: 'act/food#recipes',
  alternatives: 'act/food#swaps',
  groceries: 'act/food#shopping',
  labels: 'act/food#labels',
  shopping: 'act/food#eating-out',
  constraints: 'act/nutrition#constraints',
  'beyond-the-kitchen': 'act#guide',
  'further-reading': 'act/start/keep-going',
  'vitamin-b12': 'act/nutrition#vitamin-b12',
  'nutrition-details': 'act/nutrition#nutrients',
}

/** Situation guides on the landing page, in display order (sections of situations.md). */
export const actSituations = ['grocery', 'restaurant', 'travel', 'shoes', 'cosmetics', 'housemates', 'celebration', 'budget', 'rescued-animal', 'animal-in-need', 'unsure'] as const
