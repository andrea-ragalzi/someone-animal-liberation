import { useSyncExternalStore, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { editorial } from '../data/chapters'
import { href } from '../data/navigation'
import { t } from '../i18n/messages'
import { shareableFragment } from '../lib/core'
import { journeys, languages } from '../types'
import { repository } from '../data/site'
import { useLang } from './Context'

const languageNames = { en: 'English', it: 'Italiano', es: 'Español' }
const pageLinks = [...journeys, 'faq'] as const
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

export function Layout({ path, children }: { path: string; children: ReactNode }) {
  const language = useLang()
  return <>
    <a className="skip" href="#main">{t(language, 'skip')}</a>
    <header className="site-header">
      <div className="header-inner">
        <a className="wordmark" href={href(language)}>Someone<span>.</span></a>
        <nav className="nav-links" aria-label={t(language, 'menu')}>
          {pageLinks.map(page => <a key={page} href={href(language, page)} aria-current={path === page ? 'page' : undefined}>
            {editorial[language].home.sections.find(section => section.id === page)?.title ?? editorial[language][page].title}
          </a>)}
        </nav>
        <div className="header-actions">
          <LanguageLinks path={path} />
          <a className="icon-link" href={href(language, 'search')} aria-label={t(language, 'search')}><Search size={20} aria-hidden /></a>
        </div>
      </div>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <a className="wordmark" href={href(language)}>Someone<span>.</span></a>
          <p>{t(language, 'subtitle')}</p>
        </div>
        <nav aria-label="Someone">
          <a href={href(language, 'watch')}>{editorial[language].watch.title}</a>
          <a href={href(language, 'resources')}>{t(language, 'resources')}</a>
          <a href={href(language, 'credits')}>{t(language, 'credits')}</a>
          <a href={repository}>{t(language, 'repository')}</a>
        </nav>
      </div>
    </footer>
  </>
}
