// Certification schemes, summarised from their official documentation (checked 2026-12-07).
// Only criteria stated on the official pages are recorded; anything not verified is said to be not verified.
import type { ActCategory } from '../actGuide'
import type { Localized } from '../../types'

export type Certification = {
  id: string
  name: string
  owner: Localized
  /** Product-level or company/brand-level. */
  level: 'product' | 'company'
  ingredients: boolean
  testing: boolean | 'unverified'
  verification: Localized
  sectors: Localized
  region: Localized
  watch: Localized
  categories: ActCategory[]
  url: string
}

const L = (en: string, it: string, es: string): Localized => [en, it, es]

export const certificationsVerified = '2026-12-07'

export const certifications: Certification[] = [
  { id: 'vegan-trademark', name: 'Vegan Trademark', owner: L('The Vegan Society (UK charity)', 'The Vegan Society (ente benefico britannico)', 'The Vegan Society (organización benéfica británica)'),
    level: 'product', ingredients: true, testing: true,
    verification: L('Each product is checked by the Society’s team against its standards; registration is renewed periodically and requires a traceable supply chain.', 'Il team della Society verifica ogni prodotto rispetto agli standard; la registrazione si rinnova periodicamente e richiede una filiera tracciabile.', 'El equipo de la Society comprueba cada producto según sus normas; el registro se renueva periódicamente y exige una cadena de suministro trazable.'),
    sectors: L('Food and drink, cosmetics, household, clothing and many other goods', 'Alimenti e bevande, cosmetici, casa, abbigliamento e molti altri prodotti', 'Alimentación y bebidas, cosmética, hogar, ropa y muchos otros productos'),
    region: L('International', 'Internazionale', 'Internacional'),
    watch: L('Excludes animal testing by or on behalf of the company, including tests required by law in any territory. Cross-contamination must be minimised “as far as is reasonably practicable”, so it is not an allergy guarantee.', 'Esclude i test sugli animali fatti dall’azienda o per suo conto, anche quelli imposti per legge in qualsiasi paese. La contaminazione crociata va ridotta “per quanto ragionevolmente praticabile”: non è una garanzia per chi ha allergie.', 'Excluye las pruebas en animales hechas por la empresa o en su nombre, incluidas las exigidas por ley en cualquier país. La contaminación cruzada debe reducirse “en la medida de lo razonablemente posible”: no es una garantía para alergias.'),
    categories: ['food', 'cosmetics', 'home', 'clothing'], url: 'https://www.vegansociety.com/trademark/vegan-trademark-standards' },
  { id: 'v-label', name: 'V-Label', owner: L('Registered seal licensed through national partners; in Spain, Unión Vegetariana Española', 'Marchio registrato concesso tramite partner nazionali', 'Sello registrado que se concede a través de socios nacionales; en España, la Unión Vegetariana Española'),
    level: 'product', ingredients: true, testing: true,
    verification: L('Licensees accept regular audits commissioned by the licensors; products are reviewed from their documentation before a licence is issued.', 'I licenziatari accettano audit regolari commissionati dai licenzianti; i prodotti vengono esaminati sulla base della documentazione prima della licenza.', 'Los licenciatarios aceptan auditorías periódicas encargadas por los licenciantes; los productos se revisan a partir de su documentación antes de conceder la licencia.'),
    sectors: L('Food, cosmetics, cleaning products, other non-food items and restaurants', 'Alimenti, cosmetici, detergenti, altri prodotti non alimentari e ristorazione', 'Alimentación, cosmética, limpieza, otros productos no alimentarios y restauración'),
    region: L('International, strongest in Europe', 'Internazionale, molto diffuso in Europa', 'Internacional, muy extendido en Europa'),
    watch: L('The same seal exists in a vegan and a vegetarian version: read the word under the V. The vegetarian version allows milk, eggs, honey, beeswax and lanolin. The testing restriction covers the finished product and tests conducted specifically for it, with a limited exception for products benefiting the tested species.', 'Lo stesso marchio esiste in versione vegan e vegetariana: leggi la parola sotto la V. La versione vegetariana ammette latte, uova, miele, cera d’api e lanolina. Il divieto riguarda il prodotto finito e i test condotti appositamente per esso, con un’eccezione limitata per prodotti a beneficio della specie coinvolta.', 'El mismo sello existe en versión vegana y vegetariana: lee la palabra bajo la V. La versión vegetariana admite leche, huevos, miel, cera de abeja y lanolina. La restricción cubre el producto final y las pruebas hechas específicamente para él, con una excepción limitada para productos que benefician a la especie estudiada.'),
    categories: ['food', 'cosmetics', 'home'], url: 'https://www.v-label.com/wp-content/uploads/2023/01/int-v-label-criteria-v0202-en.pdf' },
  { id: 'icea-vegan', name: 'ICEA Vegan', owner: L('ICEA, a non-profit certification body in Italy (standard developed with LAV)', 'ICEA, ente di certificazione senza scopo di lucro (standard sviluppato con LAV)', 'ICEA, organismo de certificación sin ánimo de lucro en Italia (norma desarrollada con LAV)'),
    level: 'product', ingredients: true, testing: 'unverified',
    verification: L('Technical review of every component, an on-site inspection, then annual surveillance with inspections and product sampling.', 'Esame tecnico di tutti i componenti, ispezione in azienda e sorveglianza annuale con ispezioni e campionamenti.', 'Revisión técnica de todos los componentes, inspección en la empresa y vigilancia anual con inspecciones y muestreos.'),
    sectors: L('Food, catering, cosmetics, footwear, clothing and other non-food products', 'Alimenti, ristorazione, cosmetici, calzature, abbigliamento e altri prodotti non alimentari', 'Alimentación, restauración, cosmética, calzado, ropa y otros productos no alimentarios'),
    region: L('Italy', 'Italia', 'Italia'),
    watch: L('ICEA also certifies vegetarian products, which may contain milk, eggs or honey. Check which version a logo refers to.', 'ICEA certifica anche prodotti vegetariani, che possono contenere latte, uova o miele. Controlla a quale versione si riferisce il logo.', 'ICEA también certifica productos vegetarianos, que pueden contener leche, huevos o miel. Comprueba a qué versión corresponde el logotipo.'),
    categories: ['food', 'cosmetics', 'clothing'], url: 'https://icea.bio/certificazioni/prodotti-vegetariani-e-vegani/' },
  { id: 'leaping-bunny', name: 'Leaping Bunny', owner: L('Coalition for Consumer Information on Cosmetics and partner organisations; in Italy, LAV’s “Stop ai test su animali” programme', 'Coalition for Consumer Information on Cosmetics e organizzazioni partner; in Italia il programma “Stop ai test su animali” della LAV', 'Coalition for Consumer Information on Cosmetics y organizaciones asociadas; en Italia, el programa «Stop ai test su animali» de LAV'),
    level: 'company', ingredients: false, testing: true,
    verification: L('The company sets a fixed cut-off date and runs a supplier monitoring system with written declarations from manufacturers and suppliers. It recommits every year and may be selected for an independent audit.', 'L’azienda fissa una data limite e gestisce un sistema di monitoraggio dei fornitori con dichiarazioni scritte di produttori e fornitori. Rinnova l’impegno ogni anno e può essere selezionata per un audit indipendente.', 'La empresa fija una fecha límite y mantiene un sistema de control de proveedores con declaraciones escritas de fabricantes y proveedores. Renueva el compromiso cada año y puede ser seleccionada para una auditoría independiente.'),
    sectors: L('Cosmetics, personal care and household products', 'Cosmetici, igiene personale e prodotti per la casa', 'Cosmética, higiene personal y productos del hogar'),
    region: L('International', 'Internazionale', 'Internacional'),
    watch: L('Covers animal testing only. A Leaping Bunny product can still contain beeswax, lanolin, honey or carmine.', 'Riguarda solo i test sugli animali. Un prodotto Leaping Bunny può contenere cera d’api, lanolina, miele o carminio.', 'Solo se refiere a las pruebas en animales. Un producto Leaping Bunny puede contener cera de abeja, lanolina, miel o carmín.'),
    categories: ['cosmetics', 'home'], url: 'https://www.leapingbunny.org/Web/content/standard.aspx' },
  { id: 'peta', name: 'PETA cruelty-free list', owner: L('PETA (US non-profit)', 'PETA (organizzazione statunitense)', 'PETA (organización estadounidense)'),
    level: 'company', ingredients: false, testing: true,
    verification: L('Companies submit their policy and a statement that they ban animal tests on ingredients, formulations and finished products. No independent audit is described.', 'Le aziende inviano la loro politica e una dichiarazione con cui escludono i test su ingredienti, formulazioni e prodotti finiti. Non è descritto alcun audit indipendente.', 'Las empresas envían su política y una declaración por la que prohíben las pruebas en ingredientes, formulaciones y productos acabados. No se describe ninguna auditoría independiente.'),
    sectors: L('Beauty, personal care and household care', 'Bellezza, igiene personale e prodotti per la casa', 'Belleza, higiene personal y productos del hogar'),
    region: L('International listing', 'Elenco internazionale', 'Listado internacional'),
    watch: L('The base listing reflects a written assurance about testing. PETA separately identifies brands whose full range is also vegan. Check which designation appears.', 'L’elenco di base si fonda su un impegno scritto sui test. PETA distingue i marchi con una gamma interamente vegan. Controlla quale dicitura compare.', 'La lista básica se basa en un compromiso escrito sobre las pruebas. PETA distingue las marcas cuya gama también es totalmente vegana. Comprueba qué designación aparece.'),
    categories: ['cosmetics', 'home'], url: 'https://crueltyfree.peta.org/faq' },
  { id: 'veganok', name: 'VEGANOK', owner: L('VEGANOK GLOBAL srl, Rome', 'VEGANOK GLOBAL srl, Roma', 'VEGANOK GLOBAL srl, Roma'),
    level: 'product', ingredients: true, testing: true,
    verification: L('VEGANOK reviews documentation and labels. A separate third-party check is optional and appears on the label with the name of the certifier.', 'VEGANOK verifica documentazione ed etichette. Il controllo aggiuntivo di parte terza è facoltativo e compare in etichetta con il nome dell’ente.', 'VEGANOK revisa la documentación y las etiquetas. La comprobación adicional por un tercero es opcional y se indica en la etiqueta con el nombre de la entidad.'),
    sectors: L('Food, cosmetics and detergents', 'Alimenti, cosmetici e detergenti', 'Alimentación, cosméticos y detergentes'),
    region: L('Italy, also used abroad', 'Italia, usato anche all’estero', 'Italia, también se usa en otros países'),
    watch: L('The mark applies to individual products. The testing commitment extends to the company’s products within its control, including those without the mark.', 'Il marchio vale per i singoli prodotti. L’impegno sui test si estende ai prodotti sotto il controllo dell’azienda, anche senza il marchio.', 'El sello se aplica a productos concretos. El compromiso sobre las pruebas abarca los productos bajo el control de la empresa, incluidos los que no llevan el sello.'),
    categories: ['food', 'cosmetics', 'home'], url: 'https://www.veganok.com/docs/v2-disciplinare-veganok-consultabile.pdf' },

]
