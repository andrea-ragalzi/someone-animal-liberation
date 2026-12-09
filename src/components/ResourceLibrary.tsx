// The library on each main route, in three levels: a three-step guided path, editorial picks grouped by topic
// (both prerendered, no script needed), and the full catalogue, which loads only when its disclosure is opened.
import { useEffect, useRef } from 'react'
import { activateLibrary } from '../activateLibrary'
import { catalogSources, cheatSheetUrl, veganCheatSheetSite } from '../data/cheatSheet'
import { topicsIn, type LibraryPath, type LibraryResource } from '../data/library'
import { guidedPaths } from '../data/libraryPicks'
import { pathIntros, topicLabels } from '../i18n/library'
import { bundledResources, entryParts, feedbackLink, libraryLabel } from '../lib/library'
import { resourceIdentity } from '../lib/urls'
import { local } from '../types'
import { useLang } from './Context'

declare const __RESOURCE_IMPORT_ENABLED__: boolean

const picksPerTopic = 4

function Entry({ resource }: { resource: LibraryResource }) {
  const language = useLang()
  const parts = entryParts(resource, language)
  return <>
    {parts.notices.map(notice => <p key={notice} className="library-notice">{notice}</p>)}
    <a className="library-title" href={parts.url} hrefLang={parts.lang} lang={parts.lang && parts.lang !== language ? parts.lang : undefined}>{parts.title}</a>
    <p className="library-meta">{parts.meta}</p>
    {parts.description && <p>{parts.description}</p>}
    {parts.alternates.length > 0 && <p className="library-alternates">
      {libraryLabel(language, 'alsoOn')}: {parts.alternates.map((alternate, index) => <span key={alternate.url}>
        {index > 0 && ', '}<a href={alternate.url}>{alternate.label}</a>
      </span>)}
    </p>}
    <p className="library-status">{parts.status}{parts.unchecked && ` · ${parts.unchecked}`} · {parts.credit}</p>
  </>
}

export function ResourceLibrary({ path, wide = false }: { path: LibraryPath; wide?: boolean }) {
  const catalog = useRef<HTMLDetailsElement>(null)
  const language = useLang()
  useEffect(() => activateLibrary(catalog.current), [language, path])
  const label = (key: Parameters<typeof libraryLabel>[1]) => libraryLabel(language, key)
  const bundled = bundledResources()
  const byIdentity = new Map(bundled.map(resource => [resourceIdentity(resource.url), resource]))
  const steps = guidedPaths[path].map(step => ({ step: local(step.step, language), resource: byIdentity.get(resourceIdentity(step.url))! }))
  // The guided path is already on the page, so its steps don't repeat in the topic lists below it.
  const guided = new Set(steps.map(({ resource }) => resource.id))
  const inPath = (topic: string) => bundled.filter(resource => resource.editorial === 'pick' && !guided.has(resource.id) && resource.topics.some(item => item === topic))
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0)).slice(0, picksPerTopic)

  return <section className={`library${wide ? ' wrap' : ''}`} id="library" aria-labelledby="library-title">
    <h2 id="library-title">{label('heading')}</h2>
    <p className="library-intro">{local(pathIntros[path], language)}</p>

    <h3>{label('startHere')}</h3>
    <ol className="library-path">
      {steps.map(({ step, resource }) => <li key={resource.id} className="library-entry">
        <span className="library-step">{step}</span>
        <Entry resource={resource} />
      </li>)}
    </ol>

    <h3>{label('recommended')}</h3>
    <div className="library-topics">
      {topicsIn(path).map(topic => {
        const recommended = inPath(topic)
        return <details key={topic} className="library-topic" id={`library-${topic}`}>
          <summary>
            <span className="library-topic-name">{local(topicLabels[topic].name, language)}</span>
            <span className="library-topic-scope">{local(topicLabels[topic].scope, language)}</span>
          </summary>
          {recommended.length > 0 && <ul className="library-list">
            {recommended.map(resource => <li key={resource.id} className="library-entry"><Entry resource={resource} /></li>)}
          </ul>}
          <button type="button" className="act-link library-browse" data-library-browse={topic} hidden>{label('browseTopic')}</button>
        </details>
      })}
    </div>

    <details key={`${language}/${path}`} ref={catalog} className="library-catalog" data-library={path}
      data-library-sync={__RESOURCE_IMPORT_ENABLED__ ? '' : undefined}>
      <summary>{label('catalog')}</summary>
      <div data-library-filters hidden />
      <p data-library-network role="status" hidden />
      <button className="button" type="button" data-library-retry hidden>{label('retry')}</button>
      <p className="library-count" data-library-status role="status" />
      <ul className="library-list" data-library-results />
      <div className="library-pages">
        <button className="button" type="button" data-library-previous hidden>{label('previous')}</button>
        <button className="button" type="button" data-library-more hidden>{label('more')}</button>
      </div>
      <p className="library-date" data-library-date hidden />
    </details>

    <details className="library-method">
      <summary>{label('method')}</summary>
      <p>{label('methodText')}</p>
      <p>{label('credits')}</p>
      <ul>
        <li><a href={veganCheatSheetSite}>{catalogSources['vegan-cheat-sheet']}</a></li>
        <li><a href={cheatSheetUrl}>{label('original')}</a></li>
      </ul>
      {!__RESOURCE_IMPORT_ENABLED__ && <p>{label('pending')}</p>}
    </details>
    <a className="act-link" href={feedbackLink(language)}>{label('suggest')}</a>
  </section>
}
