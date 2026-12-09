import type { Review } from './sync'

const reviewUntil = '2027-12-09'

export const reviews: readonly Review[] = [
  {
    url: 'https://www.mdpi.com/2072-6643/15/1/215',
    title: 'Five U.S. dietary patterns and their environmental footprints',
    category: 'studies', kind: 'publication', language: 'en', area: 'US', reviewUntil, priority: 10,
    evidence: {
      reference: 'https://doi.org/10.3390/nu15010215',
      assessment: 'Peer-reviewed Nutrients paper comparing five modeled US diets using existing datasets. Scope is land, water and emissions estimates. It does not measure clinical or animal welfare outcomes.',
    },
    description: [
      'A modeled comparison of land, water and greenhouse gas footprints for five U.S. diets.',
      'Un confronto modellizzato dell’uso di suolo e acqua e delle emissioni per cinque diete statunitensi.',
      'Una comparación modelizada del uso de suelo y agua y de las emisiones de cinco dietas estadounidenses.',
    ],
  },
  {
    url: 'https://link.springer.com/article/10.1007%2Fs10584-014-1169-1',
    destination: 'https://link.springer.com/article/10.1007/s10584-014-1169-1', canonical: true,
    title: 'Dietary greenhouse gas emissions across diets in the UK',
    category: 'studies', kind: 'publication', language: 'en', area: 'GB', reviewUntil, priority: 9,
    evidence: {
      reference: 'https://doi.org/10.1007/s10584-014-1169-1',
      assessment: 'Peer-reviewed Climatic Change analysis of self-selected diets in the EPIC-Oxford cohort. Estimates combine self-reported food intake with lifecycle emissions factors and represent the UK study population.',
    },
    description: [
      'An EPIC-Oxford study estimating dietary emissions from participants’ reported food intake.',
      'Uno studio EPIC-Oxford che stima le emissioni delle diete a partire dai consumi dichiarati.',
      'Un estudio de EPIC-Oxford que estima las emisiones de las dietas a partir del consumo declarado.',
    ],
  },
  {
    url: 'https://doi.org/10.1038/s43016-023-00795-w',
    destination: 'https://www.nature.com/articles/s43016-023-00795-w', canonical: true,
    title: 'Environmental impacts of vegan and other diets in the UK',
    category: 'studies', kind: 'publication', language: 'en', area: 'GB', reviewUntil, priority: 8,
    evidence: {
      reference: 'https://www.nature.com/articles/s43016-023-00795-w',
      assessment: 'Nature Food analysis using EPIC-Oxford dietary data and lifecycle assessments. Estimates include uncertainty from food production methods and concern the UK context.',
    },
    description: [
      'A UK study connecting reported diets to environmental estimates, including land use and biodiversity.',
      'Uno studio britannico che collega le diete dichiarate a stime ambientali, tra cui uso del suolo e biodiversità.',
      'Un estudio británico que vincula las dietas declaradas con estimaciones ambientales, incluidos el uso del suelo y la biodiversidad.',
    ],
  },
  {
    url: 'https://doi.org/10.1001/jamanetworkopen.2023.44457',
    destination: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10690456/', canonical: true,
    title: 'Cardiometabolic effects of vegan and omnivorous diets in identical twins',
    category: 'studies', kind: 'publication', language: 'en', area: 'US', reviewUntil, priority: 7,
    evidence: {
      reference: 'https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2812392',
      assessment: 'Open-label randomized trial involving 22 twin pairs over eight weeks. Short follow-up and a small sample limit generalization and provide no evidence about long-term events.',
    },
    description: [
      'An eight-week randomized trial comparing cardiometabolic markers in 22 pairs of identical twins.',
      'Uno studio randomizzato di otto settimane che confronta indicatori cardiometabolici in 22 coppie di gemelli identici.',
      'Un ensayo aleatorizado de ocho semanas que compara marcadores cardiometabólicos en 22 pares de gemelos idénticos.',
    ],
  },
  {
    url: 'https://doi.org/10.1016/j.jand.2025.02.002',
    destination: 'https://pubmed.ncbi.nlm.nih.gov/41474402/', canonical: true,
    title: 'Academy of Nutrition and Dietetics position on vegetarian and vegan dietary patterns for adults',
    category: 'nutrition', kind: 'publication', language: 'en', area: 'US', reviewUntil,
    evidence: {
      reference: 'https://pubmed.ncbi.nlm.nih.gov/41474402/',
      assessment: '2025 Academy position paper interpreting dietary evidence for adults. Its evidence scope excludes pregnancy and lactation.',
    },
    description: [
      'The Academy’s 2025 position paper for nonpregnant, nonlactating adults.',
      'Il documento di posizione del 2025 dell’Academy per adulti al di fuori della gravidanza e dell’allattamento.',
      'El documento de posición de 2025 de la Academy para personas adultas fuera del embarazo y la lactancia.',
    ],
  },
  {
    url: 'https://veganhealth.org/',
    title: 'Vegan Health', category: 'nutrition', kind: 'guide', language: 'en', area: 'global', reviewUntil,
    description: [
      'A reference on vegan nutrition with links to the studies and guidance it discusses.',
      'Un riferimento sulla nutrizione vegan con collegamenti agli studi e alle linee guida citati.',
      'Una referencia sobre nutrición vegana con enlaces a los estudios y guías que comenta.',
    ],
  },
  {
    url: 'https://www.vegansociety.com/resources/nutrition-and-health/nutrition-overview',
    destination: 'https://www.vegansociety.com/resources/nutrition-and-health/nutrition-overview-0',
    title: 'The Vegan Society nutrition overview', category: 'nutrition', kind: 'guide',
    language: 'en', area: 'GB', reviewUntil,
    description: [
      'Dietitian-informed guidance on planning vegan meals and choosing fortified foods.',
      'Indicazioni elaborate con dietiste su come pianificare i pasti vegan e scegliere alimenti fortificati.',
      'Orientación elaborada con dietistas para planificar comidas veganas y elegir alimentos enriquecidos.',
    ],
  },
  {
    url: 'https://www.reddit.com/r/vegan/',
    title: 'r/vegan', category: 'community', kind: 'directory',
    language: 'en', area: 'global', reviewUntil, priority: 5,
    description: [
      'A forum for discussion and mutual support around veganism.',
      'Un forum di discussione e supporto reciproco sul veganismo.',
      'Un foro de conversación y apoyo mutuo sobre veganismo.',
    ],
  },
]
