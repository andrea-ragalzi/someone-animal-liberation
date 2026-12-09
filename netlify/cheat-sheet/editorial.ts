// Someone's editorial layer over the synced workbook. It is applied every time the catalog is served, so the
// daily import can add, remove or retitle entries without ever overwriting a local classification, correction,
// translation or hold. Rules were written against the real catalog (December 2026). A new entry that matches no
// specific rule still gets the defaults for its workbook category, so nothing disappears, and
// `npx tsx scripts/review-cheat-sheet.ts` lists such entries for review.
import type { CatalogCategory, CatalogSource } from '../../src/data/cheatSheet'
import type { Audience, Depth, Format, LibraryResource, Note, Subtopic, Tag, Topic } from '../../src/data/library'
import { findPick } from '../../src/data/libraryPicks'
import { normalizeSearch } from '../../src/lib/core'
import { resourceIdentity } from '../../src/lib/urls'
import type { Localized } from '../../src/types'

export type RawResource = {
  title: string
  /** Navigable destination after verified redirects. */
  url: string
  /** URL as it appears in the workbook. */
  sourceUrl?: string
  category: CatalogCategory
  language: string
  area: string
  description?: Localized
  evidence?: LibraryResource['evidence']
  checkedAt?: string
  reviewed?: boolean
  source?: CatalogSource
}

export type HoldReason = 'off-topic' | 'scope' | 'homepage' | 'unauthorized-copy' | 'not-vegan' | 'diet' | 'duplicate'

type Patch = Partial<Pick<LibraryResource, 'topics' | 'subtopics' | 'tags' | 'format' | 'audience' | 'depth' | 'notes' | 'language' | 'area' | 'title'>>
type Rule = [RegExp, Patch]

const curious: Audience[] = ['curious']
const newcomers: Audience[] = ['new']
const activists: Audience[] = ['activist']
const families: Audience[] = ['families']

// Workbook category → defaults. Categories the importer can produce but the current workbook doesn't use are
// mapped too, so future sections land somewhere sensible.
const defaults: Record<CatalogCategory, { topics: Topic[]; format: Format; audience: Audience[]; depth: Depth; subtopics?: Subtopic[] }> = {
  books: { topics: ['ethics'], format: 'book', audience: ['curious', 'new'], depth: 'further' },
  films: { topics: ['exploitation'], format: 'film', audience: curious, depth: 'intro' },
  ethics: { topics: ['ethics'], format: 'video', audience: curious, depth: 'intro' },
  articles: { topics: ['news'], format: 'article', audience: newcomers, depth: 'intro' },
  studies: { topics: ['environment'], format: 'study', audience: activists, depth: 'academic' },
  food: { topics: ['starting'], format: 'article', audience: ['curious', 'new'], depth: 'intro' },
  nutrition: { topics: ['nutrition'], format: 'article', audience: newcomers, depth: 'intro' },
  recipes: { topics: ['cooking'], format: 'article', audience: newcomers, depth: 'intro' },
  clothing: { topics: ['products'], subtopics: ['clothing'], format: 'shop', audience: newcomers, depth: 'intro' },
  cosmetics: { topics: ['products'], subtopics: ['cosmetics'], format: 'shop', audience: newcomers, depth: 'intro' },
  apps: { topics: ['products'], format: 'app', audience: newcomers, depth: 'intro' },
  travel: { topics: ['eating-out'], format: 'article', audience: newcomers, depth: 'intro' },
  ingredients: { topics: ['products'], format: 'article', audience: newcomers, depth: 'intro' },
  community: { topics: ['online'], format: 'community', audience: newcomers, depth: 'intro' },
  events: { topics: ['local'], format: 'directory', audience: newcomers, depth: 'intro' },
  local: { topics: ['local'], format: 'opportunity', audience: activists, depth: 'intro' },
  organizations: { topics: ['groups'], format: 'organization', audience: activists, depth: 'intro' },
  sanctuaries: { topics: ['animal-lives'], subtopics: ['sanctuaries'], format: 'organization', audience: curious, depth: 'intro' },
  volunteering: { topics: ['groups'], format: 'opportunity', audience: activists, depth: 'intro' },
  training: { topics: ['outreach'], format: 'course', audience: activists, depth: 'further' },
  materials: { topics: ['outreach'], format: 'article', audience: activists, depth: 'intro' },
  funding: { topics: ['work'], subtopics: ['grants'], format: 'opportunity', audience: activists, depth: 'intro' },
  jobs: { topics: ['work'], subtopics: ['jobs'], format: 'opportunity', audience: activists, depth: 'intro' },
  support: { topics: ['wellbeing'], format: 'article', audience: activists, depth: 'intro' },
}

const titleFixes: Record<string, string> = {
  'How Tto Argue with a Meat Eater (And Win Every Time)': 'How to Argue With a Meat Eater (And Win Every Time)',
  'Christopher Sebestian': 'Christopher Sebastian',
  'Center for Effective Vegan Adocacy': 'Center for Effective Vegan Advocacy',
  'The Humane Leauge': 'The Humane League jobs',
  'How Civil Resitance Works': 'Why Civil Resistance Works',
  'Animals and Women: Feminist Therotical Explorations': 'Animals and Women: Feminist Theoretical Explorations',
  'Bleating Hearts': 'Bleating Hearts: The Hidden World of Animal Suffering',
  'Farm Sanctuary': 'Farm Sanctuary: Changing Hearts and Minds About Animals and Food',
  "The Animal Activist's Handbook": 'The Animal Activist’s Handbook: Maximizing Our Positive Impact in Today’s World',
  'Why We Love Dogs, Eat Pigs, and Wear Cows:An Introduction to Carnism': 'Why We Love Dogs, Eat Pigs, and Wear Cows',
  'Veg News': 'VegNews', Vegnews: 'VegNews', 'Vegan Society': 'The Vegan Society',
}

// Titles that need the URL to tell apart, because the workbook reuses one name for different resources.
const titleByIdentity: Record<string, string> = {
  'veganuary.com/blog': 'Veganuary blog',
  'veganuary.com/get-involved/workplace-challenge': 'Veganuary Workplace Challenge',
  'vegansociety.com/get-involved/volunteering-vegan-society': 'Volunteer with The Vegan Society',
  'beyondanimal.com/job/list': 'Beyond Animal job board',
  'joinhive.substack.com/p/december-edition-of-impact': 'Hive newsletter',
  'vegnews.com/news': 'VegNews', 'vegnews.com/staffjobs': 'VegNews jobs',
}

// Not published. Each hold names its reason so the review script can report it.
const holds: [RegExp, HoldReason][] = [
  // General gardening, farming, consumer or lifestyle forums that aren't about animals.
  [/^r\/(?:Agriculture|Canning|Composting|Gardening|FarmersMarkets?|CSA|Fermentation|Foraging|GardenWild|GuerrillaGardening|Mycology|Permaculture|SuburbanFarming|UrbanFarming|Frugal|Cooperatives|EffectiveAltruism|Environment|Sustainability|ZeroWaste|AntiConsumption|Ethics|WholeFoods|Ecoevents|FoodSovereignty|Raw|AnimalWelfare|ShittyVeganFoodPorn|VegansGoneWild|Casomorphine)$/i, 'off-topic'],
  [/^(?:Fantastic Fungi|Watermark|The World According to Monsanto)$/i, 'off-topic'],
  // Diets for companion animals are covered, with veterinary caveats, in Someone's own companions chapter.
  [/^r\/VeganDogs$|^Dr\. Andrew Knight introduces/i, 'scope'],
  [/^r\/Vegan1[25]00isPlenty$|^Skinny Bitch$/i, 'diet'],
  [/^Supreme Master TV$/i, 'off-topic'],
  // Uses wool and silk, so it isn't a vegan brand.
  [/^Stella McCartney$/i, 'not-vegan'],
]
const heldHosts: [RegExp, HoldReason][] = [
  [/^(?:www\.)?scribd\.com$/i, 'unauthorized-copy'],
]
const heldHomepages = /^(?:archive\.org|nutritionfacts\.org)$/

const bookRules: Rule[] = [
  [/^(?:Benji Bean|Charlotte|Cows Are Vegetarians|Dave Loves Chickens|Do Animals Have Feelings|Goosie|Harmony on the Farm|Hope:A Pig|Hubert the Pudge|Lena of Vegitopia|Linus the Vegetarian|Minny|My Mom Eats Tofu|Not a Nugget|Sometimes It's Turkey|Steven the Vegan|That’s Why We Don’t Eat|The Chicken Gave|Turkey Trouble|Twas the Night|V Is for Vegan|We're Vegan|The Adventures of Vivian Sharpe|A Home for Henny|A Boy, A Chicken|Our Animal Neighbors|Do Unto Animals|Our farm|Who Cares About Animal Rights|Vegan Is Love)/i,
    { topics: ['stories'], subtopics: ['children'], audience: families, depth: 'intro' }],
  [/^(?:Kind$|The Awareness|The Chain \(The Kinship|When Vegans \(Almost\))/i, { topics: ['stories'], tags: ['fiction'], audience: curious }],
  [/^(?:Striking at the Roots|The Animal Activist[’']s Handbook|Motivational Methods|Powerful Vegan Messages)/i, { topics: ['outreach'], audience: activists }],
  [/^(?:The Longest Struggle|For the Prevention of Cruelty|Ethics Into Action|Women and the Animal Rights Movement|Green is the New Red)/i,
    { topics: ['strategy'], subtopics: ['history'], audience: activists }],
  [/^(?:Mercy For Animals$|The Humane Economy)/i, { topics: ['strategy'], audience: activists, notes: ['welfare'] }],
  [/^(?:This is an Uprising|Doing Democracy|Dictatorship to Democracy|Hegemony|Change$|Why Civil Resistance|Good Strategy|Thinking in Systems|The Politics of Nonviolent|Don't think of an elephant|Swarmwise|Reinventing Organi|The Starfish and Spider|Built to Last|Scaling People|Healing Resistance|Strength to Love|Emergent Strategy|Education and Social Change|Strategic Action|Animal Impact|Changing the Game|Change of Heart|Veganomics|Growl|The Accidental Activist|Turning Points in Compassion|In Defense of Animals: The Second Wave|The Global Guide to Animal Protection)/i,
    { topics: ['strategy'], audience: activists }],
  [/^(?:Vystopia|Aftershock|Trauma Stewardship)/i, { topics: ['wellbeing', 'everyday'], audience: ['new', 'activist'] }],
  [/^(?:How to Be Vegan|Main Street Vegan|Never Too Late|Generation V|The Plant-Based Journey|Letters to a New Vegan|Living the Farm Sanctuary Life)/i,
    { topics: ['starting'], audience: newcomers, depth: 'intro' }],
  [/^(?:This Is Vegan Propaganda)/i, { topics: ['exploitation', 'objections'], audience: ['curious', 'new'], depth: 'intro' }],
  [/^(?:Living Among Meat Eaters|Always Too Much and Never Enough|Beyond Beliefs|Vegan Freak|Vegan Minded|Will Travel for Vegan Food|OBLIVIOUS|Why I Will ALWAYS)/i,
    { topics: ['everyday'], audience: newcomers, depth: 'intro' }],
  [/^(?:Eat & Run|Running, Eating, Thinking)/i, { topics: ['nutrition'], subtopics: ['fitness'], audience: newcomers }],
  [/^(?:How Not To Die|The China Study|Proteinaholic|Whole: Rethinking|Diet for a New America)/i, { topics: ['nutrition'], audience: newcomers, notes: ['health'] }],
  [/^Becoming Vegan/i, { topics: ['nutrition'], audience: newcomers }],
  [/^(?:Instead of Chicken)/i, { topics: ['cooking'], audience: newcomers }],
  [/^(?:The Sexual Politics|Neither Man nor Beast|Sister Species|Defiant Daughters|Animals and Women)/i, { topics: ['justice'], tags: ['feminism'] }],
  [/^(?:Sistah Vegan|The Dreaded Comparison|The Vegan Matrix|Aphro-ism)/i, { topics: ['justice'], tags: ['race'] }],
  [/^(?:Animal Rights\/Human Rights|Animal Oppression and Human Violence|Eternal Treblinka|The Holocaust & the Henmaid|Defining Critical Animal Studies|Circles of Compassion|This Is Hope)/i,
    { topics: ['justice'], depth: 'academic' }],
  [/^(?:Esther the Wonder Pig|My Gentle Barn|What the Animals Taught|Animal Place|Farm Sanctuary|Sanctuary: Portraits|The Lucky Ones|The Emotional Lives of Animals)/i,
    { topics: ['animal-lives'], subtopics: ['sanctuaries'], audience: curious, depth: 'intro' }],
  [/^(?:What a Fish Knows|The Inner World of Farm|Pleasurable Kingdom|Second Nature|Animal Wise|The Pig Who Sang|A Rooster’s Tale|Ninety-Five|More Than a Meal|Uncooped|Animals Matter: A Biologist|Why Animals Matter: Animal consciousness)/i,
    { topics: ['animal-lives'], subtopics: ['minds'], audience: curious }],
  [/^(?:We Animals|Cruel: Bearing)/i, { topics: ['exploitation'], audience: curious, notes: ['distressing'] }],
  [/^(?:Dominion: The Power)/i, { topics: ['exploitation', 'ethics'], subtopics: ['farming', 'faith'], tags: ['religion'] }],
  [/^(?:Every Twelve Seconds|Slaughterhouse|Prisoned Chickens|Animal factory|Farmageddon|Food, Inc|The Chain: Farm|Project animal farm|Eating Animals|Meatonomics|Mad Cowboy|The Ultimate Betrayal|The Face on Your Plate|The Modern Savage)/i,
    { topics: ['exploitation'], subtopics: ['farming'] }],
  [/^(?:Bleating Hearts)/i, { topics: ['exploitation'] }],
  [/^(?:The Sustainability Secret|Comfortably Unaware)/i, { topics: ['environment'] }],
  [/^(?:For Love of Animals|Vegetarian Judaism|The Buddha, The Vegan)/i, { topics: ['ethics'], subtopics: ['faith'], tags: ['religion'] }],
  [/^(?:How to Argue|Mind If I Order|But You Kill Ants|Meat Logic)/i, { topics: ['objections'], audience: ['curious', 'new'], depth: 'intro' }],
  [/^(?:Why We Love Dogs)/i, { topics: ['ethics'], subtopics: ['psychology'], audience: curious, depth: 'intro' }],
  [/^(?:The Oxford Handbook|Animals, Men, and Morals|A Theory of Justice for Animals|Animal Rights: Current Debates|Animal Rights and Human Obligations|Entangled Empathy|Why Animal Suffering Matters|The Case for Animal Rights|The Animal Rights Debate|Ethics and Animals: An Introduction|Animal Rights, Human Wrongs)/i,
    { topics: ['ethics'], subtopics: ['rights'], audience: activists, depth: 'academic' }],
  [/^(?:Animals Property & The Law)/i, { topics: ['ethics'], subtopics: ['rights'], tags: ['law'], audience: activists, depth: 'academic' }],
  [/^(?:Introduction to Animal Rights|Animal Rights: The Abolitionist|Animals as Persons|Empty Cages|Animal Liberation|Animal Equality|A Vegan Ethic|Eat Like You Care|Most Good, Least Harm|A Plea for the Animals|Animals and Why They Matter|Why Animals Matter:The case|Until Every Animal|With the Eyes of Love|The Bond|Thanking the Monkey|The World Peace Diet)/i,
    { topics: ['ethics'], subtopics: ['rights'] }],
]

const graphicFilms = /^(?:Dominion|Earthlings|Land of Hope and Glory|Meet Your Meat|Slaughterhouse: What|Svedectvi|Hogwood|The Animals Film|Fowl Play|A Day in the Life of a Farmed Animal|The Cove|Food for Profit|Countdown To Year Zero|Seaspiracy|Tyke Elephant Outlaw|Leviathan)\b/i

const filmRules: Rule[] = [
  [/^(?:Avatar|Bolt|Dumbo|Ferngully.*|Ferdinand|Fly Away Home|Furry Vengeance|Happy Feet.*|For the Birds|Hoot|Open Season|Princess Mononoke|Rio 2|Shark Tale|Spirit|The One And Only Ivan|Trolls|Up|Immi the Vegan)$/i,
    { topics: ['stories'], subtopics: ['children'], tags: ['fiction'], audience: families }],
  [/^(?:The Plague Dogs|Watership Down|White God|Year of the Dog|The Herd)$/i, { topics: ['stories'], tags: ['fiction'], audience: curious, notes: ['distressing'] }],
  [/^(?:Carnage)$/i, { topics: ['stories'], tags: ['fiction', 'humor'], audience: curious }],
  [/^(?:Moby Doc|Punk Rock Vegan Movie)$/i, { topics: ['stories'], audience: curious }],
  [/^(?:Bears)$/i, { topics: ['animal-lives'], audience: families }],
  [/^(?:My Octopus Teacher|Gunda|Animals: A Parallel History|Individuen)/i, { topics: ['animal-lives'], subtopics: ['minds'] }],
  [/^(?:Butenland|Turlock)/i, { topics: ['animal-lives'], subtopics: ['sanctuaries'] }],
  [/^(?:Kedi|Street Dogs of South Central|Second Chance Dogs|Give Me Shelter|The Champions)$/i, { topics: ['animal-lives'], tags: ['companions'] }],
  [/^(?:Seaspiracy|The End of the Line|Leviathan|Fillet-Oh-Fish|Sharkwater|Saving Jaws)/i, { topics: ['exploitation', 'environment'], subtopics: ['fishing'] }],
  [/^(?:Blackfish|The Cove|Long Gone Wild|Keiko|Tyke Elephant Outlaw|Sled Dogs|The Dark Hobby|Swimming to Sea|The Elephant in the Living Room)/i,
    { topics: ['exploitation'], subtopics: ['entertainment'] }],
  [/^(?:Test Subjects|Project Nim)$/i, { topics: ['exploitation'], subtopics: ['experimentation'] }],
  [/^(?:The Ivory Game|Virunga|Akashinga|Whale Wars|Watson|Sonic Sea|Minds in the Water)/i, { topics: ['exploitation'], subtopics: ['wildlife'] }],
  [/^(?:Unlocking the Cage)/i, { topics: ['ethics'], subtopics: ['rights'], tags: ['law'] }],
  [/^(?:Christspiracy|The Land of Ahimsa)/i, { topics: ['ethics'], subtopics: ['faith'], tags: ['religion'] }],
  [/^(?:Speciesism: The Movie|The Ghosts in Our Machine|Humans and Other Animals|Vegan 2020|The Marshall Plan)/i, { topics: ['ethics'] }],
  [/^(?:Vegan: Everyday Stories)/i, { topics: ['everyday'], audience: ['curious', 'new'] }],
  [/^(?:I Am an Animal|McLibel|The Animal People)/i, { topics: ['strategy'], subtopics: ['history'], audience: activists }],
  [/^(?:Cowspiracy|Eating Our Way|Endgame 2050|Global Thermostat|Meat the Future|The Need to GROW|From the Ground Up|Overheated|Vanishing of the Bees|Queen of the Sun|The Pollinators|What's For Dinner|Common Ground|Meat Me Halfway)/i,
    { topics: ['environment'] }],
  [/^(?:The Game Changers)/i, { topics: ['nutrition'], subtopics: ['fitness'], notes: ['health'] }],
  [/^(?:What The Health|Forks Over Knives|Processed People|Got the Facts on Milk|They're Trying to Kill Us)/i, { topics: ['nutrition'], notes: ['health'] }],
  [/^(?:You Are What You Eat|May I Be Frank|Poisoned|Go Further|Super Cow|Home On The Range)/i, { topics: ['nutrition'] }],
  [/^(?:New Day New Chef)/i, { topics: ['cooking'] }],
  [/^(?:Dominion|Earthlings|Land of Hope and Glory|Meet Your Meat|Slaughterhouse|Svedectvi|Hogwood|The Animals Film|Fowl Play|A Day in the Life|Baby Hers|The Last Pig|Pignorant|The Farm|The Smell of Money|The Shame of Point Reyes|Food for Profit|Countdown|Cow)\b/i,
    { topics: ['exploitation'], subtopics: ['farming'] }],
]

const communityRules: Rule[] = [
  [/^Why don't vegans buy pets/i, { topics: ['ethics'], format: 'video', tags: ['companions'], audience: curious }],
  [/^The Vegan Race Wars/i, { topics: ['justice'], format: 'article', tags: ['race'] }],
  [/^(?:AfroVegan Society|Black Vegans Rock|Sistah Vegan Project|Veggie Mijas|Grow Where You Are|r\/VeganPOC|r\/VeganAnarchistPOC)$/i, { topics: ['identity'], tags: ['race'] }],
  [/^r\/Transgendervegan$/i, { topics: ['identity'], tags: ['lgbtq'] }],
  [/^(?:r\/VeganWomen|r\/Veganfeminist)$/i, { topics: ['identity'], tags: ['feminism'] }],
  [/^r\/VeganJews$/i, { topics: ['identity'], tags: ['religion'] }],
  [/^r\/VeggieTeens$/i, { topics: ['identity'] }],
  [/^r\/ARLAW$/i, { topics: ['online', 'outreach'], tags: ['law'], audience: activists }],
  [/^(?:r\/VeganActivism|r\/Animalliberation|r\/AnimalRights|r\/ARActivism|r\/VeganRights|r\/StopSpeciesism|r\/EAAnimalAdvocacy|r\/BanFactoryFarming|r\/FactoryFarms|r\/AnimalIndustry|r\/VeganLobby|Hive)$/i,
    { topics: ['online', 'outreach'], audience: activists }],
  [/^(?:r\/DebateAVegan|r\/AskVegans)$/i, { topics: ['online', 'objections'], audience: ['curious', 'new'] }],
  [/^(?:r\/BudgetVeggie|r\/EatCheapandVegan)$/i, { topics: ['online', 'cooking'], tags: ['budget'] }],
  [/^(?:r\/VeganRecipes|r\/VeganFoodPorn|r\/VeganBaking|r\/DrunkVegans|r\/Vegancheesemaking|r\/VeganMealPrep|r\/MeatlessMealPrep|r\/VeganPizza|r\/VeganGifRecipes|r\/Veganize|r\/Vegrecipes|r\/Nicecream|r\/VeganFood|Vegan Recipe Community|r\/GlutenfreeVegan|r\/RawVegan)$/i,
    { topics: ['online', 'cooking'] }],
  [/^(?:r\/VeganFitness|r\/VeganAthletes|r\/VeganRunners|Vegan Running Club)$/i, { topics: ['online', 'nutrition'], subtopics: ['fitness'], tags: ['fitness'] }],
  [/^(?:r\/ForksOverKnives|r\/NutritionFacts|r\/WFPB|r\/PlantBasedDiet|r\/Plantbased|r\/WholefoodsPlantbased|r\/VeganKeto|r\/VeganDoctors|r\/VeganScience)$/i, { topics: ['online', 'nutrition'] }],
  [/^r\/PlantBased4ThePlanet$/i, { topics: ['online', 'environment'] }],
  [/^(?:r\/VeganFashion|r\/VeganFashionAdvice|r\/VeganBeauty|r\/VeganSoap|r\/Veganexchange)$/i, { topics: ['online', 'products'] }],
  [/^(?:r\/VeganMentor|r\/Veganuary)$/i, { topics: ['online', 'starting'] }],
  [/^(?:r\/VeganParenting|r\/VegFamily|r\/VeganSchools)$/i, { topics: ['online', 'everyday'], tags: ['parenting'] }],
  [/^(?:r\/VeganChill|r\/Vegproblems|r\/Vegan_irl|r\/Ethical_Living|r\/ZeroWasteVegans|r\/VeganHomesteading|r\/Veganic)$/i, { topics: ['online', 'everyday'] }],
  [/^(?:r\/VeganDating|r\/VeganR4R|Vegan Dating|Vegan Profile)$/i, { topics: ['online'], tags: ['dating'] }],
  [/^(?:r\/Veghumor|r\/VeganHumor|r\/Vegmeme|r\/LateStageCarnism)$/i, { topics: ['online'], tags: ['humor'] }],
  [/^(?:r\/Likeus|r\/AnimalIntelligence|r\/Veganaww)$/i, { topics: ['online', 'animal-lives'] }],
  [/^r\/Animal_Sanctuary$/i, { topics: ['online', 'animal-lives'], subtopics: ['sanctuaries'] }],
  [/^r\/Vegan_Travel$/i, { topics: ['online', 'eating-out'] }],
  [/^r\/VeganJobs$/i, { topics: ['online', 'work'], subtopics: ['jobs'] }],
  [/^r\/FoodNotBombs$/i, { topics: ['online', 'groups'], audience: activists }],
  [/^(?:r\/Cowspiracy)$/i, { topics: ['online', 'environment'] }],
  [/^(?:r\/VeganMusic|r\/VeganGaming|r\/VeganBookclub|r\/VeganVideos|r\/SocialismAndVeganism|r\/VeganArchism|r\/Veg|r\/vegan|Vegan|Lemmy\.vg|Vegan World|Vegan Theory Club|Veganism Social)$/i, { topics: ['online'] }],
]

const materialRules: Rule[] = [
  [/^Vegan Activism Discord$/i, { topics: ['online', 'outreach'], format: 'community' }],
  [/Fast Action Network/i, { topics: ['outreach'], notes: ['welfare'] }],
  [/^Center for Effective Vegan Advocacy$/i, { topics: ['outreach'], format: 'organization' }],
  [/^(?:Vegan\.com Activism Guide|Animal Rights FYI)$/i, { topics: ['outreach'], format: 'article' }],
  [/^(?:Hive Resource Library)$/i, { topics: ['outreach'], format: 'directory' }],
  [/^AI Prompts/i, { topics: ['outreach'], tags: ['technology'] }],
  [/^Tabitha Brown$/i, { topics: ['voices', 'cooking'], format: 'profile', audience: ['curious', 'new'] }],
  [/^Dr Michael Greger$/i, { topics: ['voices', 'nutrition'], format: 'profile', notes: ['health'], audience: ['curious', 'new'] }],
  [/^Nimai Delgado$/i, { topics: ['voices', 'nutrition'], subtopics: ['fitness'], format: 'profile', audience: ['curious', 'new'] }],
  [/^Christopher Sebastian$/i, { topics: ['voices', 'justice'], tags: ['race'], format: 'profile' }],
  [/./, { topics: ['voices'], format: 'profile', audience: ['curious', 'activist'] }],
]

const organizationRules: Rule[] = [
  [/^(?:Mercy for Animals|The Humane League|Animal Equality)$/i, { notes: ['welfare'] }],
  [/^Vegan Friendly$/i, { topics: ['eating-out'], format: 'directory', area: 'GB', audience: newcomers }],
  [/^Veganuary Workplace Challenge$/i, { topics: ['starting', 'outreach'], format: 'course', audience: ['new', 'activist'] }],
  [/^(?:We The Free|Vegan Activism)$/i, { topics: ['outreach'] }],
  [/^(?:Animal Rights Map|Connect For Animals)$/i, { format: 'directory' }],
  [/^(?:Sentient Futures|Open Paws|Vegan Hacktivists)/i, { tags: ['technology'] }],
  [/^Animal Ethics$/i, { topics: ['groups', 'ethics'] }],
]

const foodRules: Rule[] = [
  [/^(?:Eating Out Tips|Fast Food Guide)$/i, { topics: ['eating-out'] }],
  [/^(?:Vegan Bootcamp|Dairy Free Challenge|Challenge 22|Veganuary$|Vegan Kickstart|Vegan Easy|30-Day Pledge|5 Vegan)/i, { format: 'course' }],
  [/^Whole Food Jumpstart/i, { topics: ['starting', 'nutrition'], format: 'course', notes: ['health'] }],
]

const articleRules: Rule[] = [
  [/^Tobias Leenaert$/i, { topics: ['strategy', 'news'], audience: activists }],
  [/^Joshua Katcher$/i, { topics: ['products', 'news'], subtopics: ['clothing'] }],
  [/^Open Philanthropy/i, { topics: ['strategy', 'news'], audience: activists, notes: ['welfare'] }],
  [/^Plant Proof$/i, { topics: ['nutrition'], notes: ['health'] }],
]

const appRules: Rule[] = [
  [/^(?:Happy Cow|Vanilla Bean)$/i, { topics: ['eating-out'] }],
  [/^Daily Dozen$/i, { topics: ['nutrition'] }],
  [/^(?:Cruelty Cutter|Bunny Free)$/i, { topics: ['products'], subtopics: ['cosmetics'] }],
  [/^(?:TalkVeganToMe|Saving Animals Made Easy)$/i, { topics: ['outreach'], audience: activists }],
]

const ethicsRules: Rule[] = [
  [/^(?:The Animal Advocate|Food For Thought|Vegan Abattoir|Sentientism)/i, { topics: ['news', 'ethics'], format: 'podcast' }],
  [/^How I Learned to Love Shrimp$/i, { topics: ['strategy'], format: 'book', audience: activists }],
]

const jobRules: Rule[] = [[/^Vegan Business Tribe$/i, { subtopics: [], format: 'community' }]]
const fundingRules: Rule[] = [[/^EA Animal Welfare Fund$/i, { notes: ['welfare'] }]]

const rulesByCategory: Partial<Record<CatalogCategory, Rule[]>> = {
  books: bookRules, films: filmRules, community: communityRules, materials: materialRules, organizations: organizationRules,
  food: foodRules, articles: articleRules, apps: appRules, ethics: ethicsRules, jobs: jobRules, funding: fundingRules,
}

// Local communities from the workbook's regional lists: region, and the community's language when it is known.
const places: Record<string, [string, string?]> = {
  atlantavegan: ['US', 'en'], yycvegan: ['CA', 'en'], veganbristol: ['GB', 'en'], vegannl: ['NL', 'nl'], vegansinindia: ['IN', 'en'],
  aussievegans: ['AU', 'en'], veganpanama: ['PA', 'es'], veganismobrasil: ['BR', 'pt'], vegaustin: ['US', 'en'], yegvegan: ['CA', 'en'],
  veganlondon: ['GB', 'en'], portugalvegan: ['PT'], veganinjapan: ['JP'], australianvegans: ['AU', 'en'], boisevegan: ['US', 'en'],
  veganmontreal: ['CA'], manchestervegan: ['GB', 'en'], swegan: ['SE', 'sv'], brisvegans: ['AU', 'en'], bostonvegans: ['US', 'en'],
  vegantoronto: ['CA', 'en'], veganscotland: ['GB', 'en'], veganch: ['CH'], veganmelbourne: ['AU', 'en'], buffalovegan: ['US', 'en'],
  veganvancouver: ['CA', 'en'], shropveg: ['GB', 'en'], berlinvegan: ['DE'], sydneyvegans: ['AU', 'en'], chicagovegan: ['US', 'en'],
  veganincanada: ['CA', 'en'], veganuk: ['GB', 'en'], vegande: ['DE', 'de'], vego: ['ZZ'], columbusvegan: ['US', 'en'],
  veganvictoriabc: ['CA', 'en'], suomivegaanit: ['FI', 'fi'], vegandenver: ['US', 'en'], veganita: ['IT', 'it'], veganhi: ['US', 'en'],
  veganhouston: ['US', 'en'], vegkc: ['US', 'en'], veganla: ['US', 'en'], midwesternvegan: ['US', 'en'], nycvegan: ['US', 'en'],
  phillyvegan: ['US', 'en'], portlandvegans: ['US', 'en'], slcvegans: ['US', 'en'], sanantonioveg: ['US', 'en'], bayareavegans: ['US', 'en'],
  veganseattle: ['US', 'en'], vegdc: ['US', 'en'],
}
const localHosts: Record<string, [string, string]> = { 'ctvegan.org': ['US', 'en'], 'facebook.com': ['US', 'en'] }

const storeHosts = /(?:^|\.)(?:amazon\.[a-z.]+|netflix\.com|disneyplus\.com|primevideo\.com|tv\.apple\.com)$/i
const mediaPlatform = /(?:^|\.)(?:amazon\.[a-z.]+|youtube\.com|youtu\.be|spotify\.com|player\.fm|netflix\.com|vimeo\.com|disneyplus\.com|primevideo\.com|tv\.apple\.com)$/i

function formatFromHost(host: string, category: CatalogCategory): Format | undefined {
  if (/(?:^|\.)(?:youtube\.com|youtu\.be|vimeo\.com)$/.test(host)) return category === 'films' ? 'film' : 'video'
  if (/(?:^|\.)(?:spotify\.com|player\.fm|podcasts\.apple\.com)$/.test(host)) return 'podcast'
  if (/^(?:apps\.apple\.com|play\.google\.com)$/.test(host)) return 'app'
  if (/(?:^|\.)(?:instagram\.com|patreon\.com|substack\.com)$/.test(host) && category !== 'articles') return 'profile'
  if (/(?:^|\.)(?:reddit\.com|lemmy\.[a-z]+|discord\.(?:com|gg)|sh\.itjust\.works)$/.test(host) && category === 'community') return 'community'
  if (storeHosts.test(host)) return category === 'films' ? 'film' : 'book'
}

export const cleanTitle = (title: string) => {
  const trimmed = title.replace(/^[^\p{L}\p{N}/]+/u, '').replace(/\s+/g, ' ').trim().replace(/^\/r\//, 'r/').replace(/\/$/, '')
  // Curators' notes after " - " on strategy books ("Good Strategy, Bad Strategy - Principles of…").
  const base = titleFixes[trimmed] ?? trimmed
  return / - [A-Z]/.test(base) && !/^r\//.test(base) ? base.split(' - ')[0].replace(/ by$/, '').trim() : base
}

export const titleKey = (title: string) => normalizeSearch(title).replace(/[^a-z0-9]+/g, ' ').trim()

function language(value: string) {
  try {
    return value === 'und' ? 'und' : new Intl.Locale(value).language
  } catch {
    return 'und'
  }
}

export type Classification = { resource: LibraryResource; matched: boolean } | { held: HoldReason }

export function classify(raw: RawResource): Classification {
  const host = new URL(raw.url).hostname.replace(/^www\./, '')
  const sourceIdentity = resourceIdentity(raw.sourceUrl ?? raw.url)!
  const identity = resourceIdentity(raw.url)!
  const title = titleByIdentity[identity.replace(/^www\./, '')] ?? cleanTitle(raw.title)
  for (const [pattern, reason] of holds) if (pattern.test(title)) return { held: reason }
  for (const [pattern, reason] of heldHosts) if (pattern.test(host)) return { held: reason }
  if (heldHomepages.test(host) && new URL(raw.url).pathname === '/') return { held: 'homepage' }

  const base = defaults[raw.category] ?? defaults.materials
  let patch: Patch = {}
  // Categories whose entries are all of one kind: their defaults are a deliberate classification.
  let matched = !['books', 'films', 'community', 'apps'].includes(raw.category)
  for (const [pattern, rule] of rulesByCategory[raw.category] ?? []) {
    if (pattern.test(title)) {
      patch = rule
      matched ||= pattern.source !== '.'
      break
    }
  }
  // Earthling Ed's answers to common arguments are listed among the books in the workbook.
  if (raw.category === 'books' && /(?:^|\.)youtube\.com$/.test(host)) {
    patch = { topics: ['objections', 'outreach'], format: 'video', audience: ['curious', 'new'], depth: 'intro', language: 'en' }
    matched = true
  }
  const subreddit = host === 'reddit.com' ? new URL(raw.url).pathname.split('/')[2]?.toLowerCase() : undefined
  const place = (subreddit && places[subreddit]) || localHosts[host]
  if (place && raw.category === 'community') {
    patch = { topics: ['local'], area: place[0], language: place[1] ?? 'und' }
    matched = true
  }

  const format = patch.format ?? formatFromHost(host, raw.category) ?? base.format
  let topics = patch.topics ?? base.topics
  if (format === 'profile' && raw.category === 'materials' && !patch.topics) topics = ['voices']
  const subtopics = patch.subtopics ?? (patch.topics ? undefined : base.subtopics)
  const notes = new Set<Note>(patch.notes ?? [])
  if (raw.category === 'films' && graphicFilms.test(title)) notes.add('graphic')
  if (format === 'film' && topics.includes('exploitation') && !notes.has('graphic')) notes.add('distressing')
  if (notes.has('graphic')) notes.delete('distressing')
  // The storefront or player's interface language says nothing about the work itself.
  const detected = !raw.reviewed && mediaPlatform.test(host) ? 'und' : raw.language
  const local = topics.includes('local')

  const resource: LibraryResource = {
    id: sourceIdentity, title, url: raw.url, source: raw.source ?? 'vegan-cheat-sheet',
    topics: [...new Set(topics)], format, language: language(patch.language ?? detected),
    area: patch.area ?? (raw.area === 'ZZ' && !local ? 'global' : raw.area),
    audience: patch.audience ?? base.audience, depth: patch.depth ?? base.depth,
    editorial: raw.reviewed ? 'reviewed' : 'listed',
    ...(subtopics?.length && { subtopics: [...subtopics] }),
    ...(patch.tags?.length && { tags: patch.tags as Tag[] }),
    ...(notes.size && { notes: [...notes] }),
    ...(raw.description?.some(Boolean) && { description: raw.description }),
    ...(raw.evidence && { evidence: raw.evidence }),
    ...(raw.checkedAt && { checkedAt: raw.checkedAt }),
  }
  const picked = applyPick(resource, [raw.url, raw.sourceUrl])
  return { resource: picked, matched: matched || picked.editorial === 'pick' }
}

/** Local editorial picks override every imported field except the link itself and its check. */
export function applyPick(resource: LibraryResource, urls: (string | undefined)[]): LibraryResource {
  const found = urls.map(url => url && findPick(url)).find(Boolean)
  if (!found) return resource
  const { pick, rank } = found
  const { url, ...fields } = pick
  return { ...resource, ...fields, source: resource.source, id: resourceIdentity(url)!, editorial: 'pick', rank }
}

const alternateLabel = (url: string) => {
  const host = new URL(url).hostname.replace(/^www\./, '')
  return /instagram\.com$/.test(host) ? 'Instagram' : /youtube\.com|youtu\.be/.test(host) ? 'YouTube'
    : /patreon\.com$/.test(host) ? 'Patreon' : /substack\.com$/.test(host) ? 'Substack'
    : host === 'apps.apple.com' ? 'App Store' : host === 'play.google.com' ? 'Google Play' : host
}
const secondary = /(?:^|\.)(?:instagram\.com|patreon\.com|substack\.com|youtube\.com|apps\.apple\.com|play\.google\.com|amazon\.[a-z.]+)$/

/**
 * Collapses entries the workbook lists more than once (a creator's site and profiles, an app on two stores,
 * two editions of one book) into one resource with alternates. Same-host repeats are dropped.
 */
export function mergeDuplicates(entries: { resource: LibraryResource; category: CatalogCategory }[]) {
  const groups = new Map<string, LibraryResource[]>()
  for (const { resource, category } of entries) {
    const key = `${category}|${titleKey(typeof resource.title === 'string' ? resource.title : resource.title[0])}`
    groups.set(key, [...groups.get(key) ?? [], resource])
  }
  const weight = { pick: 0, reviewed: 1, listed: 2 } as const
  return [...groups.values()].map(group => {
    if (group.length === 1) return group[0]
    const ordered = [...group].sort((a, b) => weight[a.editorial] - weight[b.editorial]
      || Number(secondary.test(new URL(a.url).hostname)) - Number(secondary.test(new URL(b.url).hostname)))
    const [primary, ...others] = ordered
    const hosts = new Set([new URL(primary.url).hostname])
    const alternates = others.filter(other => {
      const otherHost = new URL(other.url).hostname
      if (hosts.has(otherHost)) return false
      hosts.add(otherHost)
      return true
    }).map(other => ({ label: alternateLabel(other.url), url: other.url }))
    return alternates.length ? { ...primary, alternates } : primary
  })
}
