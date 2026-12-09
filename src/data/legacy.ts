import { actStepPath, formerStepPaths } from './actGuide'

// Every previously published path maps to the closest subject in the guide.
const byDestination = {
  'understand#perspective': ['understand/individuality', 'understand/relationships'],
  'understand#sentience': ['understand/sentience', 'understand/interests', 'experiments/cognition'],
  'understand#speciesism': ['understand/speciesism', 'understand/liberation', 'dialogues/whose-interests', 'experiments/competing-interests', 'experiments/dog-and-pig', 'resources/speciesism', 'resources/specismo', 'resources/especiesismo', 'resources/singer'],
  'understand#dairy': ['understand/dairy'],
  'understand#eggs': ['understand/eggs'],
  'understand#meat': ['understand/meat', 'resources/investigation'],
  'understand#fishing': ['understand/fishing'],
  'understand#beyond-food': ['understand/beyond-food', 'resources/dominion'],
  'understand#welfare': ['understand/property', 'dialogues/control', 'experiments/reform'],
  'understand#necessity': ['understand/necessity', 'understand/responsibility', 'dialogues/avoidable-harm', 'experiments/avoidable'],
  '': ['progress'],
  'understand#veganism': ['understand/veganism'],
  'act/resources#double-check-vegan': ['act/ingredients'],
  'act/resources#vegan-fashion': ['act/brands'],
  'act/certifications': ['act/glossary'],
  'act#guide': ['act/beyond-the-kitchen', 'act/situations', 'act/questions'],
  'act/start': ['act/getting-started', 'checklist'],
  'act/food#meals': ['act/replacements', 'act/affordable-meals', 'resources/cost'],
  'act/nutrition#vitamin-b12': ['act/vitamin-b12'],
  'act/food#eating-out': ['act/shopping'],
  'act/leisure#travel': ['act/travel'],
  'act/social#housemates': ['act/family-and-friends'],
  'defend#why-activism': ['defend/why-activism'],
  'tools#conversations': ['defend/conversations', 'defend/difficult-conversations', 'defend/arguments', 'simulator', 'simulator/agrees', 'simulator/curious', 'simulator/defensive', 'simulator/indifferent', 'simulator/nutrition-focused', 'simulator/philosophical', 'simulator/traditional-farming', 'simulator/vegetarian'],
  'tools#campaigns': ['defend/campaigns', 'outreach'],
  'defend#contribute': ['defend/street-outreach', 'defend/digital-activism'],
  // The directory of individual groups was replaced by the guide that opens Defend.
  // Its former addresses land there, whatever filters or anchors they carried.
  'defend#find-groups': ['directory', 'defend/organisations', 'resources/action'],
  'defend#find-sanctuary': ['resources/sanctuary'],
  'tools#sustainability': ['defend/sustainability'],
  'faq': ['objections', 'dialogues', 'experiments'],
  'faq#eating-animals': ['objections/bred-purpose', 'objections/rights'],
  'faq#milk-and-eggs': ['objections/milking'],
  'faq#ethical-farming': ['objections/ethical-farming', 'objections/harm-free', 'experiments/no-visible-harm'],
  'faq#crop-deaths': ['objections/crop-deaths', 'objections/plant-pain', 'resources/crop', 'resources/plants'],
  'faq#predation': ['objections/natural', 'objections/omnivores', 'objections/predation'],
  'faq#tradition': ['objections/tradition'],
  'faq#access': ['objections/price', 'objections/communities'],
  'faq#speciesism': ['objections/human-priority'],
  'faq#one-person': ['objections/one-person'],
  'resources#consciousness': ['resources/consciousness'],
  'resources#dairy': ['resources/dairy'],
  'resources#fish': ['resources/fish'],
  'resources#hens': ['resources/hens'],
  'resources#nhs': ['resources/b12', 'resources/nhs'],
  'resources#pigs': ['resources/pigs'],
  'resources#veganism': ['resources/veganism'],
}

export const legacyRoutes = new Map(Object.entries(byDestination).flatMap(([destination, paths]) =>
  paths.map(path => [path, destination] as const),
))

for (const [old, step] of Object.entries(formerStepPaths)) legacyRoutes.set(`act/start/${old}`, actStepPath(step))
