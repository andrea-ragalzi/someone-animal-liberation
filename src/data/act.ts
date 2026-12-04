import type { Localized } from '../types'

export const actNav: Record<string, Localized> = {
  meals: ['Familiar meals', 'Piatti di sempre', 'Platos de siempre'],
  recipes: ['Cook today', 'Cucina oggi', 'Cocina hoy'],
  alternatives: ['Swaps', 'Alternative', 'Alternativas'],
  groceries: ['Shopping', 'Spesa', 'Compra'],
  labels: ['Labels', 'Etichette', 'Etiquetas'],
  shopping: ['Out and about', 'Fuori casa', 'Fuera de casa'],
  'beyond-the-kitchen': ['Beyond food', 'Oltre il cibo', 'Más allá de la comida'],
  'further-reading': ['Support', 'Supporto', 'Apoyo'],
  'vitamin-b12': ['B12 & nutrients', 'B12 e nutrienti', 'B12 y nutrientes'],
}

export const groceries: Record<string, Localized> = {
  grains: ['Pasta, rice or bread', 'Pasta, riso o pane', 'Pasta, arroz o pan'],
  oats: ['Oats', 'Fiocchi d’avena', 'Copos de avena'],
  pulses: ['Beans, lentils or chickpeas', 'Fagioli, lenticchie o ceci', 'Alubias, lentejas o garbanzos'],
  soy: ['Tofu, tempeh or textured soy', 'Tofu, tempeh o soia testurizzata', 'Tofu, tempeh o soja texturizada'],
  vegetables: ['Fresh or frozen vegetables', 'Verdure fresche o surgelate', 'Verduras frescas o congeladas'],
  fruit: ['Fruit', 'Frutta', 'Fruta'],
  nuts: ['Nuts, seeds or peanut butter', 'Frutta a guscio, semi o crema di arachidi', 'Frutos secos, semillas o crema de cacahuete'],
  drink: ['Fortified plant drink', 'Bevanda vegetale fortificata', 'Bebida vegetal enriquecida'],
  seasoning: ['Oil, spices and sauces', 'Olio, spezie e salse', 'Aceite, especias y salsas'],
  ready: ['Hummus, cooked grains or ready meals', 'Hummus, cereali già cotti o piatti pronti', 'Hummus, cereales cocidos o platos preparados'],
  b12: ['Reliable source of vitamin B12', 'Fonte affidabile di vitamina B12', 'Fuente fiable de vitamina B12'],
}

export const swaps: [Localized, Localized][] = [
  [['Cow’s milk','Latte vaccino','Leche de vaca'], ['Soy or oat drink. Unsweetened for sauces, barista-style for foam.','Bevanda di soia o avena. Senza zucchero per le salse, versione barista per la schiuma.','Bebida de soja o avena. Sin azúcar para salsas, tipo barista para espumar.']],
  [['Minced meat','Carne macinata','Carne picada'], ['Cooked lentils for ragù, textured soy for tacos, plant mince for a similar texture.','Lenticchie cotte per il ragù, soia testurizzata per i tacos, macinato vegetale per una consistenza simile.','Lentejas cocidas para la boloñesa, soja texturizada para tacos o picada vegetal para una textura similar.']],
  [['Chicken','Pollo','Pollo'], ['Tofu, tempeh or seitan. Brown in a pan and use the same spices or marinade.','Tofu, tempeh o seitan. Rosola in padella con le stesse spezie o la stessa marinatura.','Tofu, tempeh o seitán. Dóralo en la sartén con las mismas especias o adobo.']],
  [['Eggs','Uova','Huevos'], ['Tofu for a scramble, chickpea flour for omelettes. For cakes, start with a tested vegan recipe.','Tofu per uno strapazzato, farina di ceci per una frittata. Per i dolci, parti da una ricetta vegana collaudata.','Tofu para un revuelto, harina de garbanzo para tortillas. Para bizcochos, parte de una receta vegana probada.']],
  [['Cheese','Formaggio','Queso'], ['Try a plant cheese for melting, white bean spread for sandwiches or a marinara without cheese.','Formaggio vegetale da fondere, crema di fagioli per i panini o una marinara senza formaggio.','Queso vegetal para fundir, paté de alubias para bocadillos o una marinara sin queso.']],
  [['Yogurt','Yogurt','Yogur'], ['Unsweetened soy yogurt for dressings, plain or fruity plant yogurt for breakfast.','Yogurt di soia al naturale per le salse, yogurt vegetale bianco o alla frutta a colazione.','Yogur de soja natural para aliños, yogur vegetal natural o con fruta para desayunar.']],
  [['Butter','Burro','Mantequilla'], ['Olive oil for cooking, plant butter for toast or baking when the recipe calls for solid fat.','Olio d’oliva per cucinare, burro vegetale per il pane o le ricette che richiedono un grasso solido.','Aceite de oliva para cocinar, mantequilla vegetal para tostadas o recetas que pidan grasa sólida.']],
  [['Gelatin','Gelatina animale','Gelatina animal'], ['Use a recipe developed for agar agar or pectin. They set differently.','Scegli una ricetta pensata per l’agar agar o la pectina. Gelificano in modo diverso.','Elige una receta con agar agar o pectina. Gelifican de forma distinta.']],
  [['Leather','Pelle','Cuero'], ['Canvas shoes or synthetic uppers. Check the lining and trim too.','Scarpe in tela o con tomaia sintetica. Controlla anche fodera e finiture.','Calzado de lona o de material sintético. Revisa también el forro y los remates.']],
  [['Wool','Lana','Lana'], ['Cotton or linen for light layers, fleece for warmth.','Cotone o lino per i capi leggeri, pile per stare al caldo.','Algodón o lino para prendas ligeras, forro polar para el frío.']],
  [['Down','Piumino','Plumón'], ['Choose jackets and bedding with synthetic or plant fibre fill.','Scegli giacche e coperte con imbottitura sintetica o vegetale.','Elige chaquetas y ropa de cama con relleno sintético o de fibra vegetal.']],
]

export const meals = [
  ['pasta', 'Pasta_e_ceci_(Anelli)_2.jpg', ['Pasta with chickpeas','Pasta e ceci','Pasta con garbanzos'], ['Cook short pasta with chickpeas, garlic and rosemary in vegetable stock. Mash a few chickpeas to thicken it.','Cuoci pasta corta e ceci con aglio, rosmarino e brodo vegetale. Schiaccia qualche cece per renderla cremosa.','Cuece pasta corta con garbanzos, ajo y romero en caldo vegetal. Aplasta unos garbanzos para espesar.']],
  ['pizza', 'Pizza_marinara.jpg', ['Pizza marinara','Pizza marinara','Pizza marinara'], ['Tomato, garlic, oregano and olive oil. Ask about the dough and skip the cheese.','Pomodoro, aglio, origano e olio. Chiedi come è fatto l’impasto e ordinala senza formaggio.','Tomate, ajo, orégano y aceite de oliva. Pregunta por la masa y pídela sin queso.']],
  ['burger', 'Veggie-Burger.JPG', ['Vegan burger','Burger vegano','Hamburguesa vegana'], ['Fill a bun with a bean patty or a vegan cutlet, pickles and vegan mayo.','Farcisci il panino con un burger di legumi o una cotoletta vegetale, cetriolini e maionese vegana.','Rellena el pan con una hamburguesa de alubias o un filete vegetal, pepinillos y mayonesa vegana.']],
  ['chana', 'Chana_masala.jpg', ['Chana masala','Chana masala','Chana masala'], ['Chickpeas simmered with tomatoes and spices. Serve with rice and cook with oil rather than ghee.','Ceci cotti con pomodoro e spezie. Servili con riso e usa olio al posto del ghee.','Garbanzos guisados con tomate y especias. Sírvelos con arroz y usa aceite en vez de ghee.']],
  ['falafel', 'Falafel_with_Hummus.jpg', ['Falafel and hummus','Falafel e hummus','Falafel y hummus'], ['Put them in a pita with cucumber and tahini. Check the bread and ask for tahini instead of yogurt sauce.','Mettili in una pita con cetriolo e tahina. Controlla il pane e chiedi tahina al posto della salsa allo yogurt.','Mételos en un pan de pita con pepino y tahini. Comprueba el pan y pide tahini en vez de salsa de yogur.']],
  ['oats', 'Steel_Cut_Oats_with_Berries_(5106051523).jpg', ['Porridge','Porridge','Gachas de avena'], ['Oats, soy drink and fruit. For a savoury breakfast, try beans on toast or scrambled tofu.','Avena, bevanda di soia e frutta. Se preferisci il salato, prova pane e fagioli o tofu strapazzato.','Avena, bebida de soja y fruta. Si prefieres algo salado, prueba tostadas con alubias o tofu revuelto.']],
  ['burrito', 'Vegan_breakfast_burrito_at_Bell_Tower_Cafe.jpg', ['Breakfast burrito','Burrito da colazione','Burrito de desayuno'], ['Wrap fried potatoes, greens and salsa in a flour tortilla. Add beans or scrambled tofu if you have them.','Avvolgi patate saltate, verdure e salsa in una tortilla. Se li hai, aggiungi fagioli o tofu strapazzato.','Envuelve patatas salteadas, verduras y salsa en una tortilla de trigo. Añade frijoles o tofu revuelto si tienes.']],
  ['gazpacho', 'Gazpacho.jpg', ['Gazpacho','Gazpacho','Gazpacho'], ['Tomatoes, vegetables and olive oil. Ask for it without egg or ham if those are offered as toppings.','Pomodori, verdure e olio. Chiedilo senza uova o prosciutto se sono previsti come guarnizione.','Tomate, verduras y aceite de oliva. Si lo sirven con huevo o jamón, pídelo sin ellos.']],
  ['cake', 'Vegan_Chocolate_Cake_(7265492730).jpg', ['Chocolate cake','Torta al cioccolato','Bizcocho de chocolate'], ['Start with an egg-free cake recipe and use cocoa or chocolate without milk.','Parti da una ricetta di torta senza uova e usa cacao o cioccolato senza latte.','Parte de una receta de bizcocho sin huevo y usa cacao o chocolate sin leche.']],
] as const

export const recipeKinds = {
  breakfast: ['Breakfast','Colazione','Desayuno'],
  lunch: ['Lunch','Pranzo','Comida'],
  dinner: ['Dinner','Cena','Cena'],
  snack: ['Snack','Spuntino','Tentempié'],
} satisfies Record<string, Localized>

type Recipe = {
  minutes: number
  kinds: (keyof typeof recipeKinds)[]
  method: 'minimal' | 'pot'
  budget: 'staples' | 'convenience'
  title: Localized
  steps: Localized
}

export const recipes: Recipe[] = [
  { minutes: 5, kinds: ['lunch'], method: 'minimal', budget: 'staples', title: ['Chickpea wrap','Piadina con ceci','Wrap de garbanzos'], steps: ['Mash drained canned chickpeas with lemon and oil. Roll in a wrap with grated carrot.','Schiaccia i ceci in scatola scolati con limone e olio. Arrotolali in una piadina senza strutto con carota grattugiata.','Machaca garbanzos de bote escurridos con limón y aceite. Enróllalos en una tortilla con zanahoria rallada.'] },
  { minutes: 5, kinds: ['breakfast','snack'], method: 'minimal', budget: 'staples', title: ['Banana and peanut butter toast','Pane tostato con banana e crema di arachidi','Tostada de plátano y crema de cacahuete'], steps: ['Toast bread, spread peanut butter and add sliced banana.','Tosta il pane, spalma la crema di arachidi e aggiungi la banana a fette.','Tuesta el pan, úntalo con crema de cacahuete y añade plátano en rodajas.'] },
  { minutes: 10, kinds: ['lunch','dinner'], method: 'minimal', budget: 'convenience', title: ['Rice and black beans','Riso e fagioli neri','Arroz con frijoles negros'], steps: ['Heat ready-cooked rice and drained canned black beans in the microwave. Add salsa, lime and canned corn.','Scalda al microonde riso già cotto e fagioli neri in scatola scolati. Aggiungi salsa, lime e mais.','Calienta en el microondas arroz ya cocido y frijoles negros de bote escurridos. Añade salsa, lima y maíz.'] },
  { minutes: 10, kinds: ['breakfast','lunch'], method: 'pot', budget: 'staples', title: ['Scrambled tofu','Tofu strapazzato','Revuelto de tofu'], steps: ['Crumble firm tofu into a pan with oil, turmeric and pepper. Add spinach and stir until hot. Serve with bread.','Sbriciola il tofu compatto in padella con olio, curcuma e pepe. Aggiungi gli spinaci e salta tutto. Servi con pane.','Desmenuza tofu firme en una sartén con aceite, cúrcuma y pimienta. Añade espinacas y saltea. Sirve con pan.'] },
  { minutes: 15, kinds: ['dinner'], method: 'pot', budget: 'staples', title: ['One-pot tomato and white bean pasta','Pasta in pentola con pomodoro e cannellini','Pasta con tomate y alubias blancas en una olla'], steps: ['Simmer small pasta in crushed tomatoes and enough water to cover. Stir and top up the water as needed. Fold in drained canned white beans and heat through.','Cuoci la pasta corta nella passata allungata con acqua fino a coprirla. Mescola e aggiungi acqua se serve. Unisci i cannellini in scatola scolati e scalda bene.','Cuece pasta corta en tomate triturado con agua suficiente para cubrirla. Remueve y añade agua si hace falta. Incorpora alubias blancas de bote escurridas y calienta todo.'] },
  { minutes: 15, kinds: ['lunch','dinner'], method: 'pot', budget: 'staples', title: ['Couscous with vegetables','Couscous alle verdure','Cuscús con verduras'], steps: ['Heat frozen vegetables and canned chickpeas in vegetable stock. Turn off the heat, stir in instant couscous following the pack ratio, cover, then fluff and add lemon.','Scalda verdure surgelate e ceci in scatola nel brodo vegetale. Spegni, versa il couscous istantaneo nelle proporzioni indicate, copri e poi sgrana con il limone.','Calienta verduras congeladas y garbanzos de bote en caldo vegetal. Apaga el fuego, añade cuscús instantáneo según el envase, tapa y luego suéltalo con un tenedor y limón.'] },
]
