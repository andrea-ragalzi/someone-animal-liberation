// Structured content for the purpose-built visuals in the Act onboarding steps.
// Each visual explains something faster than prose: what a first basket holds, how a label reads,
// what to look for beyond food. Short localized text lives here, like certifications.ts;
// longer guidance stays in src/content/{en,it,es}/act/start.md. External links reference resource IDs only.
import type { Localized } from '../../types'

export const basket: { id: 'legumes' | 'grains' | 'vegetables' | 'fruit' | 'nuts' | 'soya'; name: Localized; examples: Localized }[] = [
  { id: 'legumes', name: ['Beans and lentils', 'Legumi', 'Legumbres'],
    examples: ['Canned chickpeas, red lentils, black beans', 'Ceci in scatola, lenticchie rosse, fagioli neri', 'Garbanzos cocidos, lentejas rojas, frijoles o alubias'] },
  { id: 'grains', name: ['Grains and potatoes', 'Cereali e patate', 'Cereales y papas'],
    examples: ['Oats, rice, pasta, bread, potatoes', 'Avena, riso, pasta, pane, patate', 'Avena, arroz, pasta, pan, papas o patatas'] },
  { id: 'vegetables', name: ['Vegetables', 'Verdure', 'Verduras'],
    examples: ['Onions, carrots, canned tomatoes, frozen mixed vegetables', 'Cipolle, carote, pelati, verdure surgelate', 'Cebolla, zanahoria, tomate en conserva, verduras congeladas'] },
  { id: 'fruit', name: ['Fruit', 'Frutta', 'Fruta'],
    examples: ['Bananas, apples, whatever is in season', 'Banane, mele, frutta di stagione', 'Bananas, manzanas, fruta de temporada'] },
  { id: 'nuts', name: ['Nuts and seeds', 'Frutta secca e semi', 'Frutos secos y semillas'],
    examples: ['Peanut butter, sunflower seeds, walnuts', 'Burro di arachidi, semi di girasole, noci', 'Crema de cacahuate o maní, semillas de girasol, nueces'] },
  { id: 'soya', name: ['Tofu and soya', 'Tofu e soia', 'Tofu y soja'],
    examples: ['Tofu, dried soya mince, a fortified soya drink', 'Tofu, granulare di soia, bevanda di soia fortificata', 'Tofu, soja texturizada, bebida de soja enriquecida'] },
]

export const meals: { id: 'breakfast' | 'lunch' | 'dinner'; name: Localized; parts: Localized[] }[] = [
  { id: 'breakfast', name: ['Breakfast', 'Colazione', 'Desayuno'],
    parts: [['Oats', 'Avena', 'Avena'], ['banana', 'banana', 'banana'], ['peanut butter', 'burro di arachidi', 'crema de cacahuate']] },
  { id: 'lunch', name: ['Lunch', 'Pranzo', 'Almuerzo'],
    parts: [['Rice', 'Riso', 'Arroz'], ['black beans', 'fagioli neri', 'frijoles negros'], ['vegetables', 'verdure', 'verduras']] },
  { id: 'dinner', name: ['Dinner', 'Cena', 'Cena'],
    parts: [['Pasta', 'Pasta', 'Pasta'], ['lentils', 'lenticchie', 'lentejas'], ['tomato sauce', 'sugo di pomodoro', 'salsa de tomate']] },
]

export const nutritionNow: { id: string; title: Localized; text: Localized; key?: true }[] = [
  { id: 'b12', key: true, title: ['A reliable source of vitamin B12', 'Una fonte affidabile di vitamina B12', 'Una fuente fiable de vitamina B12'],
    text: ['Take a B12 supplement or eat adequately fortified foods regularly. This is the one you can’t skip.', 'Assumi con regolarità un integratore di B12 o alimenti adeguatamente fortificati. È quella a cui non puoi rinunciare.', 'Toma con regularidad un suplemento de B12 o alimentos adecuadamente enriquecidos. Es la que no puedes saltarte.'] },
  { id: 'local', title: ['Iodine and vitamin D', 'Iodio e vitamina D', 'Yodo y vitamina D'],
    text: ['Check the advice where you live. Many people need a source of iodine, such as iodised salt or a supplement, and vitamin D in darker months.', 'Verifica le indicazioni del tuo paese. Molte persone hanno bisogno di una fonte di iodio, come il sale iodato o un integratore, e di vitamina D nei mesi più bui.', 'Consulta las recomendaciones de tu país. Muchas personas necesitan una fuente de yodo, como la sal yodada o un suplemento, y vitamina D en los meses con menos luz.'] },
  { id: 'enough', title: ['Enough food, with variety', 'Mangiare a sufficienza, variando', 'Comer lo suficiente, con variedad'],
    text: ['Eat until you are satisfied. Combine beans or tofu, grains, vegetables, fruit, nuts and seeds across the day.', 'Mangia fino a sazietà. Durante la giornata combina legumi o tofu, cereali, verdura, frutta, frutta secca e semi.', 'Come hasta saciarte. A lo largo del día combina legumbres o tofu, cereales, verduras, fruta, frutos secos y semillas.'] },
]

export const nutritionLater: Localized[] = [
  ['Calcium and omega-3 fats', 'Calcio e grassi omega-3', 'Calcio y grasas omega-3'],
  ['Iron and protein', 'Ferro e proteine', 'Hierro y proteínas'],
  ['Sport', 'Sport', 'Deporte'],
  ['Pregnancy, children and older age', 'Gravidanza, infanzia e terza età', 'Embarazo, infancia y edad avanzada'],
]

export type LabelMark = 'animal' | 'variable' | 'warning'
type Segment = { text: Localized; mark?: LabelMark }

/** Two fictional packages built from real ingredient names. The marks on them are drawn as generic examples, never real logos. */
export const labels: { id: 'biscuits' | 'cream'; product: Localized; seal?: 'cruelty-free'; heading: Localized; ingredients: Segment[]; footer?: Segment; verdict: Localized }[] = [
  {
    id: 'biscuits', product: ['Chocolate biscuits', 'Biscotti al cioccolato', 'Galletas de chocolate'],
    heading: ['Ingredients', 'Ingredienti', 'Ingredientes'],
    ingredients: [
      { text: ['Wheat flour, sugar, palm oil, cocoa mass, ', 'Farina di frumento, zucchero, olio di palma, pasta di cacao, ', 'Harina de trigo, azúcar, aceite de palma, pasta de cacao, '] },
      { text: ['whey powder (milk)', 'siero di latte in polvere', 'suero de leche en polvo'], mark: 'animal' },
      { text: [', glucose syrup, emulsifier: ', ', sciroppo di glucosio, emulsionante: ', ', jarabe de glucosa, emulgente: '] },
      { text: ['E471', 'E471', 'E471'], mark: 'variable' },
      { text: [', raising agent: sodium bicarbonate, colour: ', ', agente lievitante: bicarbonato di sodio, colorante: ', ', gasificante: bicarbonato sódico, colorante: '] },
      { text: ['carmine (E120)', 'carminio (E120)', 'carmín (E120)'], mark: 'animal' },
      { text: [', ', ', ', ', '] },
      { text: ['natural flavouring', 'aromi naturali', 'aromas naturales'], mark: 'variable' },
      { text: [', salt.', ', sale.', ', sal.'] },
    ],
    footer: { text: ['May contain milk and nuts.', 'Può contenere latte e frutta a guscio.', 'Puede contener leche y frutos de cáscara.'], mark: 'warning' },
    verdict: ['Not vegan: whey and carmine come from animals.', 'Non vegan: siero di latte e carminio sono di origine animale.', 'No es vegano: el suero de leche y el carmín son de origen animal.'],
  },
  {
    id: 'cream', product: ['Hand cream', 'Crema mani', 'Crema de manos'], seal: 'cruelty-free',
    heading: ['Ingredients (INCI)', 'Ingredienti (INCI)', 'Ingredientes (INCI)'],
    ingredients: [
      { text: ['Aqua, ', 'Aqua, ', 'Aqua, '] },
      { text: ['Glycerin', 'Glycerin', 'Glycerin'], mark: 'variable' },
      { text: [', ', ', ', ', '] },
      { text: ['Cera Alba (beeswax)', 'Cera Alba (cera d’api)', 'Cera Alba (cera de abeja)'], mark: 'animal' },
      { text: [', Cetearyl Alcohol, ', ', Cetearyl Alcohol, ', ', Cetearyl Alcohol, '] },
      { text: ['Lanolin', 'Lanolin', 'Lanolin'], mark: 'animal' },
      { text: [', Parfum.', ', Parfum.', ', Parfum.'] },
    ],
    verdict: ['Cruelty-free, but not vegan: beeswax and lanolin come from animals.', 'Cruelty-free, ma non vegan: cera d’api e lanolina sono di origine animale.', 'Cruelty-free, pero no vegano: la cera de abeja y la lanolina son de origen animal.'],
  },
]

export const labelKey: { mark: LabelMark | 'vegan-seal' | 'cruelty-free-seal'; title: Localized; text: Localized }[] = [
  { mark: 'animal', title: ['Animal-derived', 'Di origine animale', 'De origen animal'],
    text: ['Whey and casein come from milk, carmine (E120) from insects, beeswax from bees and lanolin from sheep’s wool.', 'Siero e caseina vengono dal latte, il carminio (E120) da insetti, la cera dalle api e la lanolina dalla lana di pecora.', 'El suero y la caseína vienen de la leche, el carmín (E120) de insectos, la cera de las abejas y la lanolina de la lana de oveja.'] },
  { mark: 'variable', title: ['Origin can vary', 'Origine variabile', 'Origen variable'],
    text: ['E471, natural flavourings and glycerin can be plant, synthetic or animal. Use an ingredient checker or ask the maker.', 'E471, aromi naturali e glicerina possono essere vegetali, sintetici o animali. Usa un verificatore di ingredienti o chiedi al produttore.', 'El E471, los aromas naturales y la glicerina pueden ser vegetales, sintéticos o animales. Usa un comprobador de ingredientes o pregunta al fabricante.'] },
  { mark: 'warning', title: ['“May contain”', '“Può contenere”', '“Puede contener”'],
    text: ['An allergy warning about shared equipment. It does not list an ingredient.', 'Un avviso per chi ha allergie, legato a impianti condivisi. Non indica un ingrediente.', 'Un aviso para personas alérgicas por equipos compartidos. No indica un ingrediente.'] },
  { mark: 'vegan-seal', title: ['Vegan mark', 'Marchio vegan', 'Sello vegano'],
    text: ['Covers ingredients. Some schemes also restrict animal testing.', 'Riguarda gli ingredienti. Alcuni schemi limitano anche i test sugli animali.', 'Abarca los ingredientes. Algunos sistemas también restringen las pruebas en animales.'] },
  { mark: 'cruelty-free-seal', title: ['Cruelty-free mark', 'Marchio cruelty-free', 'Sello cruelty-free'],
    text: ['Covers animal testing only. The product can still contain animal ingredients.', 'Riguarda solo i test sugli animali. Il prodotto può contenere ingredienti animali.', 'Solo abarca las pruebas en animales. El producto puede contener ingredientes animales.'] },
]

export const sealText = {
  'cruelty-free': ['Cruelty-free', 'Cruelty-free', 'Cruelty-free'],
  vegan: ['Vegan', 'Vegan', 'Vegano'],
  example: ['Example mark', 'Marchio di esempio', 'Sello de ejemplo'],
} satisfies Record<string, Localized>

export const materials: { id: string; area: Localized; avoid: Localized; choose: Localized; path: string }[] = [
  { id: 'clothing', path: 'act/clothing', area: ['Clothing', 'Abbigliamento', 'Ropa'],
    avoid: ['Wool, silk, down, fur, leather trims', 'Lana, seta, piuma, pelliccia, inserti in pelle', 'Lana, seda, plumón, piel, detalles de cuero'],
    choose: ['Cotton, linen, hemp, recycled synthetics, synthetic insulation', 'Cotone, lino, canapa, sintetici riciclati, imbottiture sintetiche', 'Algodón, lino, cáñamo, sintéticos reciclados, relleno sintético'] },
  { id: 'footwear', path: 'act/clothing', area: ['Footwear', 'Scarpe', 'Calzado'],
    avoid: ['Leather and suede. In the EU, a hide-shaped symbol marks leather parts.', 'Pelle e camoscio. Nell’UE un simbolo a forma di pelle indica le parti in cuoio.', 'Cuero y ante. En la UE, un símbolo con forma de piel indica las partes de cuero.'],
    choose: ['Canvas, synthetic uppers, cork, rubber soles', 'Tela, tomaie sintetiche, sughero, suole in gomma', 'Lona, empeines sintéticos, corcho, suelas de caucho'] },
  { id: 'cosmetics', path: 'act/cosmetics', area: ['Cosmetics', 'Cosmetici', 'Cosmética'],
    avoid: ['Beeswax, lanolin, carmine, brands that test on animals', 'Cera d’api, lanolina, carminio, marchi che testano sugli animali', 'Cera de abeja, lanolina, carmín, marcas que prueban en animales'],
    choose: ['Products that are both vegan and cruelty-free', 'Prodotti insieme vegan e cruelty-free', 'Productos a la vez veganos y cruelty-free'] },
  { id: 'household', path: 'act/home', area: ['Household', 'Casa', 'Hogar'],
    avoid: ['Wool or down bedding, beeswax candles, animal-hair brushes', 'Piumoni in lana o piuma, candele di cera d’api, pennelli in pelo animale', 'Edredones de lana o plumas, velas de cera de abeja, brochas de pelo animal'],
    choose: ['Synthetic fillings, plant-wax candles, synthetic bristles', 'Imbottiture sintetiche, candele di cera vegetale, setole sintetiche', 'Rellenos sintéticos, velas de cera vegetal, cerdas sintéticas'] },
  { id: 'entertainment', path: 'act/leisure', area: ['Entertainment', 'Intrattenimento', 'Ocio'],
    avoid: ['Zoos, aquariums, circuses, racing, rodeos', 'Zoo, acquari, circhi, corse, rodei', 'Zoos, acuarios, circos, carreras, rodeos'],
    choose: ['Walks, museums, films, watching wildlife from a distance', 'Passeggiate, musei, film, osservare animali selvatici a distanza', 'Paseos, museos, cine, observar fauna a distancia'] },
  { id: 'tourism', path: 'act/leisure', area: ['Tourism', 'Turismo', 'Turismo'],
    avoid: ['Elephant rides, swimming with dolphins, carriage rides, photos with captive animals', 'Giri sugli elefanti, nuotate con i delfini, carrozze, foto con animali in cattività', 'Paseos en elefante, nadar con delfines, coches de caballos, fotos con animales cautivos'],
    choose: ['Hiking, cycling, guided walks that don’t bait or touch animals', 'Escursioni, bicicletta, visite guidate che non attirano né toccano gli animali', 'Senderismo, bicicleta, visitas guiadas que no ceban ni tocan a los animales'] },
  { id: 'commerce', path: 'act/animals', area: ['Buying and selling animals', 'Compravendita di animali', 'Compraventa de animales'],
    avoid: ['Breeders, pet shops, online sales of animals', 'Allevatori, negozi di animali, vendite online di animali', 'Criaderos, tiendas de animales, venta de animales en línea'],
    choose: ['Adopting, fostering, supporting rescues that don’t breed or sell', 'Adottare, dare stallo, sostenere rifugi che non fanno riprodurre né vendono', 'Adoptar, acoger, apoyar refugios que no crían ni venden'] },
]

export const materialHeadings = {
  avoid: ['Look out for', 'Fai attenzione a', 'Fíjate en'],
  choose: ['Choose instead', 'Scegli invece', 'Elige en su lugar'],
} satisfies Record<string, Localized>

export const scenarios: { id: 'restaurant' | 'budget' | 'travel' | 'home' | 'celebrations'; title: Localized; tips: Localized[]; resource?: string; path?: string }[] = [
  { id: 'restaurant', title: ['At a restaurant', 'Al ristorante', 'En un restaurante'], resource: 'happycow',
    tips: [
      ['Check the menu or a vegan directory before you go.', 'Guarda il menu o un elenco vegan prima di andare.', 'Mira la carta o un directorio vegano antes de ir.'],
      ['Ask about stock, butter, cheese and egg in sauces and doughs.', 'Chiedi di brodo, burro, formaggio e uova in salse e impasti.', 'Pregunta por caldo, mantequilla, queso y huevo en salsas y masas.'],
      ['Combine sides into a full meal when the menu is limited.', 'Se il menu è limitato, componi un pasto con i contorni.', 'Si la carta es limitada, combina guarniciones en un plato completo.'],
    ] },
  { id: 'budget', title: ['Shopping on a budget', 'Spesa con poco budget', 'Compra con poco presupuesto'], resource: 'budget-recipes',
    tips: [
      ['Build meals on beans, lentils, grains and frozen vegetables.', 'Basa i pasti su legumi, cereali e verdure surgelate.', 'Basa las comidas en legumbres, cereales y verduras congeladas.'],
      ['Compare the price per kilo, not per pack.', 'Confronta il prezzo al chilo, non a confezione.', 'Compara el precio por kilo, no por envase.'],
      ['Cook once and eat twice.', 'Cucina una volta e mangia due.', 'Cocina una vez y come dos.'],
    ] },
  { id: 'travel', title: ['Travelling', 'In viaggio', 'De viaje'], resource: 'faada',
    tips: [
      ['Save places and a translated phrase about what you don’t eat.', 'Salva indirizzi e una frase tradotta su ciò che non mangi.', 'Guarda direcciones y una frase traducida sobre lo que no comes.'],
      ['Pack snacks for travel days. Supermarkets are a reliable backup.', 'Porta snack per i giorni di viaggio. I supermercati sono un buon ripiego.', 'Lleva tentempiés para los días de viaje. Los supermercados son un buen recurso.'],
      ['Skip attractions that use animals.', 'Evita le attrazioni che usano animali.', 'Evita las atracciones que usan animales.'],
    ] },
  { id: 'home', title: ['Living with non-vegans', 'Vivere con chi non è vegan', 'Convivir con personas no veganas'], path: 'act/social#housemates',
    tips: [
      ['Agree on shared staples and your own shelf if it helps.', 'Accordati su quali alimenti condividere e, se serve, tieni uno scaffale tuo.', 'Acuerda qué básicos se comparten y, si ayuda, ten un estante propio.'],
      ['Cook dishes everyone already likes: pasta, curries, chilli, soups.', 'Cucina piatti che piacciono già a tutti: pasta, curry, chili, zuppe.', 'Cocina platos que ya gustan a todos: pasta, curry, chili, sopas.'],
      ['Explain your reasons when someone asks, not at every meal.', 'Spiega le tue ragioni quando te lo chiedono, non a ogni pasto.', 'Explica tus motivos cuando te pregunten, no en cada comida.'],
    ] },
  { id: 'celebrations', title: ['Family celebrations', 'Feste in famiglia', 'Celebraciones familiares'], path: 'act/social',
    tips: [
      ['Tell the host early what you can eat.', 'Avvisa per tempo chi ospita su cosa puoi mangiare.', 'Avisa con tiempo a quien organiza de lo que puedes comer.'],
      ['Bring a dish to share.', 'Porta un piatto da condividere.', 'Lleva un plato para compartir.'],
      ['Prepare a short, calm answer for questions.', 'Prepara una risposta breve e serena per le domande.', 'Prepara una respuesta breve y tranquila para las preguntas.'],
    ] },
]

export const responsibilities: { id: 'personal' | 'collective'; title: Localized; text: Localized }[] = [
  { id: 'personal', title: ['Stop taking part', 'Smettere di partecipare', 'Dejar de participar'],
    text: ['Refuse to buy, use or pay for animal exploitation wherever you have a choice.', 'Rifiutare di comprare, usare o finanziare lo sfruttamento animale ovunque tu possa scegliere.', 'Negarte a comprar, usar o pagar la explotación animal siempre que puedas elegir.'] },
  { id: 'collective', title: ['Oppose it in society', 'Opporsi nella società', 'Oponerse en la sociedad'],
    text: ['Help change the practices, laws and beliefs that treat animals as property.', 'Contribuire a cambiare pratiche, leggi e convinzioni che trattano gli animali come proprietà.', 'Ayudar a cambiar las prácticas, leyes y creencias que tratan a los animales como propiedad.'] },
]

export const responsibilityLink: Localized = [
  'Your choices make your opposition consistent. Acting with others reaches animals your choices alone cannot.',
  'Le tue scelte rendono coerente la tua opposizione. Agire insieme ad altre persone raggiunge animali che le sole scelte individuali non possono raggiungere.',
  'Tus decisiones hacen coherente tu oposición. Actuar con otras personas llega a animales a los que tus decisiones por sí solas no llegan.',
]
