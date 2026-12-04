import { useEffect, useRef } from 'react'
import { href, photos } from '../data/navigation'
import { Picture } from '../components/Editorial'
import { sources } from '../data/sources'
import { t } from '../i18n/messages'
import { catalog } from '../lib/catalog'
import { enhanceSearch } from '../enhanceSearch'
import { useLang } from '../components/Context'
import { formatDate } from '../lib/core'
import { PageIntro } from '../components/Intro'

export function SourcesPage() {
  const language = useLang()
  return <>
    <PageIntro title={t(language, 'resources')} />
    <div className="wrap page-body">
      <ol className="source-list">
        {sources.map(source => <li key={source.id} id={source.id} tabIndex={-1}>
          {source.links.map(link => <a key={link.url} href={link.url} lang="en">{link.title}</a>)}
        </li>)}
      </ol>
    </div>
  </>
}

export function CreditsPage() {
  const language = useLang()
  return <>
    <PageIntro title={t(language, 'credits')} description={t(language, 'portraits')} />
    <div className="wrap page-body">
      <div className="credits-grid">
        {photos.map(photo => <figure key={photo.id} id={photo.id} tabIndex={-1}>
          {!('graphic' in photo) && <Picture id={photo.id} sizes="(min-width: 48rem) 22rem, 100vw" />}
          <figcaption>
            {'graphic' in photo
              ? <a href={photo.url}>{t(language, 'photoWarning')}</a>
              : <a href={photo.url} lang="en">{photo.title}</a>}
            <span>{photo.author}</span>
            {'date' in photo && <time dateTime={photo.date}>{formatDate(language, photo.date)}</time>}
            <a href={photo.licenseUrl} lang="en">{photo.license}</a>
            {photo.modified && <span>{t(language, 'croppedOnly' in photo ? 'photoCrop' : 'resizedOnly' in photo ? 'photoReencoded' : 'photoChanges')}</span>}
          </figcaption>
        </figure>)}
      </div>
    </div>
  </>
}

export function SearchPage() {
  const language = useLang()
  const search = useRef<HTMLDivElement>(null)
  // Only the client-rendered fallback runs this effect. Static pages use main.tsx.
  useEffect(() => {
    if (search.current) return enhanceSearch(search.current)
  }, [])
  const entries = catalog(language)
  return <>
    <PageIntro title={t(language, 'search')} />
    <div className="wrap page-body">
      <div className="search-guide" ref={search}>
        <div data-search-control hidden>
          <label htmlFor="guide-search">{t(language, 'searchLabel')}</label>
          <input id="guide-search" className="field" type="search" />
        </div>
        <div className="search-loading">
          <p className="sr-only" role="status">{t(language, 'searchLoading')}</p>
          <div aria-hidden="true">
            <div className="loading-label"><span className="loading-block"></span></div>
            <span className="loading-block loading-field field"></span>
          </div>
        </div>
        <p role="status" data-search-count data-empty={t(language, 'empty')}>{entries.length || t(language, 'empty')}</p>
        <ul className="search-results">
          {entries.map(result => <li key={result.path} data-description={result.description} data-body={result.body}>
            <a href={href(language, result.path)}>
              {result.title}
            </a>
            <p>{result.category}</p>
          </li>)}
        </ul>
      </div>
    </div>
  </>
}
