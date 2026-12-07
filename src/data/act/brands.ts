// A small, verified starting set. Each entry records what the brand's own website said on the verification date.
// Never add a brand, certification or region that has not been checked on an official page; record the page used.
import type { ActCategory } from '../actGuide'
import type { Localized } from '../../types'

export const brandScopes = ['fully-vegan', 'vegan-range', 'unconfirmed'] as const
export type BrandScope = typeof brandScopes[number]

export const scopeLabels: Record<BrandScope, Localized> = {
  'fully-vegan': ['Fully vegan brand', 'Marchio interamente vegan', 'Marca totalmente vegana'],
  'vegan-range': ['Sells vegan and non-vegan products', 'Vende prodotti vegan e non vegan', 'Vende productos veganos y no veganos'],
  unconfirmed: ['Vegan claim not confirmed', 'Dichiarazione vegan non confermata', 'Declaración vegana no confirmada'],
}

export type Brand = {
  id: string
  name: string
  categories: ActCategory[]
  products: Localized
  scope: BrandScope
  /** Short quotation from the official page, in the language it was published in. */
  claim?: { text: string; lang: 'en' | 'it' | 'es' }
  /** What the brand says about animal testing, if anything. */
  testing?: Localized
  /** Certifications the brand displays. They are reported as claims unless confirmed with the certifier. */
  certification?: Localized
  regions: Localized
  note?: Localized
  /** Page on which the claim was verified. */
  source: string
  verified: string
  certifierSource?: string
}

const L = (en: string, it: string, es: string): Localized => [en, it, es]
const checked = '2026-12-07'

export const brands: Brand[] = [
  { id: 'bio-d', name: 'Bio-D', categories: ['home'], products: L('Cleaning and laundry products', 'Detergenti e prodotti per il bucato', 'Productos de limpieza y lavado'), scope: 'fully-vegan',
    testing: L('Cruelty Free International confirms approval for its cleaning, laundry and personal care products.', 'Cruelty Free International conferma l’approvazione dei prodotti per pulizia, bucato e igiene personale.', 'Cruelty Free International confirma la aprobación de sus productos de limpieza, lavado e higiene personal.'),
    certification: L('Vegan Trademark (reported by the brand) and Leaping Bunny (confirmed by the certifier).', 'Vegan Trademark (dichiarato dal marchio) e Leaping Bunny (confermato dall’ente).', 'Vegan Trademark (declarado por la marca) y Leaping Bunny (confirmado por la entidad).'),
    regions: L('United Kingdom', 'Regno Unito', 'Reino Unido'),
    source: 'https://biod.co.uk/about-us/our-accreditations-and-partnerships/', certifierSource: 'https://www.crueltyfreeinternational.org/approved-brands/listing/bio-d/', verified: checked },
  { id: 'kvd-beauty', name: 'KVD Beauty', categories: ['cosmetics'], products: L('Make-up', 'Trucco', 'Maquillaje'), scope: 'fully-vegan',
    claim: { text: 'our makeup is and always will be 100% vegan and cruelty-free', lang: 'en' },
    testing: L('States that it has never tested and never will test on animals.', 'Dichiara di non aver mai testato e di non testare sugli animali.', 'Declara que nunca ha probado ni probará en animales.'),
    regions: L('Online shop ships to the United States', 'Il negozio online spedisce negli Stati Uniti', 'La tienda en línea envía a Estados Unidos'),
    source: 'https://kvdbeauty.com/', verified: checked },
  { id: 'inika-organic', name: 'INIKA Organic', categories: ['cosmetics'], products: L('Skincare and make-up', 'Cura della pelle e trucco', 'Cuidado de la piel y maquillaje'), scope: 'fully-vegan',
    claim: { text: 'our products are Certified Organic, Cruelty-Free and Vegan', lang: 'en' },
    testing: L('Describes its products as cruelty-free; no detailed testing policy found on the homepage.', 'Descrive i prodotti come cruelty-free; in homepage non c’è una politica dettagliata sui test.', 'Describe sus productos como cruelty-free; en la portada no hay una política detallada sobre pruebas.'),
    certification: L('Shows certification badges; the certifier is not named in the page text.', 'Mostra loghi di certificazione; il testo della pagina non nomina l’ente.', 'Muestra sellos de certificación; el texto de la página no nombra al certificador.'),
    regions: L('Australian brand with an international store selector', 'Marchio australiano con selezione del paese per il negozio', 'Marca australiana con selector de país en la tienda'),
    source: 'https://inikaorganic.com/', verified: checked },
  { id: 'pacifica', name: 'Pacifica Beauty', categories: ['cosmetics'], products: L('Skincare, hair, bath and body, make-up', 'Viso, capelli, corpo e trucco', 'Rostro, cabello, cuerpo y maquillaje'), scope: 'fully-vegan',
    claim: { text: 'Our products are always 100% vegan and cruelty-free.', lang: 'en' },
    testing: L('Describes all products as cruelty-free.', 'Descrive tutti i prodotti come cruelty-free.', 'Describe todos sus productos como cruelty-free.'),
    regions: L('United States; shipping to Canada also listed', 'Stati Uniti; indicata anche la spedizione in Canada', 'Estados Unidos; también indica envíos a Canadá'),
    source: 'https://www.pacificabeauty.com/', verified: checked },
  { id: 'nae', name: 'NAE Vegan Shoes', categories: ['clothing'], products: L('Shoes, boots, sneakers, belts and wallets', 'Scarpe, stivali, sneaker, cinture e portafogli', 'Zapatos, botas, zapatillas, cinturones y carteras'), scope: 'fully-vegan',
    claim: { text: '100% vegan desde 2008', lang: 'es' },
    regions: L('Made in Portugal; ships worldwide', 'Prodotte in Portogallo; spedizione in tutto il mondo', 'Fabricados en Portugal; envíos a todo el mundo'),
    source: 'https://nae-vegan.com/', verified: checked },
  { id: 'wills', name: 'Will’s Vegan Store', categories: ['clothing'], products: L('Shoes, outerwear, knitwear, belts and wallets', 'Scarpe, capispalla, maglieria, cinture e portafogli', 'Calzado, abrigos, punto, cinturones y carteras'), scope: 'fully-vegan',
    note: L('Presents its whole range as vegan and states that everything is made in Italy and Portugal.', 'Presenta tutta la gamma come vegan e dichiara che tutto è prodotto in Italia e Portogallo.', 'Presenta toda su gama como vegana y declara que todo se fabrica en Italia y Portugal.'),
    regions: L('UK, EU, German and US online shops', 'Negozi online per Regno Unito, UE, Germania e Stati Uniti', 'Tiendas en línea para Reino Unido, UE, Alemania y Estados Unidos'),
    source: 'https://wills-vegan-store.com/', verified: checked },
  { id: 'violife', name: 'Violife', categories: ['food'], products: L('Plant-based cheese alternatives', 'Alternative vegetali al formaggio', 'Alternativas vegetales al queso'), scope: 'fully-vegan',
    claim: { text: 'Somos 100% veganos', lang: 'es' },
    regions: L('Sold in supermarkets in many countries; the site has a store locator', 'Venduto nei supermercati di molti paesi; il sito ha un cerca negozi', 'Se vende en supermercados de muchos países; la web tiene un buscador de tiendas'),
    note: L('The website footer credits Flora Food Group.', 'Il piè di pagina del sito cita Flora Food Group.', 'El pie de la web menciona a Flora Food Group.'),
    source: 'https://www.violife.com/', verified: checked },

  { id: 'elf', name: 'e.l.f. Cosmetics', categories: ['cosmetics'], products: L('Make-up and skincare', 'Trucco e cura della pelle', 'Maquillaje y cuidado de la piel'), scope: 'fully-vegan',
    testing: L('The brand says its cosmetics are never tested on animals.', 'Il marchio dichiara di non testare i cosmetici sugli animali.', 'La marca declara que nunca prueba sus cosméticos en animales.'),
    certification: L('Leaping Bunny (reported by the brand).', 'Leaping Bunny (dichiarato dal marchio).', 'Leaping Bunny (declarado por la marca).'),
    regions: L('United States; check the local storefront elsewhere', 'Stati Uniti; altrove verifica lo store locale', 'Estados Unidos; en otros países consulta la tienda local'),
    source: 'https://www.elfcosmetics.com/pages/about-us', verified: checked },
  { id: 'urtekram', name: 'Urtekram Beauty', categories: ['cosmetics'], products: L('Hair, body, face and dental care', 'Capelli, corpo, viso e igiene orale', 'Cabello, cuerpo, rostro e higiene dental'), scope: 'fully-vegan',
    certification: L('The brand cites The Vegan Society for its beauty products and COSMOS Organic for organic certification.', 'Il marchio cita The Vegan Society per i cosmetici e COSMOS Organic per la certificazione biologica.', 'La marca cita a The Vegan Society para sus cosméticos y a COSMOS Organic para la certificación ecológica.'),
    regions: L('Denmark, Sweden, Finland, Norway and Germany', 'Danimarca, Svezia, Finlandia, Norvegia e Germania', 'Dinamarca, Suecia, Finlandia, Noruega y Alemania'),
    source: 'https://www.urtekrambeauty.com/about/sustainability/certifications/', verified: checked },
  { id: 'veja', name: 'Veja', categories: ['clothing'], products: L('Sneakers and sandals', 'Sneaker e sandali', 'Zapatillas y sandalias'), scope: 'vegan-range',
    note: L('Has a dedicated vegan section, and also sells leather sneakers.', 'Ha una sezione dedicata ai modelli vegan e vende anche sneaker in pelle.', 'Tiene una sección vegana y también vende zapatillas de cuero.'),
    regions: L('Made in Brazil and Portugal; online shop with country selector', 'Prodotte in Brasile e Portogallo; negozio online con scelta del paese', 'Fabricadas en Brasil y Portugal; tienda en línea con selector de país'),
    source: 'https://www.veja-store.com/en_de/vegan', verified: checked },
  { id: 'matt-and-nat', name: 'Matt & Nat', categories: ['clothing'], products: L('Bags, wallets, belts and footwear', 'Borse, portafogli, cinture e scarpe', 'Bolsos, carteras, cinturones y calzado'), scope: 'unconfirmed',
    note: L('Labels individual products as vegan; no statement covering the whole range was found.', 'Indica come vegan i singoli prodotti; non è stata trovata una dichiarazione per l’intera gamma.', 'Indica como veganos productos concretos; no se encontró una declaración para toda la gama.'),
    regions: L('Canada, US, UK, Australia and Europe shops', 'Negozi per Canada, Stati Uniti, Regno Unito, Australia ed Europa', 'Tiendas para Canadá, EE. UU., Reino Unido, Australia y Europa'),
    source: 'https://uk.mattandnat.com/pages/our-materials', verified: checked },
  { id: 'garden-gourmet', name: 'Garden Gourmet', categories: ['food'], products: L('Meat alternatives', 'Alternative alla carne', 'Alternativas a la carne'), scope: 'vegan-range',
    note: L('The product range is split into vegan and vegetarian items; vegetarian ones can contain egg or milk.', 'La gamma è divisa tra prodotti vegan e vegetariani; quelli vegetariani possono contenere uova o latte.', 'La gama se divide en productos veganos y vegetarianos; los vegetarianos pueden contener huevo o leche.'),
    regions: L('Sold in supermarkets in many European countries', 'Venduto nei supermercati di molti paesi europei', 'Se vende en supermercados de muchos países europeos'),
    source: 'https://www.gardengourmet.com/products', verified: checked },

  { id: 'alpro', name: 'Alpro', categories: ['food'], products: L('Plant drinks, yoghurt alternatives and desserts', 'Bevande vegetali, alternative allo yogurt e dessert', 'Bebidas vegetales, alternativas al yogur y postres'), scope: 'unconfirmed',
    claim: { text: 'Alpro 100% vegetales', lang: 'es' },
    note: L('Describes itself as 100% plant-based. “Plant-based” is not a vegan claim: it does not cover processing aids, vitamin sources or testing.', 'Si definisce 100% vegetale. “Vegetale” non è una dichiarazione vegan: non riguarda coadiuvanti, fonti delle vitamine o test.', 'Se define 100 % vegetal. “Vegetal” no es una declaración vegana: no abarca coadyuvantes, origen de las vitaminas ni pruebas.'),
    regions: L('Sold in supermarkets across Europe', 'Venduto nei supermercati in tutta Europa', 'Se vende en supermercados de toda Europa'),
    source: 'https://www.alpro.com/es/sobre-alpro', verified: checked },
  { id: 'heura', name: 'Heura', categories: ['food'], products: L('Meat alternatives', 'Alternative alla carne', 'Alternativas a la carne'), scope: 'unconfirmed',
    claim: { text: 'Mediterranean plant-based meat', lang: 'en' },
    note: L('Uses “plant-based” rather than “vegan” on the pages checked.', 'Nelle pagine verificate usa “plant-based” anziché “vegan”.', 'En las páginas revisadas usa “plant-based” en lugar de “vegano”.'),
    regions: L('Spanish brand; store locator and online shop', 'Marchio spagnolo; cerca negozi e negozio online', 'Marca española; buscador de tiendas y tienda en línea'),
    source: 'https://www.heurafoods.com/', verified: checked },
  { id: 'save-the-duck', name: 'Save The Duck', categories: ['clothing'], products: L('Padded jackets, parkas and accessories', 'Piumini, parka e accessori', 'Plumíferos, parkas y accesorios'), scope: 'unconfirmed',
    claim: { text: 'calore 100% animal-free dei nostri parka', lang: 'it' },
    note: L('“Animal-free” refers to the padding of its parkas; no statement covering every product as vegan was found.', '“Animal-free” si riferisce all’imbottitura dei parka; non è stata trovata una dichiarazione vegan per tutti i prodotti.', '“Animal-free” se refiere al relleno de sus parkas; no se encontró una declaración vegana para todos los productos.'),
    regions: L('Italian brand; online shop for about 30 countries', 'Marchio italiano; negozio online per circa 30 paesi', 'Marca italiana; tienda en línea para unos 30 países'),
    source: 'https://www.savetheduck.com/', verified: checked },
  { id: 'vegetarian-shoes', name: 'Vegetarian Shoes', categories: ['clothing'], products: L('Footwear, belts and bags', 'Scarpe, cinture e borse', 'Calzado, cinturones y bolsos'), scope: 'unconfirmed',
    note: L('The site is headed “vegan footwear” but also calls the company “vegan-friendly” and resells other brands. Check each product’s materials.', 'Il sito si presenta come “vegan footwear” ma definisce l’azienda “vegan-friendly” e rivende altri marchi. Controlla i materiali di ogni prodotto.', 'La web se presenta como “vegan footwear”, pero llama a la empresa “vegan-friendly” y revende otras marcas. Revisa los materiales de cada producto.'),
    regions: L('UK shop with international shipping', 'Negozio britannico con spedizioni internazionali', 'Tienda británica con envíos internacionales'),
    source: 'https://www.vegetarian-shoes.co.uk/', verified: checked },
]
