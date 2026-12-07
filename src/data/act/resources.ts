import type { Localized } from '../../types'
import type { ActCategory } from '../actGuide'

export const resourceTypes = ['directory', 'tool', 'guide', 'certification', 'support', 'scientific-reference'] as const
export const regions = ['europe', 'north-america', 'central-america', 'south-america', 'asia', 'africa', 'middle-east', 'oceania'] as const
export type Region = typeof regions[number]
export const countryRegions: Record<string, Region> = {
  AR: 'south-america', AU: 'oceania', BR: 'south-america', CA: 'north-america',
  CL: 'south-america', CO: 'south-america', CR: 'central-america', DE: 'europe',
  ES: 'europe', GB: 'europe', IN: 'asia', IT: 'europe', JP: 'asia', MX: 'north-america',
  NZ: 'oceania', US: 'north-america', ZA: 'africa', AE: 'middle-east',
}

export interface ExternalResource {
  id: string
  name: string
  url: string
  categories: readonly (ActCategory | 'start' | 'certifications')[]
  tags?: Localized
  languages: readonly string[]
  countries?: readonly string[]
  languageLinks?: Readonly<Record<string, string>>
  joinLabel?: Localized
  countryLinks?: Readonly<Record<string, string>>
  regions?: readonly Region[]
  worldwide?: boolean
  resourceType: typeof resourceTypes[number]
  ethicalAlignment: 'animal-rights' | 'vegan' | 'plant-based' | 'animal-welfare' | 'neutral'
  access: 'free' | 'freemium' | 'paid'
  status: 'verified' | 'needs-review' | 'unavailable'
  lastVerified: string
  description: Localized
  useCase: Localized
  limitations: Localized
  sources?: readonly string[]
}

// The live directory lists only reviewed entries. HTTP checks never update this date.
const reviewed = (resource: Omit<ExternalResource, 'status' | 'lastVerified'>): ExternalResource =>
  ({ ...resource, status: 'verified', lastVerified: '2026-12-07' })

export const externalResources = [
  reviewed({
    id: 'happycow', name: 'HappyCow', url: 'https://www.happycow.net/', categories: ['food', 'leisure'],
    languages: ['en'], worldwide: true, resourceType: 'directory', ethicalAlignment: 'plant-based', access: 'freemium',
    useCase: ['Find a vegan restaurant', 'Trova un ristorante vegan', 'Encuentra un restaurante vegano'],
    description: ['Search by city and filter for fully vegan venues.', 'Cerca per città e filtra i locali interamente vegan.', 'Busca por ciudad y filtra los locales totalmente veganos.'],
    limitations: ['Free web directory. Includes mixed venues and community listings. Confirm menus and hours directly.', 'Elenco web gratuito. Include locali misti e segnalazioni della comunità. Verifica menu e orari.', 'Directorio web gratuito. Incluye locales mixtos y fichas de la comunidad. Confirma la carta y los horarios.'],
    countryLinks: {
      AR: 'https://www.happycow.net/south_america/argentina/',
      CR: 'https://www.happycow.net/north_america/costa_rica/',
      JP: 'https://www.happycow.net/asia/japan/?filters=vegan',
      AE: 'https://www.happycow.net/asia/united_arab_emirates/',
    },
    sources: ['https://www.happycow.net/members/faq'],
  }),
  reviewed({
    id: 'double-check-vegan', name: 'Double Check Vegan', url: 'https://doublecheckvegan.com/', categories: ['food', 'cosmetics', 'home'],
    languages: ['en'], worldwide: true, resourceType: 'tool', ethicalAlignment: 'vegan', access: 'free',
    tags: ['E120 carmine gelatin gelatine E441 lanolin beeswax check ingredients additives glycerine', 'E120 carminio cocciniglia gelatina E441 lanolina cera d’api controlla ingredienti additivi glicerina', 'E120 carmín cochinilla gelatina E441 lanolina cera de abeja comprobar ingredientes aditivos glicerina'],
    useCase: ['Check an ingredient', 'Controlla un ingrediente', 'Comprueba un ingrediente'],
    description: ['Paste an ingredient list to flag animal-derived or potentially animal-derived ingredients.', 'Incolla una lista per individuare ingredienti di origine animale certa o possibile.', 'Pega una lista para detectar ingredientes de origen animal confirmado o posible.'],
    limitations: ['A name alone cannot establish supplier origin or processing aids. Ask the maker when unclear.', 'Il nome da solo non rivela il fornitore o i coadiuvanti. In caso di dubbio chiedi a chi lo produce.', 'El nombre por sí solo no aclara el origen ni los coadyuvantes. Ante la duda, pregunta al fabricante.'],
  }),
  reviewed({
    id: 'vegan-fashion', name: 'Vegan Fashion Repository', url: 'https://veganfashionrepository.com/vegan-fashion-brands/', categories: ['clothing'],
    languages: ['en'], worldwide: true, resourceType: 'directory', ethicalAlignment: 'vegan', access: 'free',
    tags: ['vegan shoes boots sneakers footwear clothing brands', 'scarpe stivali calzature abbigliamento marchi', 'zapatos botas calzado ropa marcas'],
    useCase: ['Find fully vegan shoes and clothing brands', 'Trova marchi interamente vegan di scarpe e abbigliamento', 'Encuentra marcas totalmente veganas de calzado y ropa'],
    description: ['Browse fully vegan fashion brands by product and country.', 'Esplora marchi di moda interamente vegan per prodotto e paese.', 'Explora marcas de moda totalmente veganas por producto y país.'],
    limitations: ['Editorial directory. Confirm materials and shipping with the brand. Animal-free materials alone establish no environmental claims.', 'Elenco editoriale. Verifica materiali e spedizione con il marchio. L’assenza di materiali animali da sola non dimostra vantaggi ambientali.', 'Directorio editorial. Confirma materiales y envíos con la marca. La ausencia de materiales animales no demuestra ventajas ambientales.'],
    sources: ['https://veganfashionrepository.com/vegan-fashion-directory/the-global-vegan-fashion-map/'],
  }),
  reviewed({
    id: 'beauty-without-bunnies', name: 'PETA Beauty Without Bunnies', url: 'https://crueltyfree.peta.org/vegan-companies/', categories: ['cosmetics', 'home'],
    languages: ['en'], worldwide: true, resourceType: 'directory', ethicalAlignment: 'animal-rights', access: 'free',
    tags: ['fully vegan cosmetics makeup cruelty-free toothpaste cleaning', 'cosmetici interamente vegan trucco cruelty-free dentifricio pulizia', 'cosmética totalmente vegana maquillaje cruelty-free pasta de dientes limpieza'],
    useCase: ['Find fully vegan cosmetics companies', 'Trova aziende di cosmetici interamente vegan', 'Encuentra empresas de cosmética totalmente veganas'],
    description: ['Use the vegan companies list to find brands that meet PETA’s ingredient and testing criteria across their range.', 'Usa l’elenco delle aziende vegan per trovare marchi che rispettano i criteri PETA su ingredienti e test per tutta la gamma.', 'Usa la lista de empresas veganas para encontrar marcas que cumplen los criterios de PETA sobre ingredientes y pruebas en toda su gama.'],
    limitations: ['The testing-only list also includes companies using animal ingredients. Listings rely on written assurances.', 'L’elenco relativo ai soli test include aziende che usano ingredienti animali. Le iscrizioni si basano su impegni scritti.', 'La lista que cubre solo las pruebas incluye empresas que usan ingredientes animales. Las fichas se basan en garantías escritas.'],
    sources: ['https://crueltyfree.peta.org/faq/'],
  }),
  reviewed({
    id: 'vegan-health', name: 'Vegan Health', url: 'https://veganhealth.org/tips-for-new-vegans/', categories: ['nutrition', 'start'],
    languages: ['en'], worldwide: true, resourceType: 'scientific-reference', ethicalAlignment: 'vegan', access: 'free',
    tags: ['vitamin b12 athletes sports pregnancy childhood protein', 'vitamina b12 atleti sport gravidanza infanzia proteine', 'vitamina b12 deportistas deporte embarazo infancia proteína'],
    useCase: ['Find nutritional guidance', 'Consulta indicazioni nutrizionali', 'Consulta orientación nutricional'],
    description: ['Dietitian-led guidance with references and separate pages for life stages and sport.', 'Indicazioni a cura di dietisti, con riferimenti e pagine su fasi della vita e sport.', 'Orientación a cargo de dietistas, con referencias y páginas sobre etapas de la vida y deporte.'],
    limitations: ['Some examples use US reference intakes and products. Individual needs warrant qualified advice.', 'Alcuni esempi usano valori di riferimento e prodotti statunitensi. Per esigenze individuali rivolgiti a professionisti.', 'Algunos ejemplos usan valores de referencia y productos de EE. UU. Las necesidades individuales requieren orientación profesional.'],
    sources: ['https://veganhealth.org/life-cycle/pregnancy-infants-and-children/', 'https://veganhealth.org/sports-nutrition/'],
  }),
  reviewed({
    id: 'budget-recipes', name: 'Plant-Based on a Budget', url: 'https://plantbasedonabudget.com/recipes/', categories: ['food', 'social'],
    languages: ['en'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'plant-based', access: 'freemium',
    tags: ['affordable cheap budget vegan recipes beans lentils', 'ricette vegan economiche budget legumi lenticchie', 'recetas veganas baratas económicas presupuesto legumbres lentejas'],
    useCase: ['Cook affordable everyday meals', 'Cucina piatti economici per tutti i giorni', 'Cocina platos económicos para el día a día'],
    description: ['Find recipes based on beans, grains and other pantry staples.', 'Trova ricette con legumi, cereali e altri ingredienti di dispensa.', 'Encuentra recetas con legumbres, cereales y otros básicos de despensa.'],
    limitations: ['Recipes are free. The site has ads and paid extras. Prices and measurements reflect a US audience.', 'Le ricette sono gratuite. Il sito ha pubblicità ed extra a pagamento. Prezzi e misure sono pensati per gli Stati Uniti.', 'Las recetas son gratis. El sitio tiene anuncios y extras de pago. Los precios y medidas se orientan a EE. UU.'],
    sources: ['https://plantbasedonabudget.com/about-plant-based-on-a-budget/'],
  }),
  reviewed({
    id: 'barnivore', name: 'Barnivore', url: 'https://www.barnivore.com/', categories: ['food', 'social'],
    languages: ['en'], worldwide: true, resourceType: 'tool', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Check beer, wine or spirits', 'Controlla birra, vino o liquori', 'Comprueba cervezas, vinos o licores'],
    description: ['Look up drinks by name, including information about animal-derived processing aids.', 'Cerca bevande per nome, anche per verificare i coadiuvanti di origine animale.', 'Busca bebidas por nombre, con información sobre coadyuvantes de origen animal.'],
    limitations: ['Based on responses from producers. Formulations can vary by market and change over time.', 'Si basa sulle risposte dei produttori. Le formulazioni possono variare per mercato e cambiare nel tempo.', 'Se basa en respuestas de productores. Las fórmulas pueden variar según el mercado y cambiar con el tiempo.'],
  }),
  reviewed({
    id: 'challenge-22', name: 'Challenge 22', url: 'https://challenge22.com/', categories: ['start', 'food', 'social'],
    languages: ['en', 'es'], languageLinks: { en: 'https://challenge22.com/', es: 'https://desafio22.com/' },
    worldwide: true, resourceType: 'support', ethicalAlignment: 'vegan', access: 'free',
    tags: ['vegan mentoring mentor group dietitian help', 'mentor tutoraggio gruppo dietista aiuto', 'mentoría mentor grupo dietista ayuda'],
    useCase: ['Ask mentors and dietitians in a group', 'Fai domande a mentor e dietisti in gruppo', 'Pregunta a mentores y dietistas en grupo'],
    joinLabel: ['Join Challenge 22', 'Iscriviti a Challenge 22', 'Inscríbete en Desafío 22'],
    description: ['Free group support with experienced vegan mentors and registered dietitians. Sign up with your name and email.', 'Supporto gratuito in gruppo con mentor vegan e dietisti qualificati. Iscriviti con nome ed email.', 'Apoyo gratuito en grupo con mentores veganos y dietistas registrados. Inscríbete con tu nombre y correo.'],
    limitations: ['The form asks you to be 16 or older. Groups use Facebook or WhatsApp, depending on the edition. Dietitians give general guidance.', 'Il modulo richiede almeno 16 anni. I gruppi usano Facebook o WhatsApp secondo l’edizione. I dietisti offrono indicazioni generali.', 'El formulario pide tener 16 años o más. Los grupos usan Facebook o WhatsApp según la edición. Los dietistas dan orientación general.'],
    sources: ['https://challenge22.com/faq/'],
  }),
  reviewed({
    id: 'vegan-mentor', name: 'Vegan Outreach Mentor Program', url: 'https://veganoutreach.org/mentee-questionnaire/',
    categories: ['start', 'social'], languages: ['en'], worldwide: true, resourceType: 'support', ethicalAlignment: 'vegan', access: 'free',
    tags: ['vegan mentoring one-on-one individual peer volunteer', 'mentor tutoraggio individuale volontari', 'mentoría mentor individual voluntariado'],
    useCase: ['Ask for one-to-one vegan mentoring', 'Chiedi un tutoraggio vegan individuale', 'Pide mentoría vegana individual'],
    joinLabel: ['Request a Vegan Outreach mentor', 'Chiedi un mentor di Vegan Outreach', 'Solicita un mentor de Vegan Outreach'],
    description: ['Fill in the questionnaire to request an email introduction to a volunteer mentor for shopping, meals or social situations.', 'Compila il questionario per entrare in contatto via email con un mentor volontario per spesa, pasti o situazioni sociali.', 'Rellena el cuestionario para que te pongan en contacto por correo con un mentor voluntario para compras, comidas o situaciones sociales.'],
    limitations: ['Matches depend on volunteer availability. Mentors provide peer support. For personal medical or nutritional advice, consult a qualified professional.', 'L’abbinamento dipende dalla disponibilità dei volontari. Per indicazioni mediche o nutrizionali personali, consulta un professionista qualificato.', 'La asignación depende de la disponibilidad de voluntarios. Para orientación médica o nutricional personal, consulta a profesionales cualificados.'],
    sources: ['https://veganoutreach.org/vegan-mentorship-program/', 'https://veganoutreach.org/welcome-mentor/'],
  }),
  reviewed({
    id: 'veganuary-support', name: 'Veganuary en español', url: 'https://veganuary.com/es/inscribete/',
    categories: ['start'], languages: ['es'], regions: ['central-america', 'south-america'], countries: ['ES', 'MX'], resourceType: 'support', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Get meal ideas and support by email in Spanish', 'Ricevi idee per i pasti e supporto via email in spagnolo', 'Recibe ideas para comidas y apoyo por correo en español'],
    joinLabel: ['Sign up for Veganuary emails', 'Iscriviti alle email di Veganuary', 'Inscríbete a los correos de Veganuary'],
    description: ['The free email series offers recipes and meal planning. The Spanish-language team also answers practical questions by email.', 'La serie gratuita di email propone ricette e idee per organizzare i pasti. Il team risponde in spagnolo alle domande pratiche via email.', 'La serie gratuita por correo ofrece recetas e ideas para planificar comidas. El equipo en español también responde preguntas prácticas por correo.'],
    limitations: ['Registration involves campaign emails. This is general support without clinical advice or a dedicated mentor.', 'L’iscrizione comporta email della campagna. Il supporto è generale, senza consulenza clinica o mentor dedicato.', 'La inscripción incluye correos de la campaña. Es un apoyo general, sin asesoramiento clínico ni mentor personal.'],
    sources: ['https://veganuary.com/es/preguntas-frecuentes/'],
  }),
  reviewed({
    id: 'vegan-australia-groups', name: 'Vegan Australia', url: 'https://veganaustralia.org.au/blog/vegan-organisations-in-australia/',
    categories: ['start', 'social'], languages: ['en'], countries: ['AU'], resourceType: 'directory', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Meet other vegans in Australia', 'Incontra altre persone vegan in Australia', 'Conoce a otras personas veganas en Australia'],
    description: ['Browse Australian vegan groups by state and contact a group directly about events or meeting up.', 'Cerca gruppi vegan per stato e chiedi direttamente di eventi o incontri.', 'Busca grupos veganos por estado y contacta directamente para preguntar por encuentros o actividades.'],
    limitations: ['Free directory. Check contacts and event fees with the group. This is a community lookup, without a mentoring or clinical service.', 'Elenco gratuito. Verifica contatti e costi degli eventi con il gruppo. Serve a trovare comunità e non offre tutoraggio o consulenza sanitaria.', 'Directorio gratuito. Confirma los contactos y el coste de actividades con el grupo. Sirve para encontrar comunidades, sin mentoría ni atención sanitaria.'],
  }),
  reviewed({
    id: 'gfas', name: 'Global Federation of Animal Sanctuaries', url: 'https://sanctuaryfederation.org/find-a-sanctuary/', categories: ['leisure', 'animals'],
    languages: ['en'], worldwide: true, resourceType: 'directory', ethicalAlignment: 'animal-welfare', access: 'free',
    tags: ['animal sanctuaries rescue tourism travel', 'santuari rifugi animali turismo viaggio', 'santuarios refugios animales turismo viajes'],
    useCase: ['Look up a sanctuary’s accreditation', 'Controlla l’accreditamento di un rifugio', 'Comprueba la acreditación de un santuario'],
    description: ['Look for accredited or verified sanctuaries and compare their published care standards.', 'Cerca rifugi accreditati o verificati e confronta i criteri di cura pubblicati.', 'Busca santuarios acreditados o verificados y compara sus normas de atención publicadas.'],
    limitations: ['Coverage is uneven. Check what any visit involves and whether residents can avoid contact.', 'La copertura varia. Chiedi come si svolge la visita e se gli animali possono sottrarsi al contatto.', 'La cobertura es desigual. Comprueba en qué consiste la visita y si los residentes pueden evitar el contacto.'],
    sources: ['https://sanctuaryfederation.org/accreditation/standards/'],
  }),
  reviewed({
    id: 'japan-labels', name: 'Is it Vegan? (Japan)', url: 'https://isitveganjapan.com/the-basics/reading-food-labels/', categories: ['food', 'leisure'],
    languages: ['en'], countries: ['JP'], resourceType: 'guide', ethicalAlignment: 'vegan', access: 'free',
    tags: ['vegan food in Japan dashi Japanese label konbini', 'cibo vegan Giappone dashi giapponese etichette', 'comida vegana Japón dashi japonés etiquetas'],
    useCase: ['Read food labels in Japan', 'Leggi le etichette in Giappone', 'Lee etiquetas de alimentos en Japón'],
    description: ['English-language guide to reading Japanese packaging and spotting common animal ingredients.', 'Guida in inglese per leggere le confezioni giapponesi e individuare ingredienti animali comuni.', 'Guía en inglés para leer envases japoneses y detectar ingredientes animales habituales.'],
    limitations: ['Volunteer guide. Confirm current ingredients with the manufacturer when in doubt.', 'Guida di volontari. Se hai dubbi verifica gli ingredienti attuali con il produttore.', 'Guía de voluntariado. Si tienes dudas, confirma los ingredientes actuales con el fabricante.'],
  }),
  reviewed({
    id: 'svb', name: 'SVB Selo Vegano', url: 'https://svb.org.br/selovegano/produtos-selo-vegano/alimentos/', categories: ['food', 'certifications'],
    languages: ['pt'], countries: ['BR'], resourceType: 'certification', ethicalAlignment: 'vegan', access: 'free',
    tags: ['vegan products Brazil certified shopping', 'prodotti vegani Brasile certificati spesa', 'productos veganos Brasil certificados compra'],
    useCase: ['Find certified foods in Brazil', 'Trova alimenti certificati in Brasile', 'Encuentra alimentos certificados en Brasil'],
    description: ['Browse foods certified by the Sociedade Vegetariana Brasileira.', 'Esplora gli alimenti certificati dalla Sociedade Vegetariana Brasileira.', 'Explora los alimentos certificados por la Sociedade Vegetariana Brasileira.'],
    limitations: ['Check the exact product. The seal covers products individually and permits incidental traces.', 'Verifica il prodotto preciso. Il marchio riguarda i singoli prodotti e ammette tracce accidentali.', 'Comprueba el producto exacto. El sello se aplica a productos concretos y admite trazas accidentales.'],
    sources: ['https://sites.svb.org.br/faq-sociedade-vegetariana-brasileira/'],
  }),
  reviewed({
    id: 'te-protejo', name: 'Te Protejo', url: 'https://ongteprotejo.org/marcas-cruelty-free', categories: ['cosmetics', 'home'],
    languages: ['es'], countries: ['AR', 'BR', 'CL', 'CO', 'MX'], resourceType: 'directory', ethicalAlignment: 'animal-welfare', access: 'free',
    tags: ['vegan cosmetics beauty makeup toiletries cruelty-free household Argentina Chile Mexico', 'cosmetici trucco bellezza cruelty-free prodotti casa Argentina Cile Messico', 'cosmética cosméticos maquillaje cruelty-free higiene hogar Argentina Chile México'],
    useCase: ['Check beauty and cleaning brands in Latin America', 'Controlla marchi di cosmetici e pulizia in America Latina', 'Comprueba marcas de cosmética y limpieza en Latinoamérica'],
    description: ['Browse brands by country, category and certifier in a Spanish-language directory.', 'Cerca per paese, categoria ed ente certificatore in un elenco in spagnolo.', 'Busca marcas por país, categoría y certificadora en un directorio en español.'],
    limitations: ['Testing status is separate from vegan ingredients. A brand’s country does not establish local availability.', 'I test sono distinti dagli ingredienti vegan. Il paese del marchio non indica dove sia disponibile.', 'La situación de las pruebas es independiente de los ingredientes veganos. El país de la marca no indica dónde se vende.'],
  }),
  reviewed({
    id: 'bwc-sa', name: 'Beauty Without Cruelty South Africa', url: 'https://bwcsa.co.za/humane-guide', categories: ['cosmetics', 'home'],
    languages: ['en'], countries: ['ZA'], resourceType: 'directory', ethicalAlignment: 'animal-rights', access: 'free',
    useCase: ['Check brands in South Africa', 'Controlla i marchi in Sudafrica', 'Comprueba marcas en Sudáfrica'],
    description: ['The Humane Guide lists brands endorsed for their policy on animal testing.', 'La Humane Guide elenca i marchi approvati per la loro politica sui test animali.', 'La Humane Guide lista marcas avaladas por su política sobre pruebas en animales.'],
    limitations: ['Read the guide’s vegan indicators and confirm the exact product, especially for brands with mixed ranges.', 'Leggi le indicazioni vegan e verifica il prodotto preciso, soprattutto per marchi con gamme miste.', 'Lee los indicadores veganos y comprueba el producto exacto, sobre todo en marcas con gamas mixtas.'],
    sources: ['https://bwcsa.co.za/apply-for-endorsement'],
  }),
  reviewed({
    id: 'vegan-australia', name: 'Vegan Australia Certified', url: 'https://veganaustralia.org.au/certification/certified-products/', categories: ['food', 'cosmetics', 'home', 'certifications'],
    languages: ['en'], countries: ['AU'], resourceType: 'certification', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Find certified products in Australia', 'Trova prodotti certificati in Australia', 'Encuentra productos certificados en Australia'],
    description: ['Search Vegan Australia’s product directory by product name or category.', 'Cerca nell’elenco di Vegan Australia per nome o categoria.', 'Busca en el directorio de Vegan Australia por nombre o categoría.'],
    limitations: ['Coverage is limited to certified entries. Check the variant and the scope of the listing.', 'L’elenco include le sole voci certificate. Verifica la variante e l’ambito della voce.', 'El directorio incluye las fichas certificadas. Comprueba la variante y el alcance de la ficha.'],
    sources: ['https://veganaustralia.org.au/certification/certification-standard/'],
  }),
  reviewed({
    id: 'vegan-outreach-india', name: 'Vegan Outreach India', url: 'https://veganoutreach.org/vegan-advocacy-in-india/', categories: ['start', 'food', 'social'],
    languages: ['en', 'hi'], countries: ['IN'], resourceType: 'support', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Find practical support in India', 'Trova supporto pratico in India', 'Encuentra apoyo práctico en India'],
    description: ['Vegan Outreach offers free individual mentoring and an India-focused email or WhatsApp programme in English and Hindi.', 'Vegan Outreach offre tutoraggio individuale gratuito e un programma per l’India via email o WhatsApp, in inglese e hindi.', 'Vegan Outreach ofrece mentoría individual gratuita y un programa para India por correo o WhatsApp, en inglés e hindi.'],
    limitations: ['The programme page is in English. Participation requires signing up. The overview does not specify clinical support.', 'La pagina del programma è in inglese. Per partecipare bisogna iscriversi. La presentazione non indica un servizio clinico.', 'La página del programa está en inglés. Para participar hay que inscribirse. La presentación no indica atención clínica.'],
  }),
  reviewed({
    id: 'vegan-trademark', name: 'The Vegan Society Vegan Trademark', url: 'https://www.vegansociety.com/resources/lifestyle/shopping/trademark-search', categories: ['food', 'cosmetics', 'home', 'certifications'],
    languages: ['en'], worldwide: true, resourceType: 'certification', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Look up a product registered with The Vegan Society', 'Cerca un prodotto registrato da The Vegan Society', 'Busca un producto registrado por The Vegan Society'],
    description: ['Search for registered products and brands in the Vegan Trademark directory.', 'Cerca prodotti e marchi registrati nell’elenco Vegan Trademark.', 'Busca productos y marcas registrados en el directorio Vegan Trademark.'],
    limitations: ['Registration is product-specific. Confirm the exact item and check local availability.', 'La registrazione è per prodotto. Controlla l’articolo esatto e la disponibilità locale.', 'El registro se aplica al producto. Confirma el artículo exacto y su disponibilidad local.'],
    sources: ['https://www.vegansociety.com/trademark/vegan-trademark-standards'],
  }),
  reviewed({
    id: 'vegan-action', name: 'Vegan Action Certified Vegan', url: 'https://vegan.org/certified-products', categories: ['food', 'cosmetics', 'home', 'certifications'],
    languages: ['en'], countries: ['US', 'CA', 'AU', 'NZ'], resourceType: 'certification', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Look up products with the Certified Vegan seal', 'Cerca prodotti con il marchio Certified Vegan', 'Busca productos con el sello Certified Vegan'],
    description: ['Browse certified items by brand or product type.', 'Esplora gli articoli certificati per marchio o tipo.', 'Explora los artículos certificados por marca o tipo.'],
    limitations: ['Listings apply to individual products from eligible companies. Retail availability varies.', 'Le voci riguardano singoli prodotti di aziende ammesse. La disponibilità varia.', 'Las fichas se refieren a productos concretos de empresas admitidas. La disponibilidad varía.'],
    sources: ['https://vegan.org/certification/certification-process'],
  }),
  reviewed({
    id: 'leaping-bunny-us', name: 'Leaping Bunny (US & Canada)', url: 'https://www.leapingbunny.org/Web/Shopping-Guide/Brands.aspx', categories: ['cosmetics', 'home', 'certifications'],
    languages: ['en'], countries: ['US', 'CA'], resourceType: 'directory', ethicalAlignment: 'animal-welfare', access: 'free',
    useCase: ['Check a brand’s animal-testing approval', 'Controlla l’approvazione sui test di un marchio', 'Consulta la aprobación de una marca sobre pruebas en animales'],
    description: ['Search the North American shopping guide for approved beauty and household brands.', 'Cerca marchi di cosmetici e pulizia approvati nella guida nordamericana.', 'Busca marcas de cosmética y limpieza aprobadas en la guía norteamericana.'],
    limitations: ['Testing criteria use a fixed cut-off date. Check vegan ingredients separately.', 'I criteri sui test usano una data limite fissa. Verifica gli ingredienti vegan separatamente.', 'Los criterios de pruebas usan una fecha de corte fija. Comprueba por separado los ingredientes veganos.'],
    sources: ['https://www.leapingbunny.org/Web/content/standard.aspx'],
  }),
  reviewed({
    id: 'cfi', name: 'Cruelty Free International', url: 'https://www.crueltyfreeinternational.org/approved-brands/', categories: ['cosmetics', 'home', 'certifications'],
    languages: ['en'], worldwide: true, resourceType: 'directory', ethicalAlignment: 'animal-welfare', access: 'free',
    useCase: ['Check international testing approvals', 'Verifica le approvazioni internazionali sui test', 'Comprueba aprobaciones internacionales sobre pruebas'],
    description: ['Look up beauty and household brands in the international approval programme.', 'Cerca marchi di cosmetici e pulizia nel programma internazionale di approvazione.', 'Busca marcas de cosmética y limpieza en el programa internacional de aprobación.'],
    limitations: ['Approval relates to animal testing. Check whether a product or range uses animal ingredients.', 'L’approvazione riguarda i test. Verifica se il prodotto o la gamma usa ingredienti animali.', 'La aprobación se refiere a las pruebas. Comprueba si el producto o la gama usa ingredientes animales.'],
    sources: ['https://www.crueltyfreeinternational.org/for-brands/our-approval-programme/'],
  }),
  reviewed({
    id: 'nhs-vegan-diet', name: 'NHS – The vegan diet', url: 'https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/', categories: ['nutrition'],
    languages: ['en'], countries: ['GB'], resourceType: 'scientific-reference', ethicalAlignment: 'neutral', access: 'free',
    useCase: ['Check essentials for a balanced vegan diet', 'Controlla gli elementi essenziali di un’alimentazione vegan', 'Consulta lo esencial para una alimentación vegana equilibrada'],
    description: ['UK public health advice on food groups, fortification and nutrients.', 'Indicazioni sanitarie britanniche su gruppi alimentari, fortificazione e nutrienti.', 'Orientación sanitaria británica sobre grupos de alimentos, fortificación y nutrientes.'],
    limitations: ['Fortified products and supplement advice reflect UK practice.', 'Gli alimenti fortificati e le indicazioni sugli integratori riflettono la prassi britannica.', 'Los productos enriquecidos y los consejos sobre suplementos reflejan la práctica británica.'],
  }),
  reviewed({
    id: 'aifa', name: 'AIFA – Banca dati farmaci', url: 'https://medicinali.aifa.gov.it/', categories: ['medicine'],
    languages: ['it'], countries: ['IT'], resourceType: 'tool', ethicalAlignment: 'neutral', access: 'free',
    useCase: ['Look up a medication marketed in Italy', 'Cerca un farmaco in commercio in Italia', 'Busca un medicamento comercializado en Italia'],
    description: ['Find official product information and excipients by name.', 'Cerca per nome le informazioni ufficiali e gli eccipienti.', 'Busca por nombre la ficha oficial y los excipientes.'],
    limitations: ['Leaflets may omit the origin of excipients. Ask a pharmacist or prescriber before changing treatment.', 'I foglietti possono omettere l’origine degli eccipienti. Chiedi a farmacista o medico prima di modificare la cura.', 'El prospecto puede omitir el origen de los excipientes. Consulta en farmacia o con quien prescribe antes de cambiar el tratamiento.'],
  }),
  reviewed({
    id: 'cima', name: 'AEMPS – CIMA', url: 'https://cima.aemps.es/cima/publico/home.html', categories: ['medicine'],
    languages: ['es'], countries: ['ES'], resourceType: 'tool', ethicalAlignment: 'neutral', access: 'free',
    useCase: ['Look up a medication marketed in Spain', 'Cerca un farmaco in commercio in Spagna', 'Busca un medicamento comercializado en España'],
    description: ['Search Spanish medicines and open their official product information.', 'Cerca i farmaci spagnoli e consulta le informazioni ufficiali.', 'Busca medicamentos en España y abre su ficha oficial.'],
    limitations: ['Check the exact strength and form. Discuss manufacturer information and alternatives with a clinician or pharmacist.', 'Verifica dosaggio e forma esatti. Parla con medico o farmacista di dati del produttore e alternative.', 'Comprueba la dosis y la presentación exactas. Habla con profesionales sanitarios o de farmacia sobre alternativas y datos del fabricante.'],
  }),
  reviewed({
    id: 'b12-guide', name: 'The Vegan Society – Vitamin B12', url: 'https://www.vegansociety.com/resources/nutrition-and-health/nutrients/vitamin-b12',
    categories: ['nutrition'], languages: ['en'], worldwide: true, resourceType: 'scientific-reference', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Choose a reliable B12 routine', 'Scegli una routine affidabile per la B12', 'Elige una rutina fiable de B12'],
    description: ['Compare guidance on supplements and fortified foods, with examples of how to meet intake regularly.', 'Confronta indicazioni su integratori e alimenti fortificati per assumere B12 regolarmente.', 'Compara pautas sobre suplementos y alimentos enriquecidos para tomar B12 de forma regular.'],
    limitations: ['General prevention guidance. Seek clinical advice if you suspect deficiency or have absorption problems.', 'Indicazioni generali per la prevenzione. Chiedi un parere clinico per sospette carenze o problemi di assorbimento.', 'Pautas generales de prevención. Busca orientación clínica si sospechas una carencia o problemas de absorción.'],
  }),
  reviewed({
    id: 'dge', name: 'DGE – Vegane Ernährung', url: 'https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/',
    categories: ['nutrition'], languages: ['de'], countries: ['DE'], resourceType: 'scientific-reference', ethicalAlignment: 'neutral', access: 'free',
    useCase: ['Read German nutrition guidance', 'Consulta le indicazioni nutrizionali tedesche', 'Consulta la orientación nutricional alemana'],
    description: ['The German Nutrition Society explains its position and the evidence for different life stages.', 'La società tedesca di nutrizione spiega la propria posizione e le evidenze per diverse fasi della vita.', 'La sociedad alemana de nutrición explica su posición y la evidencia en distintas etapas de la vida.'],
    limitations: ['German guidance and food context. The evidence varies by life stage.', 'Indicazioni e contesto alimentare tedeschi. Le evidenze variano secondo la fase della vita.', 'Pautas y contexto alimentario alemanes. La evidencia varía según la etapa de la vida.'],
  }),
  reviewed({
    id: 'open-sanctuary', name: 'The Open Sanctuary Project', url: 'https://opensanctuary.org/all-species/',
    categories: ['animals'], languages: ['en'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'animal-rights', access: 'free',
    useCase: ['Find species-specific sanctuary care guides', 'Trova guide di cura per specie nei rifugi', 'Encuentra guías de cuidados en santuarios por especie'],
    description: ['Browse resources on housing, enrichment and daily care for rescued animals.', 'Consulta risorse su spazi, arricchimento e cure quotidiane degli animali salvati.', 'Consulta recursos sobre alojamiento, enriquecimiento y cuidados diarios de animales rescatados.'],
    limitations: ['Some articles have translations. Tailor care with a qualified local veterinarian.', 'Alcuni articoli sono tradotti. Adatta le cure con un veterinario qualificato della zona.', 'Algunos artículos tienen traducciones. Adapta los cuidados con profesionales veterinarios locales.'],
    sources: ['https://opensanctuary.org/'],
  }),
  reviewed({
    id: 'peta-insects', name: 'PETA – Humane bug prevention', url: 'https://www.peta.org/lifestyle/humane-home/humane-bug-prevention/',
    categories: ['pests'], languages: ['en'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'animal-rights', access: 'free',
    useCase: ['Prevent common insect conflicts indoors', 'Previeni i conflitti con gli insetti in casa', 'Prevén conflictos habituales con insectos en casa'],
    description: ['Focus on practical prevention such as removing food sources and sealing entry points.', 'Dai priorità alla prevenzione pratica, per esempio rimuovendo fonti di cibo e chiudendo gli accessi.', 'Prioriza la prevención práctica, como retirar fuentes de comida y cerrar los accesos.'],
    limitations: ['Household tips. For stinging species, heavy infestations or disease risks, consult qualified local help.', 'Consigli domestici. Per specie che pungono, infestazioni importanti o rischi di malattie, chiedi aiuto qualificato sul posto.', 'Consejos domésticos. Para especies que pican, infestaciones graves o riesgos de enfermedad, busca ayuda especializada local.'],
  }),
  reviewed({
    id: 'veganuary-es', name: 'Veganuary en español', url: 'https://veganuary.com/es/recetas/', categories: ['food', 'social', 'start'],
    languages: ['es'], regions: ['south-america', 'central-america'], countries: ['MX', 'ES'], resourceType: 'guide', ethicalAlignment: 'vegan', access: 'free',
    tags: ['Latinoamérica recetas económicas guiso', 'Latinoamérica ricette economiche', 'Latinoamérica recetas económicas guiso'],
    useCase: ['Find recipes and meal ideas in Spanish', 'Trova ricette e idee per i pasti in spagnolo', 'Encuentra recetas e ideas para comidas en español'],
    description: ['Browse the Spanish recipe collection for everyday meals and gatherings.', 'Esplora la raccolta in spagnolo per pasti quotidiani e in compagnia.', 'Explora el recetario en español para comidas del día a día y reuniones.'],
    limitations: ['Ingredient names vary across countries. The month-long campaign is a support format for getting started.', 'I nomi degli ingredienti variano per paese. La campagna mensile è una forma di sostegno per cominciare.', 'Los nombres de los ingredientes varían por país. La campaña de un mes es un formato de apoyo para empezar.'],
    sources: ['https://veganuary.com/es/guia-de-comidas/empezar/'],
  }),
  reviewed({
    id: 'uve-alternatives', name: 'Unión Vegetariana Española', url: 'https://unionvegetariana.org/alternativas-vegetales-a-los-alimentos-de-origen-animal/',
    categories: ['start', 'food'], languages: ['es'], countries: ['ES'], resourceType: 'guide', ethicalAlignment: 'plant-based', access: 'free',
    useCase: ['Find alternatives for familiar foods in Spain', 'Trova alternative per gli alimenti di tutti i giorni in Spagna', 'Encuentra sustitutos para alimentos habituales en España'],
    description: ['A Spanish guide to plant alternatives for eggs, dairy and meat.', 'Una guida spagnola alle alternative vegetali a uova, latticini e carne.', 'Guía en español de alternativas vegetales a huevos, lácteos y carne.'],
    limitations: ['UVE serves vegetarian and vegan readers. Use the plant alternatives article and check the exact product locally.', 'UVE si rivolge a vegetariani e vegan. Usa l’articolo sulle alternative vegetali e verifica il prodotto preciso nel tuo paese.', 'La UVE se dirige a personas vegetarianas y veganas. Usa el artículo sobre alternativas vegetales y verifica el producto exacto en tu zona.'],
  }),
  reviewed({
    id: 'vegolosi', name: 'Vegolosi', url: 'https://www.vegolosi.it/ricette-vegane/italiane-tradizionali/', categories: ['food', 'social'],
    languages: ['it'], countries: ['IT'], resourceType: 'guide', ethicalAlignment: 'plant-based', access: 'freemium',
    useCase: ['Cook traditional Italian dishes', 'Cucina piatti della tradizione italiana', 'Cocina platos tradicionales italianos'],
    description: ['Find traditional Italian recipes prepared with plant ingredients.', 'Trova ricette tradizionali italiane a base di ingredienti vegetali.', 'Encuentra recetas tradicionales italianas con ingredientes vegetales.'],
    limitations: ['Web recipes are free. Books and magazine subscriptions cost extra.', 'Le ricette online sono gratuite. Libri e abbonamenti alla rivista sono a pagamento.', 'Las recetas web son gratis. Los libros y las suscripciones a la revista son de pago.'],
  }),
  reviewed({
    id: 'vegan-richa', name: 'Vegan Richa', url: 'https://www.veganricha.com/category/indian-vegan-recipes/', categories: ['food', 'social'],
    languages: ['en'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'vegan', access: 'freemium',
    useCase: ['Cook Indian vegan recipes', 'Cucina ricette indiane vegan', 'Cocina recetas indias veganas'],
    description: ['Browse recipes for dal, curries, breads and everyday meals.', 'Esplora ricette di dal, curry, pane e piatti quotidiani.', 'Explora recetas de dal, curris, panes y platos cotidianos.'],
    limitations: ['Most web recipes are free. The site has ads and sells cookbooks.', 'Quasi tutte le ricette web sono gratuite. Il sito ha pubblicità e vende libri.', 'La mayoría de recetas web son gratis. El sitio tiene anuncios y vende libros.'],
  }),
  reviewed({
    id: 'afrovegan', name: 'Afro-Vegan Society', url: 'https://www.afrovegansociety.org/post/black-eyed-pea-collard-greens-stew', categories: ['food', 'social'],
    languages: ['en'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Cook an affordable meal with black-eyed peas', 'Cucina un piatto economico con fagioli dall’occhio', 'Cocina un plato económico con frijoles de ojo negro'],
    description: ['A Vegan Value Meal recipe using accessible staples and rooted in Black food traditions.', 'Una ricetta della serie Vegan Value Meal con ingredienti comuni e radici nelle tradizioni culinarie nere.', 'Una receta de Vegan Value Meal con básicos accesibles y raíces en tradiciones culinarias negras.'],
    limitations: ['The series uses US measurements and prices. Substitute locally available greens if needed.', 'La serie usa misure e prezzi statunitensi. Sostituisci le verdure con quelle disponibili localmente.', 'La serie usa medidas y precios de EE. UU. Si hace falta, usa verduras de hoja disponibles en tu zona.'],
  }),
  reviewed({
    id: 'mena-recipes', name: 'Middle East Vegan Society', url: 'https://www.middleeastvegansociety.org/blog/17-naturally-middle-eastern-vegan-recipes-to-savor-and-share', categories: ['food', 'social'],
    languages: ['en'], regions: ['middle-east'], resourceType: 'guide', ethicalAlignment: 'vegan', access: 'free',
    useCase: ['Find Middle Eastern dishes made with plants', 'Trova piatti vegetali mediorientali', 'Encuentra platos vegetales de Oriente Medio'],
    description: ['Explore dishes from across the region, from lentils and rice to dips and salads.', 'Esplora piatti della regione, da lenticchie e riso a salse e insalate.', 'Explora platos de la región, desde lentejas y arroz hasta cremas y ensaladas.'],
    limitations: ['The guide links out to recipes. Ingredients in restaurant or family versions may differ.', 'La guida rimanda a ricette esterne. Gli ingredienti nelle versioni di ristoranti o famiglie possono variare.', 'La guía enlaza a recetas externas. Las versiones de restaurantes o de cada familia pueden variar.'],
  }),
  reviewed({
    id: 'faada', name: 'FAADA – Turismo Responsable', url: 'https://turismo-responsable.com/en/s40-animal-viewing', categories: ['leisure'],
    languages: ['en', 'es'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'animal-welfare', access: 'free',
    tags: ['wildlife tourism travel ethical animal friendly excursions', 'turismo responsabile fauna escursioni animali', 'turismo responsable fauna excursiones animales'],
    useCase: ['Plan outings that respect wildlife', 'Organizza uscite rispettose della fauna selvatica', 'Planifica salidas que respeten a la fauna silvestre'],
    description: ['Review questions about wildlife observation before booking an activity.', 'Leggi le indicazioni sull’osservazione della fauna prima di prenotare.', 'Consulta las pautas sobre observación de fauna antes de reservar.'],
    limitations: ['Use the observation guidance. Evaluate each operator’s practices, including baiting, approaching and captive encounters.', 'Usa le indicazioni per l’osservazione. Valuta ogni operatore per esche, avvicinamenti e incontri con animali in cattività.', 'Usa las pautas de observación. Evalúa cada operador, incluidas las prácticas de atraer con comida, acercarse y ofrecer encuentros con animales cautivos.'],
    sources: ['https://turismo-responsable.com/'],
  }),
  reviewed({
    id: 'wsava', name: 'WSAVA Global Nutrition Guidelines', url: 'https://wsava.org/Global-Guidelines/Global-Nutrition-Guidelines/', categories: ['animals'],
    languages: ['en'], worldwide: true, resourceType: 'scientific-reference', ethicalAlignment: 'neutral', access: 'free',
    useCase: ['Prepare questions for a veterinary appointment', 'Prepara le domande per una visita veterinaria', 'Prepara preguntas para una consulta veterinaria'],
    description: ['Veterinary tools for assessing the nutrition of dogs and cats. Some handouts have translations.', 'Strumenti veterinari per valutare l’alimentazione di cani e gatti. Alcune schede sono tradotte.', 'Herramientas veterinarias para evaluar la nutrición de perros y gatos. Algunas fichas están traducidas.'],
    limitations: ['Use with your vet’s assessment of the individual animal. This is general veterinary guidance.', 'Usali insieme alla valutazione veterinaria del singolo animale. Sono indicazioni generali.', 'Úsalas junto con la evaluación veterinaria del animal concreto. Son pautas generales.'],
  }),
  reviewed({
    id: 'animal-help-now', name: 'Animal Help Now', url: 'https://www.ahnow.org/injured-wildlife', categories: ['animals', 'pests'],
    languages: ['en'], countries: ['US'], resourceType: 'tool', ethicalAlignment: 'animal-welfare', access: 'free',
    useCase: ['Find help for injured wildlife in the US', 'Trova aiuto per animali selvatici feriti negli Stati Uniti', 'Encuentra ayuda para fauna silvestre herida en EE. UU.'],
    description: ['Search for nearby wildlife emergency contacts by location.', 'Cerca i contatti più vicini per emergenze con animali selvatici.', 'Busca contactos cercanos para emergencias con fauna silvestre.'],
    limitations: ['US service. Call first so a rescuer can advise on the species and situation.', 'Servizio statunitense. Chiama prima per ricevere indicazioni sulla specie e sulla situazione.', 'Servicio estadounidense. Llama primero para recibir orientación sobre la especie y la situación.'],
  }),
  reviewed({
    id: 'humane-world', name: 'Humane World for Animals', url: 'https://www.humaneworld.org/en/resources/how-keep-wild-animals-out-your', categories: ['pests', 'animals'],
    languages: ['en'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'animal-welfare', access: 'free',
    tags: ['non-lethal pest control exclusion rodents mice traps', 'controllo infestazioni non letale prevenzione roditori topi trappole', 'control de plagas no letal prevención roedores ratones trampas'],
    useCase: ['Prevent wildlife conflicts at home', 'Previeni i conflitti con animali selvatici in casa', 'Prevén conflictos con fauna silvestre en casa'],
    description: ['Find practical ways to secure food and entry points while checking for animals already inside.', 'Scopri come mettere al sicuro il cibo e chiudere gli accessi dopo aver controllato che non ci siano animali all’interno.', 'Descubre cómo proteger la comida y cerrar accesos tras comprobar si ya hay animales dentro.'],
    limitations: ['Examples focus on North American wildlife. Get local advice on timing, species and public health.', 'Gli esempi riguardano la fauna nordamericana. Chiedi indicazioni locali su tempi, specie e salute pubblica.', 'Los ejemplos se centran en fauna norteamericana. Pide asesoramiento local sobre temporadas, especies y salud pública.'],
    sources: ['https://www.humaneworld.org/en/resources/what-do-about-wild-mice'],
  }),
  reviewed({
    id: 'cdc-ipm', name: 'CDC – Integrated Pest Management', url: 'https://www.cdc.gov/environmental-health-services/php/vector-control-resources/what-is-ipm.html', categories: ['pests'],
    languages: ['en'], countries: ['US'], resourceType: 'scientific-reference', ethicalAlignment: 'neutral', access: 'free',
    useCase: ['Identify public-health risks and prevent infestations', 'Riconosci rischi sanitari e previeni infestazioni', 'Identifica riesgos de salud pública y prevén plagas'],
    description: ['Public-health framework for monitoring conditions and preventing infestations.', 'Indicazioni di salute pubblica per monitorare le condizioni e prevenire infestazioni.', 'Marco de salud pública para vigilar las condiciones y prevenir plagas.'],
    limitations: ['The framework also allows lethal controls. Use the prevention guidance and consult local specialists when health is at risk.', 'Il metodo ammette anche interventi letali. Usa le indicazioni preventive e consulta specialisti locali in caso di rischio sanitario.', 'El marco también admite controles letales. Usa las pautas de prevención y consulta a especialistas locales ante riesgos sanitarios.'],
  }),
  reviewed({
    id: 'begin-vegan', name: 'Begin Vegan Begun', url: 'https://beginveganbegun.es/recetas-veganas/recetas-veganas-para-navidad-vegetarianas-vegetales/', categories: ['social', 'food'],
    languages: ['es'], worldwide: true, resourceType: 'guide', ethicalAlignment: 'vegan', access: 'free',
    tags: ['Christmas xmas festive celebration dinner', 'Natale feste cenone menu', 'Navidad fiestas cena menú celebración'],
    useCase: ['Plan a vegan Christmas meal', 'Organizza un pasto vegan per Natale', 'Organiza una comida vegana de Navidad'],
    description: ['Find Spanish-language ideas for a celebration menu, from starters to desserts.', 'Trova idee in spagnolo per un menu delle feste, dagli antipasti ai dolci.', 'Encuentra ideas en español para un menú festivo, desde entrantes hasta postres.'],
    limitations: ['This is a recipe collection. Check the ingredients in packaged items and substitutes.', 'È una raccolta di ricette. Verifica gli ingredienti di prodotti confezionati e sostituti.', 'Es un recetario. Comprueba los ingredientes de productos envasados y sustitutos.'],
  }),
]

export const publishedResources = externalResources.filter(resource => resource.status !== 'unavailable')
export const resourcesById = new Map(publishedResources.map(resource => [resource.id, resource]))
