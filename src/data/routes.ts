/** Practical categories, in the order they appear in the category grid. */
export const actCategories = ['food', 'nutrition', 'clothing', 'cosmetics', 'home', 'leisure', 'animals', 'medicine', 'pests', 'social'] as const
export type ActCategory = typeof actCategories[number]

export const actModules = ['what-changes', 'first-shop', 'nutrition-essentials', 'labels', 'beyond-shopping', 'non-vegan-world', 'support', 'keep-going'] as const
export type ActModule = typeof actModules[number]
export const actStepPath = (step: ActModule) => `act/start/${step}`

export const actDocuments = ['start', ...actCategories, 'certifications'] as const
export type ActDocument = typeof actDocuments[number]

export const actRoutes = ['act/resources', ...actDocuments.map(id => `act/${id}`), ...actModules.map(actStepPath)]

export const routes = ['', 'understand', 'act', 'defend', 'connect', 'tools', 'directory', 'faq', 'watch', 'companions', 'about', 'privacy', 'animal-use', 'resources', 'credits', 'search', ...actRoutes] as const
