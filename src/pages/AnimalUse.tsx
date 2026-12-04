import { useEffect } from 'react'
import { useLang } from '../components/Context'
import { animalUseCatalogue } from '../data/animalUse'
import { href } from '../data/navigation'
import { enhanceAnimalUse } from '../enhanceAnimalUse'
import { abolitionSource, animalUseCopy, celesteSource, consciousnessSource } from '../i18n/animalUse'

type Entry = ReturnType<typeof animalUseCatalogue>[number]['entries'][number]

function Case({ entry }: { entry: Entry }) {
  const language = useLang()
  const copy = animalUseCopy[language]
  return <details className="animal-case" id={entry.id} data-keywords={entry.keywords}>
    <summary>
      <span className="animal-case-title">{entry.title}</span>
      <span className="animal-case-species"><span className="sr-only">{copy.animals}. </span>{entry.animals}</span>
    </summary>
    <div className="animal-case-body prose">
      <p data-case-description>{entry.description}</p>
      {entry.question && <p className="animal-case-question">{entry.question}</p>}
      <p className="animal-case-source-label">{copy.sources}</p>
      <ul className="animal-case-sources">
        {entry.sources.map(source => <li key={source.url}><a href={source.url}>{source.title}</a></li>)}
      </ul>
      <div className="animal-case-links">
        <button className="button" type="button" data-copy-case hidden>{copy.copy}</button>
        <a href={href(language, `animal-use#${entry.id}`)} data-case-link>{copy.direct}</a>
      </div>
      <p role="status" data-copy-status className="animal-case-status" />
    </div>
  </details>
}

export function AnimalUsePage() {
  const language = useLang()
  const copy = animalUseCopy[language]
  const groups = animalUseCatalogue(language)
  useEffect(() => enhanceAnimalUse(), [language])

  return <div className="animal-use" data-animal-use data-language={language}
    data-count={copy.count} data-empty={copy.empty} data-copied={copy.copied} data-copy-error={copy.copyError}>
    <header className="opening">
      <div className="wrap opening-inner">
        <h1>{copy.title}</h1>
        <div className="animal-use-story prose">
          <h2>{copy.celesteTitle}</h2>
          <p>{copy.celeste}</p>
          <a className="animal-use-credit" href={celesteSource}>{copy.celesteCredit}</a>
        </div>
      </div>
    </header>

    <div className="wrap animal-use-layout">
      <section className="animal-use-directory" aria-labelledby="explore-cases">
        <h2 id="explore-cases" tabIndex={-1}>{copy.browse}</h2>
        <p>{copy.scope}</p>
        <div className="filter animal-use-filter" data-case-filter hidden>
          <label htmlFor="case-search">{copy.search}</label>
          <div className="animal-use-search-row">
            <input id="case-search" className="field" type="search" aria-describedby="case-search-hint" autoComplete="off" spellCheck={false} />
            <button type="button" className="button" data-clear-search hidden>{copy.clear}</button>
          </div>
          <p id="case-search-hint">{copy.searchHint}</p>
          <p className="filter-status" role="status" />
        </div>
        <nav className="animal-use-categories" aria-label={copy.categoriesLabel}>
          <ul>{groups.map(({ id }, index) => <li key={id}><a href={`#area-${id}`}>{copy.categories[index]}</a></li>)}</ul>
        </nav>
      </section>

      <aside className="animal-use-context prose" aria-label={copy.question}>
        <p className="animal-use-question">{copy.question}</p>
        <p>{copy.history}</p>
        <a className="animal-use-credit" href={abolitionSource}>{copy.historyCredit}</a>
      </aside>

      <div className="animal-use-results">
        {groups.map(({ id, entries }, index) => {
          // Keep the source's tenth area while naming the distinction between incidental harms and interventions.
          const firstIntervention = entries.findIndex(entry => entry.id === 'case-predator-control')
          const caseList = (items: Entry[]) => items.map(entry => <Case key={entry.id} entry={entry} />)
          return <section key={id} className="animal-use-area" aria-labelledby={`area-${id}`}>
            <h2 id={`area-${id}`} tabIndex={-1}>{copy.categories[index]}</h2>
            {firstIntervention === -1 ? caseList(entries) : [
              { title: copy.incidental, items: entries.slice(0, firstIntervention) },
              { title: copy.interventions, items: entries.slice(firstIntervention) },
            ].map(({ title, items }) => <div className="animal-use-subarea" key={title}>
              <h3>{title}</h3>
              {caseList(items)}
            </div>)}
            <a className="animal-use-back" href="#explore-cases">{copy.back}</a>
          </section>
        })}
        <div className="animal-use-evidence prose">
          <p>{copy.evidence} <a href={consciousnessSource}>{copy.evidenceLink}</a></p>
        </div>
      </div>
    </div>
  </div>
}
