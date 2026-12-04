import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { AnimalUsePage } from './pages/AnimalUse'
export { routes } from './data/navigation'
export { legacyRoutes } from './data/legacy'
export { metadata } from './lib/catalog'
export { t } from './i18n/messages'
export { languages } from './types'

export function renderPage(path: string, base: string) {
  return renderToString(<StaticRouter location={path} basename={base}><App AnimalUsePage={AnimalUsePage} /></StaticRouter>)
}
