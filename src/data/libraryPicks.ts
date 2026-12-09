// Editorial selection. Each pick is a local correction that overrides whatever the daily sync imports for the
// same resource (matched by URL identity), so titles, languages, classifications and translations written here
// survive every update. Order matters: earlier picks are shown first within a topic.
// Descriptions state only what the resource itself presents. Don't add claims that the source doesn't make.
import type { Localized } from '../types'
import { resourceIdentity } from '../lib/urls'
import type { CatalogSource } from './cheatSheet'
import type { LibraryPath, LibraryResource } from './library'

export type LibraryPick = Omit<LibraryResource, 'id' | 'editorial' | 'rank' | 'checkedAt' | 'source'> & { source?: CatalogSource }

const en = 'en'

export const picks: readonly LibraryPick[] = [
  // Understand
  {
    url: 'https://www.youtube.com/watch?v=Z3u7hXpOm58', title: 'You Will Never Look at Your Life in the Same Way Again',
    topics: ['ethics'], subtopics: ['rights'], format: 'video', language: en, area: 'global', audience: ['curious'], depth: 'intro',
    description: ['A talk by Ed Winters (Earthling Ed) that sets out the ethical case for veganism.',
      'Un intervento di Ed Winters (Earthling Ed) che espone le ragioni etiche del veganismo.',
      'Una charla de Ed Winters (Earthling Ed) que expone los argumentos éticos del veganismo.'],
  },
  {
    url: 'https://www.amazon.com/Love-Dogs-Pigs-Wear-Cows/dp/1573245054/', title: 'Why We Love Dogs, Eat Pigs, and Wear Cows',
    topics: ['ethics'], subtopics: ['psychology'], format: 'book', language: en, area: 'global', audience: ['curious', 'new'], depth: 'intro',
    description: ['Melanie Joy introduces carnism, the belief system that teaches people to eat some animals and love others.',
      'Melanie Joy introduce il carnismo, il sistema di credenze che insegna a mangiare alcuni animali e ad amarne altri.',
      'Melanie Joy presenta el carnismo, el sistema de creencias que enseña a comer a unos animales y a querer a otros.'],
  },
  {
    url: 'https://www.amazon.com/Introduction-Animal-Rights-Your-Child-ebook/dp/B00511N2X0/', title: 'Introduction to Animal Rights: Your Child or the Dog?',
    topics: ['ethics'], subtopics: ['rights'], format: 'book', language: en, area: 'global', audience: ['curious', 'new'], depth: 'further',
    description: ['Gary L. Francione argues that treating animals as property makes their use impossible to reform, and that we should end it.',
      'Gary L. Francione sostiene che considerare gli animali una proprietà rende impossibile riformarne l’uso, e che occorre porvi fine.',
      'Gary L. Francione sostiene que tratar a los animales como propiedad hace imposible reformar su uso, y que hay que ponerle fin.'],
  },
  {
    url: 'https://www.amazon.com/Case-Animal-Rights-Tom-Regan/dp/0520243862/', title: 'The Case for Animal Rights',
    topics: ['ethics'], subtopics: ['rights'], format: 'book', language: en, area: 'global', audience: ['activist'], depth: 'academic',
    description: ['Tom Regan’s philosophical argument that animals who are subjects of a life have inherent value and rights.',
      'L’argomentazione filosofica di Tom Regan: gli animali che sono soggetti di una vita hanno valore intrinseco e diritti.',
      'El argumento filosófico de Tom Regan: los animales que son sujetos de una vida tienen valor inherente y derechos.'],
  },
  {
    url: 'https://www.amazon.com/What-Fish-Knows-Underwater-Cousins/dp/0374537097/', title: 'What a Fish Knows',
    topics: ['animal-lives'], subtopics: ['minds'], format: 'book', language: en, area: 'global', audience: ['curious'], depth: 'intro',
    description: ['Jonathan Balcombe gathers research on how fish perceive, feel, think and live together.',
      'Jonathan Balcombe raccoglie le ricerche su come i pesci percepiscono, sentono, pensano e vivono insieme.',
      'Jonathan Balcombe reúne investigaciones sobre cómo los peces perciben, sienten, piensan y conviven.'],
  },
  {
    url: 'https://www.amazon.com/Inner-World-Farm-Animals-Intellectual/dp/1584797487/', title: 'The Inner World of Farm Animals',
    topics: ['animal-lives'], subtopics: ['minds'], format: 'book', language: en, area: 'global', audience: ['curious', 'families'], depth: 'intro',
    description: ['An accessible, illustrated book by Amy Hatkoff on the social and emotional lives of farmed animals.',
      'Un libro illustrato e accessibile di Amy Hatkoff sulla vita sociale ed emotiva degli animali allevati.',
      'Un libro ilustrado y accesible de Amy Hatkoff sobre la vida social y emocional de los animales de granja.'],
  },
  {
    url: 'https://www.amazon.com/dp/B09978MXKV/', title: 'Gunda',
    topics: ['animal-lives'], format: 'film', language: 'zxx', area: 'global', audience: ['curious'], depth: 'intro',
    description: ['Viktor Kossakovsky’s black-and-white film follows a sow and her piglets, without narration.',
      'Il film in bianco e nero di Viktor Kossakovsky segue una scrofa e i suoi piccoli, senza voce narrante.',
      'La película en blanco y negro de Viktor Kossakovsky sigue a una cerda y sus crías, sin narración.'],
  },
  {
    url: 'https://www.youtube.com/watch?v=ny6aqdFy9SI', title: 'Dominion',
    topics: ['exploitation'], subtopics: ['farming'], format: 'film', language: en, area: 'AU', audience: ['curious', 'activist'], depth: 'intro', notes: ['graphic'],
    description: ['A 2018 documentary built from hidden-camera and drone footage inside Australian farms and slaughterhouses.',
      'Un documentario del 2018 realizzato con riprese nascoste e da droni in allevamenti e macelli australiani.',
      'Un documental de 2018 hecho con cámaras ocultas y drones en granjas y mataderos australianos.'],
  },
  {
    url: 'https://www.amazon.com/Every-Twelve-Seconds-Industrialized-Slaughter/dp/0300192487/', title: 'Every Twelve Seconds',
    topics: ['exploitation'], subtopics: ['farming'], format: 'book', language: en, area: 'US', audience: ['activist'], depth: 'academic',
    description: ['Political scientist Timothy Pachirat worked in a slaughterhouse and describes how the work keeps the killing out of sight.',
      'Il politologo Timothy Pachirat ha lavorato in un macello e descrive come l’organizzazione del lavoro nasconda l’uccisione.',
      'El politólogo Timothy Pachirat trabajó en un matadero y describe cómo la organización del trabajo oculta la matanza.'],
  },
  {
    url: 'https://www.netflix.com/es-en/title/81014008', title: 'Seaspiracy',
    topics: ['exploitation', 'environment'], subtopics: ['fishing'], format: 'film', language: en, area: 'global', audience: ['curious'], depth: 'intro', notes: ['graphic'],
    description: ['A 2021 documentary about commercial fishing and its consequences for marine animals.',
      'Un documentario del 2021 sulla pesca commerciale e sulle sue conseguenze per gli animali marini.',
      'Un documental de 2021 sobre la pesca comercial y sus consecuencias para los animales marinos.'],
  },
  {
    url: 'https://www.amazon.com/Sexual-Politics-Meat-Anniversary-Feminist-Vegetarian/dp/B08J48GZSB/', title: 'The Sexual Politics of Meat',
    topics: ['justice'], tags: ['feminism'], format: 'book', language: en, area: 'global', audience: ['new', 'activist'], depth: 'further',
    description: ['Carol J. Adams’s feminist-vegetarian critical theory connecting the oppression of women and of animals.',
      'La teoria critica femminista-vegetariana di Carol J. Adams sul legame tra l’oppressione delle donne e quella degli animali.',
      'La teoría crítica feminista-vegetariana de Carol J. Adams sobre el vínculo entre la opresión de las mujeres y la de los animales.'],
  },
  {
    url: 'https://www.amazon.com/Sistah-Vegan-Female-Identity-Society/dp/1590561457/', title: 'Sistah Vegan',
    topics: ['justice'], tags: ['race', 'feminism'], format: 'book', language: en, area: 'US', audience: ['new', 'activist'], depth: 'further',
    description: ['An anthology edited by A. Breeze Harper in which Black women write about veganism, food, identity and society.',
      'Un’antologia curata da A. Breeze Harper in cui donne nere scrivono di veganismo, cibo, identità e società.',
      'Una antología editada por A. Breeze Harper en la que mujeres negras escriben sobre veganismo, comida, identidad y sociedad.'],
  },
  {
    url: 'https://foodispower.org/', title: 'Food Empowerment Project',
    topics: ['justice'], tags: ['race'], format: 'organization', language: en, area: 'US', audience: ['new', 'activist'], depth: 'intro',
    description: ['A food justice organisation that connects animal exploitation with farmworkers’ rights and access to healthy food.',
      'Un’organizzazione per la giustizia alimentare che collega lo sfruttamento animale ai diritti di chi lavora nei campi e all’accesso al cibo sano.',
      'Una organización de justicia alimentaria que vincula la explotación animal con los derechos de quienes trabajan en el campo y el acceso a comida sana.'],
  },
  {
    url: 'https://howtoarguewithameateater.com/', title: 'How to Argue With a Meat Eater (And Win Every Time)',
    topics: ['objections'], format: 'book', language: en, area: 'global', audience: ['new', 'activist'], depth: 'intro',
    description: ['Ed Winters answers the most common arguments against veganism, one by one.',
      'Ed Winters risponde, una per una, alle obiezioni più comuni al veganismo.',
      'Ed Winters responde, una a una, a las objeciones más comunes al veganismo.'],
  },
  {
    url: 'https://www.youtube.com/watch?v=7mjVwVDDI8E&list=PL03LZR09P2gQJyBgHk_XE8gbj8j9uFs8G', title: 'Can You Love Animals and Eat Them?',
    topics: ['objections'], format: 'video', language: en, area: 'global', audience: ['curious'], depth: 'intro',
    description: ['The first video in a series that answers one common argument against veganism at a time.',
      'Il primo video di una serie che risponde a un’obiezione comune al veganismo per volta.',
      'El primer vídeo de una serie que responde a una objeción común al veganismo cada vez.'],
  },
  {
    url: 'https://www.amazon.com/Mind-If-Order-Cheeseburger-Questions/dp/B07K1LQ6FW/', title: 'Mind If I Order the Cheeseburger?',
    topics: ['objections'], format: 'book', language: en, area: 'global', audience: ['curious', 'new'], depth: 'further',
    description: ['Law professor Sherry F. Colb answers the questions people most often ask vegans.',
      'La docente di diritto Sherry F. Colb risponde alle domande che vengono poste più spesso alle persone vegane.',
      'La profesora de derecho Sherry F. Colb responde a las preguntas que más se hacen a las personas veganas.'],
  },
  {
    url: 'https://www.nature.com/articles/s43016-023-00795-w', title: 'Environmental impacts of vegan and other diets in the UK',
    topics: ['environment'], format: 'study', language: en, area: 'GB', audience: ['curious', 'activist'], depth: 'academic',
    description: ['A UK study connecting reported diets to environmental estimates, including land use and biodiversity.',
      'Uno studio britannico che collega le diete dichiarate a stime ambientali, tra cui uso del suolo e biodiversità.',
      'Un estudio británico que vincula las dietas declaradas con estimaciones ambientales, incluidos el uso del suelo y la biodiversidad.'],
  },
  {
    url: 'https://www.youtube.com/watch?v=_Ls2KEyb19E', title: 'Eating Our Way to Extinction',
    topics: ['environment'], format: 'film', language: en, area: 'global', audience: ['curious'], depth: 'intro', notes: ['distressing'],
    description: ['A 2021 documentary on how animal agriculture affects forests, oceans and the climate.',
      'Un documentario del 2021 su come l’allevamento incide su foreste, oceani e clima.',
      'Un documental de 2021 sobre cómo la ganadería afecta a los bosques, los océanos y el clima.'],
  },
  {
    url: 'https://www.amazon.com/Charlottes-Web-B-White/dp/0061124958/', title: 'Charlotte’s Web',
    topics: ['stories'], subtopics: ['children'], tags: ['fiction'], format: 'book', language: en, area: 'global', audience: ['families'], depth: 'intro',
    description: ['E. B. White’s novel about the friendship between Wilbur, a pig, and Charlotte, a spider.',
      'Il romanzo di E. B. White sull’amicizia tra il maiale Wilbur e la ragnetta Charlotte.',
      'La novela de E. B. White sobre la amistad entre el cerdo Wilbur y la araña Charlotte.'],
  },
  {
    url: 'https://www.amazon.com/Thats-Why-Dont-Eat-Animals/dp/1556437854/', title: 'That’s Why We Don’t Eat Animals',
    topics: ['stories'], subtopics: ['children'], format: 'book', language: en, area: 'global', audience: ['families'], depth: 'intro',
    description: ['An illustrated book by Ruby Roth that explains veganism to children.',
      'Un libro illustrato di Ruby Roth che spiega il veganismo ai bambini.',
      'Un libro ilustrado de Ruby Roth que explica el veganismo a niñas y niños.'],
  },

  // Act
  {
    url: 'https://veganbootcamp.org/', title: 'Vegan Bootcamp',
    topics: ['starting'], format: 'course', language: en, area: 'global', audience: ['curious', 'new'], depth: 'intro',
    description: ['A free online programme with daily guidance through your first month as a vegan.',
      'Un programma online gratuito che accompagna giorno per giorno il primo mese da vegan.',
      'Un programa en línea gratuito que acompaña día a día el primer mes como vegano.'],
  },
  {
    url: 'https://www.vegansociety.com/go-vegan', title: 'Go vegan · The Vegan Society',
    topics: ['starting'], format: 'article', language: en, area: 'GB', audience: ['curious', 'new'], depth: 'intro',
    description: ['The Vegan Society’s practical introduction to food, nutrition and everyday choices.',
      'L’introduzione pratica della Vegan Society a cibo, nutrizione e scelte quotidiane.',
      'La introducción práctica de la Vegan Society a la comida, la nutrición y las decisiones cotidianas.'],
  },
  {
    url: 'https://challenge22.com/', title: 'Challenge 22+',
    topics: ['starting'], format: 'course', language: en, area: 'global', audience: ['curious', 'new'], depth: 'intro',
    description: ['A free 22-day challenge with online groups, mentors and dietitians.',
      'Una sfida gratuita di 22 giorni con gruppi online, mentori e dietisti.',
      'Un reto gratuito de 22 días con grupos en línea, mentores y dietistas.'],
  },
  {
    url: 'https://www.reddit.com/r/vegan/wiki/beginnersguide/', title: 'r/vegan beginner’s guide',
    topics: ['starting'], format: 'article', language: en, area: 'global', audience: ['new'], depth: 'intro',
    description: ['A community-written guide to first steps, frequent questions and common mistakes.',
      'Una guida scritta dalla comunità sui primi passi, le domande frequenti e gli errori comuni.',
      'Una guía escrita por la comunidad sobre los primeros pasos, las preguntas frecuentes y los errores comunes.'],
  },
  {
    url: 'https://www.vegansociety.com/lifestyle/recipes', title: 'The Vegan Society recipes',
    topics: ['cooking'], format: 'article', language: en, area: 'GB', audience: ['new'], depth: 'intro',
    description: ['Recipes for everyday meals, searchable by course and occasion.',
      'Ricette per i pasti di tutti i giorni, divise per portata e occasione.',
      'Recetas para el día a día, ordenadas por plato y ocasión.'],
  },
  {
    url: 'https://www.veganricha.com/recipes/', title: 'Vegan Richa',
    topics: ['cooking'], format: 'article', language: en, area: 'global', audience: ['new'], depth: 'intro',
    description: ['Richa Hingle’s recipes, with many dishes from Indian cooking.',
      'Le ricette di Richa Hingle, con molti piatti della cucina indiana.',
      'Las recetas de Richa Hingle, con muchos platos de la cocina india.'],
  },
  {
    url: 'https://www.amazon.com/Veganomicon-10th-Anniversary-Ultimate-Cookbook/dp/0738218995', title: 'Veganomicon',
    topics: ['cooking'], format: 'book', language: en, area: 'global', audience: ['new'], depth: 'further',
    description: ['A comprehensive cookbook by Isa Chandra Moskowitz and Terry Hope Romero.',
      'Un ricettario completo di Isa Chandra Moskowitz e Terry Hope Romero.',
      'Un recetario completo de Isa Chandra Moskowitz y Terry Hope Romero.'],
  },
  {
    url: 'https://veganhealth.org/', title: 'Vegan Health',
    topics: ['nutrition'], subtopics: ['evidence'], format: 'article', language: en, area: 'global', audience: ['new', 'activist'], depth: 'further',
    description: ['A reference on vegan nutrition with links to the studies and guidance it discusses.',
      'Un riferimento sulla nutrizione vegan con collegamenti agli studi e alle linee guida citati.',
      'Una referencia sobre nutrición vegana con enlaces a los estudios y guías que comenta.'],
  },
  {
    url: 'https://www.vegansociety.com/resources/nutrition-and-health/nutrition-overview-0', title: 'The Vegan Society nutrition overview',
    topics: ['nutrition'], format: 'article', language: en, area: 'GB', audience: ['curious', 'new'], depth: 'intro',
    description: ['Dietitian-informed guidance on planning vegan meals and choosing fortified foods.',
      'Indicazioni elaborate con dietiste su come pianificare i pasti vegan e scegliere alimenti fortificati.',
      'Orientación elaborada con dietistas para planificar comidas veganas y elegir alimentos enriquecidos.'],
  },
  {
    url: 'https://pubmed.ncbi.nlm.nih.gov/41474402/', title: 'Academy of Nutrition and Dietetics position on vegetarian and vegan dietary patterns for adults',
    topics: ['nutrition'], subtopics: ['evidence'], format: 'study', language: en, area: 'US', audience: ['activist'], depth: 'academic',
    description: ['The Academy’s 2025 position paper for nonpregnant, nonlactating adults.',
      'Il documento di posizione del 2025 dell’Academy per adulti al di fuori della gravidanza e dell’allattamento.',
      'El documento de posición de 2025 de la Academy para personas adultas fuera del embarazo y la lactancia.'],
  },
  {
    url: 'https://www.amazon.com/Becoming-Vegan-Reference-Plant-Based-Comprehensive/dp/1570672970/', title: 'Becoming Vegan',
    topics: ['nutrition'], format: 'book', language: en, area: 'global', audience: ['new'], depth: 'further',
    description: ['A nutrition guide by dietitians Brenda Davis and Vesanto Melina.',
      'Una guida alla nutrizione delle dietiste Brenda Davis e Vesanto Melina.',
      'Una guía de nutrición de las dietistas Brenda Davis y Vesanto Melina.'],
  },
  {
    url: 'https://www.collectivefashionjustice.org/', title: 'Collective Fashion Justice',
    topics: ['products'], subtopics: ['clothing'], format: 'organization', language: en, area: 'global', audience: ['new', 'activist'], depth: 'further',
    description: ['Research and campaigns for fashion that doesn’t exploit animals, people or the planet.',
      'Ricerche e campagne per una moda che non sfrutti animali, persone e pianeta.',
      'Investigación y campañas por una moda que no explote a los animales, a las personas ni al planeta.'],
  },
  {
    url: 'https://play.google.com/store/apps/details?id=com.beagle.crueltycutter', title: 'Cruelty Cutter',
    topics: ['products'], subtopics: ['cosmetics'], format: 'app', language: en, area: 'global', audience: ['new'], depth: 'intro',
    description: ['Scan a barcode to check whether a brand tests on animals. Not tested on animals doesn’t mean vegan, so check ingredients too.',
      'Scansiona un codice a barre per sapere se un marchio testa sugli animali. Non testato non significa vegan: controlla anche gli ingredienti.',
      'Escanea un código de barras para saber si una marca experimenta con animales. No testado no significa vegano: revisa también los ingredientes.'],
  },
  {
    url: 'https://veganuary.com/vegan-eating-out-tips/', title: 'Eating out tips · Veganuary',
    topics: ['eating-out'], format: 'article', language: en, area: 'GB', audience: ['new'], depth: 'intro',
    description: ['Practical tips for ordering vegan food in restaurants, cafés and chains.',
      'Consigli pratici per ordinare cibo vegan in ristoranti, bar e catene.',
      'Consejos prácticos para pedir comida vegana en restaurantes, cafeterías y cadenas.'],
  },
  {
    url: 'https://www.amazon.com/Living-among-Meat-Eaters-Vegetarians/dp/1590561163/', title: 'Living Among Meat Eaters',
    topics: ['everyday'], format: 'book', language: en, area: 'global', audience: ['new'], depth: 'intro',
    description: ['Carol J. Adams on keeping relationships and your own wellbeing in a world that isn’t vegan.',
      'Carol J. Adams su come mantenere relazioni e benessere in un mondo che non è vegan.',
      'Carol J. Adams sobre cómo cuidar las relaciones y el propio bienestar en un mundo que no es vegano.'],
  },
  {
    url: 'https://www.amazon.com/Beyond-Beliefs-Relationships-Communication-Vegetarians/dp/1944903305', title: 'Beyond Beliefs',
    topics: ['everyday'], format: 'book', language: en, area: 'global', audience: ['new'], depth: 'intro',
    description: ['Melanie Joy’s guide to communication between vegans and non-vegans in close relationships.',
      'La guida di Melanie Joy alla comunicazione tra persone vegane e non vegane nelle relazioni strette.',
      'La guía de Melanie Joy para la comunicación entre personas veganas y no veganas en las relaciones cercanas.'],
  },

  // Defend
  {
    url: 'https://5minutes5vegans.org/en', title: '5 Minutes 5 Vegans',
    topics: ['outreach'], format: 'course', language: en, area: 'global', audience: ['activist'], depth: 'intro',
    description: ['A question-based method for short outreach conversations, with guides and training.',
      'Un metodo basato sulle domande per brevi conversazioni di sensibilizzazione, con guide e formazione.',
      'Un método basado en preguntas para conversaciones breves de divulgación, con guías y formación.'],
  },
  {
    url: 'https://resources.joinhive.org/library', title: 'Hive Resource Library',
    topics: ['outreach'], format: 'directory', language: en, area: 'global', audience: ['activist'], depth: 'further',
    description: ['A searchable library of guides, research and tools for animal advocates.',
      'Una raccolta consultabile di guide, ricerche e strumenti per chi difende gli animali.',
      'Una biblioteca con buscador de guías, investigaciones y herramientas para activistas por los animales.'],
  },
  {
    url: 'https://www.amazon.com/Striking-Roots-Practical-Animal-Activism-ebook/dp/B004GXAZZM/', title: 'Striking at the Roots',
    topics: ['outreach'], format: 'book', language: en, area: 'global', audience: ['activist'], depth: 'further',
    description: ['Mark Hawthorne’s practical guide to many forms of activism for animals.',
      'La guida pratica di Mark Hawthorne a molte forme di attivismo per gli animali.',
      'La guía práctica de Mark Hawthorne sobre muchas formas de activismo por los animales.'],
  },
  {
    url: 'https://animalrightsmap.org/', title: 'Animal Rights Map',
    topics: ['groups'], format: 'directory', language: en, area: 'global', audience: ['activist'], depth: 'intro',
    description: ['A world map of animal rights groups and organisations.',
      'Una mappa mondiale di gruppi e organizzazioni per i diritti animali.',
      'Un mapa mundial de grupos y organizaciones por los derechos animales.'],
  },
  {
    url: 'https://www.anonymousforthevoiceless.org/', title: 'Anonymous for the Voiceless',
    topics: ['groups'], format: 'organization', language: en, area: 'global', audience: ['activist'], depth: 'intro',
    description: ['A street outreach network with local chapters that takes an explicitly abolitionist position.',
      'Una rete di sensibilizzazione in strada con gruppi locali, su una posizione dichiaratamente abolizionista.',
      'Una red de divulgación en la calle con grupos locales, con una postura abiertamente abolicionista.'],
  },
  {
    url: 'https://www.animal-ethics.org/', title: 'Animal Ethics',
    topics: ['groups', 'ethics'], format: 'organization', language: 'mul', area: 'global', audience: ['curious', 'activist'], depth: 'further',
    description: ['An organisation publishing material on speciesism, sentience and wild animal suffering in several languages.',
      'Un’organizzazione che pubblica materiali su specismo, senzienza e sofferenza degli animali selvatici in più lingue.',
      'Una organización que publica materiales sobre especismo, sintiencia y sufrimiento de los animales salvajes en varios idiomas.'],
  },
  {
    url: 'https://www.amazon.com/Strategic-Action-Animals-Organizing-Liberation/dp/1590561368/', title: 'Strategic Action for Animals',
    topics: ['strategy'], format: 'book', language: en, area: 'global', audience: ['activist'], depth: 'further',
    description: ['Melanie Joy’s handbook on movement building and organising for animal liberation.',
      'Il manuale di Melanie Joy sulla costruzione del movimento e l’organizzazione per la liberazione animale.',
      'El manual de Melanie Joy sobre construcción de movimiento y organización por la liberación animal.'],
  },
  {
    url: 'https://www.amazon.com/Change-Heart-Psychology-Spreading-Social-ebook/dp/B07BTGLNJF/', title: 'Change of Heart',
    topics: ['strategy'], format: 'book', language: en, area: 'global', audience: ['activist'], depth: 'further',
    description: ['Nick Cooney applies psychology research to advocacy for social change.',
      'Nick Cooney applica la ricerca psicologica all’impegno per il cambiamento sociale.',
      'Nick Cooney aplica la investigación psicológica al activismo por el cambio social.'],
  },
  {
    url: 'https://www.amazon.com/Longest-Struggle-Animal-Advocacy-Pythagoras/dp/1590561066/', title: 'The Longest Struggle',
    topics: ['strategy'], subtopics: ['history'], format: 'book', language: en, area: 'global', audience: ['activist'], depth: 'further',
    description: ['Norm Phelps traces the history of animal advocacy from Pythagoras to the present-day movement.',
      'Norm Phelps ripercorre la storia della difesa degli animali da Pitagora al movimento contemporaneo.',
      'Norm Phelps recorre la historia de la defensa de los animales desde Pitágoras hasta el movimiento actual.'],
  },
  {
    url: 'https://earthlinged.org/', title: 'Earthling Ed',
    topics: ['voices'], format: 'profile', language: en, area: 'global', audience: ['curious', 'activist'], depth: 'intro',
    description: ['Ed Winters, an educator and author who explains the case for veganism in talks, debates and books.',
      'Ed Winters, educatore e autore che spiega le ragioni del veganismo in conferenze, dibattiti e libri.',
      'Ed Winters, educador y autor que explica los argumentos del veganismo en charlas, debates y libros.'],
  },
  {
    url: 'https://www.christophersebastian.info/', title: 'Christopher Sebastian',
    topics: ['voices', 'justice'], tags: ['race'], format: 'profile', language: en, area: 'global', audience: ['activist'], depth: 'further',
    description: ['A writer and speaker on the connections between racism and speciesism.',
      'Scrittore e relatore sui legami tra razzismo e specismo.',
      'Escritor y conferenciante sobre los vínculos entre racismo y especismo.'],
  },
  {
    url: 'https://www.vegansociety.com/news/blog/self-care-vegan-activist', title: 'Self-care as an activist',
    topics: ['wellbeing'], format: 'article', language: en, area: 'global', audience: ['activist'], depth: 'intro',
    description: ['The Vegan Society on looking after yourself so that your activism can last.',
      'La Vegan Society su come prendersi cura di sé perché l’attivismo possa durare.',
      'La Vegan Society sobre cómo cuidarse para que el activismo pueda durar.'],
  },
  {
    url: 'https://www.amazon.com/Trauma-Stewardship-Everyday-Caring-Others/dp/157675944X/', title: 'Trauma Stewardship',
    topics: ['wellbeing'], format: 'book', language: en, area: 'global', audience: ['activist'], depth: 'further',
    description: ['Laura van Dernoot Lipsky’s guide for people who are regularly exposed to others’ suffering.',
      'La guida di Laura van Dernoot Lipsky per chi è esposto regolarmente alla sofferenza altrui.',
      'La guía de Laura van Dernoot Lipsky para quienes están expuestos con frecuencia al sufrimiento ajeno.'],
  },
  {
    url: 'https://animaladvocacycareers.org/job-board/', title: 'Animal Advocacy Careers job board',
    topics: ['work'], subtopics: ['jobs'], format: 'opportunity', language: en, area: 'global', audience: ['activist'], depth: 'intro',
    description: ['Paid and volunteer roles in animal advocacy organisations around the world.',
      'Ruoli retribuiti e volontari nelle organizzazioni per gli animali di tutto il mondo.',
      'Puestos remunerados y voluntarios en organizaciones por los animales de todo el mundo.'],
  },
  {
    url: 'https://thepollinationproject.org/gaap/', title: 'The Pollination Project',
    topics: ['work'], subtopics: ['grants'], format: 'opportunity', language: en, area: 'global', audience: ['activist'], depth: 'intro',
    description: ['Small grants for grassroots projects, including animal advocacy.',
      'Piccoli finanziamenti per progetti dal basso, compresi quelli per gli animali.',
      'Pequeñas subvenciones para proyectos de base, incluidos los de defensa animal.'],
  },

  // Community
  {
    url: 'https://www.reddit.com/r/AskVegans/', title: 'r/AskVegans',
    topics: ['online', 'objections'], format: 'community', language: en, area: 'global', audience: ['curious'], depth: 'intro',
    description: ['A forum where anyone can ask vegans questions.',
      'Un forum in cui chiunque può fare domande a persone vegane.',
      'Un foro donde cualquiera puede hacer preguntas a personas veganas.'],
  },
  {
    url: 'https://www.reddit.com/r/vegan/', title: 'r/vegan',
    topics: ['online'], format: 'community', language: en, area: 'global', audience: ['new'], depth: 'intro',
    description: ['A forum for discussion and mutual support around veganism.',
      'Un forum di discussione e supporto reciproco sul veganismo.',
      'Un foro de conversación y apoyo mutuo sobre veganismo.'],
  },
  {
    url: 'https://veganism.social/about', title: 'Veganism Social',
    topics: ['online'], format: 'community', language: en, area: 'global', audience: ['new', 'activist'], depth: 'intro',
    description: ['A vegan server on Mastodon, part of the decentralised social network known as the fediverse.',
      'Un server vegan su Mastodon, parte del social network decentralizzato chiamato fediverso.',
      'Un servidor vegano en Mastodon, parte de la red social descentralizada conocida como fediverso.'],
  },
  {
    url: 'http://www.blackvegansrock.com/', title: 'Black Vegans Rock',
    topics: ['identity'], tags: ['race'], format: 'community', language: en, area: 'US', audience: ['new'], depth: 'intro',
    description: ['A platform that highlights Black vegans and their work.',
      'Una piattaforma che dà visibilità a persone vegane nere e al loro lavoro.',
      'Una plataforma que da visibilidad a personas veganas negras y a su trabajo.'],
  },
  {
    url: 'https://veggiemijas.com/', title: 'Veggie Mijas',
    topics: ['identity'], tags: ['race'], format: 'community', language: en, area: 'US', audience: ['new'], depth: 'intro',
    description: ['A collective for people of colour, centred on women and non-binary people, who eat plant-based.',
      'Un collettivo di persone razzializzate, soprattutto donne e persone non binarie, che si nutrono a base vegetale.',
      'Un colectivo de personas racializadas, sobre todo mujeres y personas no binarias, que se alimentan a base de plantas.'],
  },
  {
    url: 'https://www.reddit.com/r/Transgendervegan/', title: 'r/Transgendervegan',
    topics: ['identity'], tags: ['lgbtq'], format: 'community', language: en, area: 'global', audience: ['new'], depth: 'intro',
    description: ['A forum for trans and gender-diverse vegans.',
      'Un forum per persone vegane trans e di genere non conforme.',
      'Un foro para personas veganas trans y de género diverso.'],
  },
  {
    url: 'https://plantbasednews.org/', title: 'Plant Based News',
    topics: ['news'], format: 'article', language: en, area: 'GB', audience: ['new', 'activist'], depth: 'intro',
    description: ['News, interviews and features about veganism and animal rights.',
      'Notizie, interviste e approfondimenti su veganismo e diritti animali.',
      'Noticias, entrevistas y reportajes sobre veganismo y derechos animales.'],
  },
  {
    url: 'https://sentientism.info/resources/podcasts', title: 'Sentientism podcast',
    topics: ['news', 'ethics'], format: 'podcast', language: en, area: 'global', audience: ['curious', 'activist'], depth: 'further',
    description: ['Long-form conversations about evidence, reason and compassion for all sentient beings.',
      'Lunghe conversazioni su evidenze, ragione e compassione per tutti gli esseri senzienti.',
      'Conversaciones extensas sobre evidencia, razón y compasión por todos los seres sintientes.'],
  },
]

const pickIndex = new Map(picks.map((pick, rank) => [resourceIdentity(pick.url)!, { pick, rank }]))

export const findPick = (url: string) => pickIndex.get(resourceIdentity(url) ?? '')

/** Three-step guided paths. Each step references a pick or a direct resource by URL. */
export const guidedPaths: Record<LibraryPath, readonly { url: string; step: Localized }[]> = {
  understand: [
    { url: 'https://www.youtube.com/watch?v=Z3u7hXpOm58', step: ['Hear the argument', 'Ascolta le ragioni', 'Escucha los argumentos'] },
    { url: 'https://www.amazon.com/Love-Dogs-Pigs-Wear-Cows/dp/1573245054/', step: ['Understand the habit', 'Capisci l’abitudine', 'Entiende el hábito'] },
    { url: 'https://www.amazon.com/Introduction-Animal-Rights-Your-Child-ebook/dp/B00511N2X0/', step: ['Go deeper', 'Approfondisci', 'Profundiza'] },
  ],
  act: [
    { url: 'https://veganbootcamp.org/', step: ['Start', 'Comincia', 'Empieza'] },
    { url: 'https://veganhealth.org/', step: ['Eat well', 'Mangia bene', 'Come bien'] },
    { url: 'https://www.vegansociety.com/lifestyle/recipes', step: ['Cook', 'Cucina', 'Cocina'] },
  ],
  defend: [
    { url: 'https://5minutes5vegans.org/en', step: ['Learn to talk about it', 'Impara a parlarne', 'Aprende a hablar de ello'] },
    { url: 'https://animalrightsmap.org/', step: ['Find a group', 'Trova un gruppo', 'Encuentra un grupo'] },
    { url: 'https://www.vegansociety.com/news/blog/self-care-vegan-activist', step: ['Look after yourself', 'Prenditi cura di te', 'Cuídate'] },
  ],
  connect: [
    { url: 'https://www.reddit.com/r/AskVegans/', step: ['Ask questions', 'Fai domande', 'Haz preguntas'] },
    { url: 'https://www.meetup.com/topics/vegan/', step: ['Meet people nearby', 'Incontra persone vicino a te', 'Conoce gente cerca'] },
    { url: 'https://veganism.social/about', step: ['Join a conversation online', 'Partecipa a una conversazione online', 'Únete a una conversación en línea'] },
  ],
}
