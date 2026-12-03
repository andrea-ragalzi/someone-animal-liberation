import { useRef, useState } from 'react'
import { href, photos } from '../data/navigation'
import { Picture } from '../components/Editorial'
import { sources } from '../data/sources'
import { t } from '../i18n/messages'
import { catalog, findEntries } from '../lib/catalog'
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
            {photo.modified && <span>{t(language, 'resizedOnly' in photo ? 'photoReencoded' : 'photoChanges')}</span>}
          </figcaption>
        </figure>)}
      </div>
    </div>
  </>
}

export function SearchPage() {
  const language = useLang()
  const [query, setQuery] = useState('')
  const first = useRef<HTMLAnchorElement>(null)
  const results = findEntries(catalog(language), query)
  return <>
    <PageIntro title={t(language, 'search')} />
    <div className="wrap page-body">
      <div className="search-guide">
        <label htmlFor="guide-search">{t(language, 'searchLabel')}</label>
        <input id="guide-search" className="field" type="search" value={query} onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'ArrowDown' && first.current) {
              event.preventDefault()
              first.current.focus()
            }
          }} />
        <p role="status">{results.length || t(language, 'empty')}</p>
        <ul className="search-results">
          {results.map((result, index) => <li key={result.path}>
            <a href={href(language, result.path)} ref={index === 0 ? first : undefined}>
              {result.title}
            </a>
            <p>{result.category}</p>
          </li>)}
        </ul>
      </div>
    </div>
  </>
}
