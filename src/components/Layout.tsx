import { useSyncExternalStore, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { editorial } from '../data/chapters'
import { href } from '../data/navigation'
import { animalUseCopy } from '../i18n/animalUse'
import { t } from '../i18n/messages'
import { formatDate, shareableFragment } from '../lib/core'
import { journeys, languages } from '../types'
import { editorialUpdated, repository } from '../data/site'
import { useLang } from './Context'

const languageNames = { en: 'English', it: 'Italiano', es: 'Español' }
const toolsPath = 'defend#activist-tools'
const pageLinks = [...journeys, toolsPath, 'faq'] as const
const subscribeToHash = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const currentHash = () => window.location.hash
const emptyHash = () => ''

function LanguageLinks({ path }: { path: string }) {
  const language = useLang()
  const hash = useSyncExternalStore(subscribeToHash, currentHash, emptyHash)
  const suffix = shareableFragment(hash)
  return <nav className="languages" aria-label={t(language, 'language')}>
    {languages.map(code => {
      const label = code.toUpperCase()
      const name = `${label} · ${languageNames[code]}`
      return code === language
        ? <span key={code} lang={code} aria-current="true">{label}<span className="sr-only"> {languageNames[code]}</span></span>
        : <a key={code} href={href(code, path + suffix)} lang={code} hrefLang={code} aria-label={name}>{label}</a>
    })}
  </nav>
}

function Wordmark() {
  const language = useLang()
  return <a className="wordmark" href={href(language)}>Someone<span className="wordmark-dot">.</span></a>
}

export function Layout({ path, children }: { path: string; children: ReactNode }) {
  const language = useLang()
  const pageTitle = (page: typeof pageLinks[number]) =>
    page === toolsPath ? t(language, 'toolsShort')
      : editorial[language].home.sections.find(section => section.id === page)?.title ?? editorial[language][page].title
  return <>
    <a className="skip" href="#main">{t(language, 'skip')}</a>
    <header className="site-header">
      <div className="header-inner">
        <Wordmark />
        {/* One navigation landmark: in the header on wide screens, a thumb-reach bar on phones. */}
        <nav className="primary-nav" aria-label={t(language, 'menu')}>
          <ul>
            {pageLinks.map(page => <li key={page}>
              <a href={href(language, page)} aria-current={path === page ? 'page' : undefined}>
                {page === 'faq'
                  ? <><span className="sr-only">{pageTitle(page)}</span><span aria-hidden="true">{t(language, 'faqShort')}</span></>
                  : pageTitle(page)}
              </a>
            </li>)}
          </ul>
        </nav>
        <div className="header-actions">
          <LanguageLinks path={path} />
          <a className="icon-link" href={href(language, 'search')} aria-label={t(language, 'search')} aria-current={path === 'search' ? 'page' : undefined}>
            <Search size={20} strokeWidth={1.75} aria-hidden />
          </a>
        </div>
      </div>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <Wordmark />
          <p className="footer-subtitle">{t(language, 'subtitle')}</p>
          <p className="footer-updated">{t(language, 'lastUpdated')}: <time dateTime={editorialUpdated}>{formatDate(language, editorialUpdated)}</time></p>
        </div>
        <nav aria-label="Someone">
          <a href={href(language, toolsPath)}>{t(language, 'activistTools')}</a>
          <a href={href(language, 'about')}>{editorial[language].about.title}</a>
          <a href={href(language, 'companions')}>{editorial[language].companions.title}</a>
          <a href={href(language, 'watch')}>{editorial[language].watch.title}</a>
          <a href={href(language, 'animal-use')}>{animalUseCopy[language].title}</a>
          <a href={href(language, 'resources')}>{t(language, 'resources')}</a>
          <a href={href(language, 'credits')}>{t(language, 'credits')}</a>
          <a href={repository}>{t(language, 'repository')}</a>
        </nav>
      </div>
    </footer>
    <p className="sr-only" id="announcer" aria-live="polite" />
  </>
}
