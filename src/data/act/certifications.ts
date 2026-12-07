import type { Localized } from '../../types'

type TestingScope = 'controlled' | 'varies' | 'suppliers' | 'material' | 'cutoff' | 'since2009' | 'manufacturer' | 'fiveYears'
type Verification = 'documents' | 'audits' | 'written' | 'monitoring' | 'inspections'
type Certification = {
  id: string
  name: string
  url: string
  /** Official directory: the registry entry in src/data/act/resources.ts when one exists, so its URL lives in one place. */
  resource?: string
  directory?: string
  verification: Verification
  summary: Localized
  animalIngredients: boolean
  scope: 'product' | 'company' | 'both'
  testing: TestingScope
}

export const certificationsVerified = '2026-12-07'

export const certifications: Certification[] = [
  {
    id: 'vegan-trademark', name: 'The Vegan Society Vegan Trademark',
    animalIngredients: false, scope: 'product', testing: 'controlled', verification: 'documents',
    url: 'https://www.vegansociety.com/trademark/vegan-trademark-standards',
    resource: 'vegan-trademark',
    summary: [
      'International product registration, renewed yearly. The certifier checks ingredients and production with suppliers. Animal derivatives and tests initiated by, on behalf of or under the control of the applicant are excluded. Mixed brands and incidental cross-contact are possible.',
      'Registrazione internazionale del prodotto, rinnovata ogni anno. L’ente verifica ingredienti e produzione con i fornitori. Esclude derivati animali e test decisi, commissionati o controllati dal richiedente. Sono possibili marchi con gamme miste e contaminazioni accidentali.',
      'Registro internacional por producto, renovado cada año. La entidad comprueba ingredientes y fabricación con los proveedores. Excluye derivados animales y pruebas iniciadas, encargadas o controladas por el solicitante. Puede haber marcas con gamas mixtas y contacto cruzado accidental.',
    ],
  },
  {
    id: 'v-label', name: 'V-Label Vegan',
    animalIngredients: false, scope: 'product', testing: 'varies', verification: 'audits',
    url: 'https://www.v-label.com/wp-content/uploads/2026/09/int-v-label-criteria-v0203-en.pdf',
    directory: 'https://www.v-label.com/general-information/licensed-products/',
    summary: [
      'International product licence with separate vegan and vegetarian marks. The vegan criteria exclude animal ingredients and processing aids, and provide for regular audits. The current international criteria document does not specify a testing ban. Check the local licensee for any testing requirements.',
      'Licenza internazionale per prodotto, con marchi distinti vegan e vegetariano. I criteri vegan escludono ingredienti e coadiuvanti animali e prevedono audit periodici. Il documento internazionale attuale non specifica un divieto di test. Verifica eventuali requisiti presso il licenziatario locale.',
      'Licencia internacional por producto con sellos vegano y vegetariano separados. Los criterios veganos excluyen ingredientes y coadyuvantes animales y prevén auditorías periódicas. El documento internacional vigente no especifica una prohibición de pruebas. Consulta los requisitos de pruebas con la entidad local.',
    ],
  },
  {
    id: 'peta', name: 'PETA Global Animal Test-Free',
    animalIngredients: true, scope: 'company', testing: 'suppliers', verification: 'written',
    url: 'https://crueltyfree.peta.org/faq/',
    directory: 'https://crueltyfree.peta.org/',
    summary: [
      'International beauty and household listing for companies or brands that give written assurances against animal testing, including by suppliers. Animal-derived ingredients are permitted under this designation. PETA describes documentary checks.',
      'Elenco internazionale di aziende o marchi di cosmetici e prodotti per la casa con garanzie scritte contro i test sugli animali, anche da parte dei fornitori. Questa qualifica ammette ingredienti animali. PETA descrive verifiche documentali.',
      'Listado internacional de empresas o marcas de cosmética y hogar que dan garantías escritas contra las pruebas en animales, incluidas las de proveedores. Esta distinción permite ingredientes animales. PETA describe comprobaciones documentales.',
    ],
  },
  {
    id: 'peta-vegan', name: 'PETA Global Animal Test-Free and Vegan',
    animalIngredients: false, scope: 'company', testing: 'suppliers', verification: 'written',
    url: 'https://crueltyfree.peta.org/faq/',
    resource: 'beauty-without-bunnies',
    summary: [
      'The international Beauty Without Bunnies designation with written assurances on animal testing and no animal ingredients across the listed company or brand’s range. Check which brand is listed in a group with several brands.',
      'Qualifica internazionale Beauty Without Bunnies con garanzie scritte sui test e sull’assenza di ingredienti animali in tutta la gamma dell’azienda o del marchio indicato. Nei gruppi con più marchi verifica quale è in elenco.',
      'Distinción internacional de Beauty Without Bunnies con garantías escritas sobre pruebas y ausencia de ingredientes animales en toda la gama de la empresa o marca listada. En un grupo con varias marcas, comprueba cuál figura.',
    ],
  },
  {
    id: 'peta-fashion', name: 'PETA-Approved Vegan',
    animalIngredients: false, scope: 'both', testing: 'material', verification: 'written',
    url: 'https://petaapprovedvegan.peta.org/faqs/',
    directory: 'https://petaapprovedvegan.peta.org/search-peta-approved-vegan/',
    summary: [
      'International animal-free material mark for fashion and other goods. PETA reviews questionnaires and supplier assurances. Licences can cover named products or a fully vegan company. Use the directory’s “100% Vegan Company” filter. The mark is a materials claim.',
      'Marchio internazionale sui materiali senza derivati animali per moda e altri beni. PETA esamina questionari e garanzie dei fornitori. La licenza può riguardare singoli prodotti o un’azienda interamente vegan. Usa il filtro “100% Vegan Company”. Il marchio riguarda i materiali.',
      'Sello internacional de materiales sin derivados animales para moda y otros bienes. PETA revisa cuestionarios y garantías de proveedores. La licencia puede cubrir productos concretos o una empresa totalmente vegana. Usa el filtro «100% Vegan Company». El sello se refiere a materiales.',
    ],
  },
  {
    id: 'leaping-bunny', name: 'Leaping Bunny',
    animalIngredients: true, scope: 'company', testing: 'cutoff', verification: 'monitoring',
    url: 'https://www.leapingbunny.org/Web/content/standard.aspx',
    resource: 'leaping-bunny-us',
    summary: [
      'The US and Canadian company-level programme uses a fixed testing cut-off, supplier monitoring and possible audits. Animal ingredients are allowed. Cruelty Free International operates a separate international approval programme with monitoring and independent audits.',
      'Il programma per aziende di Stati Uniti e Canada usa una data limite per i test, il monitoraggio dei fornitori e possibili audit. Ammette ingredienti animali. Cruelty Free International gestisce un programma internazionale distinto con monitoraggio e audit indipendenti.',
      'El programa para empresas de EE. UU. y Canadá usa una fecha de corte para pruebas, control de proveedores y posibles auditorías. Admite ingredientes animales. Cruelty Free International opera otro programa internacional con control y auditorías independientes.',
    ],
  },
  {
    id: 'vegan-action', name: 'Vegan Action Certified Vegan',
    animalIngredients: false, scope: 'product', testing: 'since2009', verification: 'documents',
    url: 'https://vegan.org/certification/certification-process',
    resource: 'vegan-action',
    summary: [
      'Product certification for eligible companies in the US and its territories, Canada, Australia and New Zealand. Vegan Action checks ingredient and supplier documents, rules out animal inputs and applies testing restrictions, requiring supplier documentation of no ingredient testing since 2009.',
      'Certificazione per prodotto per aziende ammesse negli Stati Uniti e territori, Canada, Australia e Nuova Zelanda. Vegan Action verifica documenti di ingredienti e fornitori, esclude sostanze animali e limita i test, richiedendo documenti dei fornitori che attestino l’assenza di test sugli ingredienti dal 2009.',
      'Certificación por producto para empresas aptas de EE. UU. y sus territorios, Canadá, Australia y Nueva Zelanda. Vegan Action comprueba documentación de ingredientes y proveedores, excluye insumos animales y restringe las pruebas, y exige documentación de proveedores que confirme la ausencia de pruebas de ingredientes desde 2009.',
    ],
  },
  {
    id: 'vegan-australia', name: 'Vegan Australia Certified',
    animalIngredients: false, scope: 'product', testing: 'manufacturer', verification: 'documents',
    url: 'https://veganaustralia.org.au/certification/certification-standard/',
    resource: 'vegan-australia',
    summary: [
      'Australian product and menu-item standard. It requires traceability for ambiguous ingredients, excludes animal inputs in covered production and bars testing by manufacturers and related entities. Certification is usually renewed annually. Shared facilities may be used with precautions.',
      'Norma australiana per prodotti e piatti del menu. Richiede tracciabilità per gli ingredienti ambigui, esclude sostanze animali nella produzione coperta e vieta test di produttori ed entità collegate. Il rinnovo è in genere annuale. Ammette strutture condivise con precauzioni.',
      'Norma australiana para productos y platos de menú. Exige trazabilidad de ingredientes ambiguos, excluye insumos animales en la producción cubierta y prohíbe pruebas de fabricantes y entidades vinculadas. Suele renovarse cada año. Permite instalaciones compartidas con precauciones.',
    ],
  },
  {
    id: 'svb', name: 'SVB Selo Vegano',
    animalIngredients: false, scope: 'product', testing: 'fiveYears', verification: 'documents',
    url: 'https://sites.svb.org.br/faq-sociedade-vegetariana-brasileira/',
    resource: 'svb',
    summary: [
      'Brazilian product certification for food and other goods. SVB reviews ingredients and production, excludes animal inputs and checks testing by manufacturers and suppliers, with a minimum five-year testing window. Incidental traces and mixed companies are possible.',
      'Certificazione brasiliana per alimenti e altri prodotti. SVB esamina ingredienti e produzione, esclude sostanze animali e verifica i test di produttori e fornitori, con periodo minimo di cinque anni. Sono possibili tracce accidentali e aziende con gamme miste.',
      'Certificación brasileña por producto para alimentos y otros bienes. SVB revisa ingredientes y fabricación, excluye insumos animales y comprueba las pruebas de fabricantes y proveedores, con un plazo mínimo de cinco años. Puede haber trazas accidentales y gamas mixtas.',
    ],
  },
  {
    id: 'veganok', name: 'VEGANOK',
    animalIngredients: false, scope: 'product', testing: 'controlled', verification: 'documents',
    url: 'https://www.veganok.com/docs/v2-disciplinare-veganok-consultabile.pdf',
    summary: [
      'Italy-based product mark. The programme checks documents and labels for animal inputs and requires a testing commitment within the applicant’s control. Separate third-party verification is optional. Look for the named third-party certifier on the label.',
      'Marchio per prodotto con sede in Italia. Il programma controlla documenti ed etichette per i derivati animali e richiede un impegno sui test entro il controllo del richiedente. La verifica separata di parte terza è facoltativa. Cerca in etichetta il nome di tale ente.',
      'Sello por producto con sede en Italia. El programa revisa documentos y etiquetas para excluir insumos animales y exige un compromiso sobre pruebas dentro del control del solicitante. La verificación adicional por terceros es opcional. Busca el nombre del tercero en la etiqueta.',
    ],
  },
  {
    id: 'icea-vegan', name: 'ICEA Vegan',
    animalIngredients: false, scope: 'product', testing: 'varies', verification: 'inspections',
    url: 'https://icea.bio/certificazioni/prodotti-vegetariani-e-vegani/',
    summary: [
      'Italy-based product certification with separate vegan and vegetarian criteria. The vegan scheme excludes animal components. ICEA reviews composition and uses site inspections and surveillance. Verify any applicable animal-testing requirements with the certifier.',
      'Certificazione italiana per prodotto con criteri distinti vegan e vegetariano. Lo schema vegan esclude i componenti animali. ICEA esamina la composizione e usa ispezioni e sorveglianza. Verifica eventuali requisiti sui test con l’ente.',
      'Certificación italiana por producto con criterios veganos y vegetarianos separados. El esquema vegano excluye componentes animales. ICEA revisa la composición y hace inspecciones y seguimiento. Consulta los requisitos de pruebas que sean aplicables.',
    ],
  },
]
