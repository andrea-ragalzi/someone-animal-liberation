import { useEffect, type ReactNode } from 'react'
import { Route, Routes, useParams } from 'react-router-dom'
import { LanguageContext } from './components/Context'
import { NotFound } from './components/Intro'
import { Layout } from './components/Layout'
import { legacyRoutes } from './data/legacy'
import { href, routes } from './data/navigation'
import { t } from './i18n/messages'
import { Home, JourneyPage } from './pages/Journey'
import { CreditsPage, SearchPage, SourcesPage } from './pages/Library'
import { languages, type Language } from './types'

function Redirect({ language, destination }: { language: Language; destination: string }) {
  const link = href(language, destination)
  useEffect(() => { window.location.replace(link) }, [link])
  return <p className="wrap page-body"><a className="button primary" href={link}>{t(language, 'redirect')}</a></p>
}

function LocalizedPage() {
  const { language, '*': tail = '' } = useParams()
  const lang = languages.find(code => code === language) ?? 'en'
  const path = tail.replace(/\/$/, '')
  const route = language === undefined || languages.some(code => code === language)
    ? routes.find(route => route === path)
    : undefined
  const legacy = language === lang ? legacyRoutes.get(path) : undefined

  useEffect(() => { document.documentElement.lang = lang }, [lang])

  let page: ReactNode
  switch (route) {
    case '': page = <Home />; break
    case 'understand':
    case 'act':
    case 'defend':
    case 'faq':
    case 'watch':
    case 'companions':
    case 'about': page = <JourneyPage page={route} />; break
    case 'resources': page = <SourcesPage />; break
    case 'credits': page = <CreditsPage />; break
    case 'search': page = <SearchPage />; break
    default: page = legacy !== undefined ? <Redirect language={lang} destination={legacy} /> : <NotFound />
  }

  return <LanguageContext.Provider value={lang}>
    <Layout path={route ?? ''}>{page}</Layout>
  </LanguageContext.Provider>
}

export default function App() {
  return <Routes>
    <Route path="/" element={<LocalizedPage />} />
    <Route path="/:language/*" element={<LocalizedPage />} />
  </Routes>
}
