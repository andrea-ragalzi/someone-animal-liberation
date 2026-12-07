import { useSyncExternalStore, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { editorial } from '../data/chapters'
import { href } from '../data/navigation'
import { t } from '../i18n/messages'
import { formatDate, shareableFragment } from '../lib/core'
import { journeys, languages } from '../types'
import { contact, editorialUpdated } from '../data/site'
import { useLang } from './Context'

const languageNames = { en: 'English', it: 'Italiano', es: 'Español' }
const pageLinks = journeys
const parentSection: Record<string, string> = { directory: 'defend', 'animal-use': 'understand', companions: 'understand', faq: 'tools', watch: 'tools', resources: 'tools' }

function primaryTitle(language: ReturnType<typeof useLang>, page: typeof pageLinks[number]) {
  return editorial[language].home.sections.find(section => section.id === page)!.title
}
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
  const activeSection = parentSection[path] ?? path.split('/')[0]
  return <>
    <a className="skip" href="#main">{t(language, 'skip')}</a>
    <header className="site-header">
      <div className="header-inner">
        <Wordmark />
        {/* One navigation landmark: in the header on wide screens, a thumb-reach bar on phones. */}
        <nav className="primary-nav" aria-label={t(language, 'menu')}>
          <ul>
            {pageLinks.map(page => <li key={page}>
              <a href={href(language, page)} aria-current={path === page ? 'page' : activeSection === page ? 'location' : undefined}>
                {page === 'tools' ? <>
                  <span className="nav-full">{primaryTitle(language, page)}</span>
                  <span className="nav-short" aria-hidden="true">{t(language, 'toolsShort')}</span>
                </> : primaryTitle(language, page)}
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
          <p className="footer-subtitle">{t(language, 'independentProject')}</p>
          <p className="footer-updated">{t(language, 'lastUpdated')}: <time dateTime={editorialUpdated}>{formatDate(language, editorialUpdated)}</time></p>
        </div>
        <div className="footer-links">
          <nav aria-label={t(language, 'footerNavigation')}>
            {pageLinks.map(page => <a key={page} href={href(language, page)}>{primaryTitle(language, page)}</a>)}
          </nav>
          <nav aria-label={t(language, 'footerLinks')}>
            <a href={href(language, 'about')}>{editorial[language].about.title}</a>
            <a href={href(language, 'about#contribute')} data-analytics-contact="contact-details">{t(language, 'contact')}</a>
            {contact.instagram && <a href={contact.instagram} data-analytics-contact="instagram">Instagram</a>}
            <a href={contact.repository}>GitHub</a>
            <a href={href(language, 'privacy')}>{editorial[language].privacy.title}</a>
            <a href={href(language, 'credits')}>{t(language, 'credits')}</a>
          </nav>
        </div>
      </div>
    </footer>
    <p className="sr-only" id="announcer" aria-live="polite" />
  </>
}
