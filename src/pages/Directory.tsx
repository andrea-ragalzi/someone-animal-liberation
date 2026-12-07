import { useEffect } from 'react'
import { useLang } from '../components/Context'
import { Markdown } from '../components/Editorial'
import { editorial } from '../data/chapters'
import { directoryFilters, directoryListings } from '../data/directory'
import { t } from '../i18n/messages'
import { local } from '../types'

export function DirectoryPage() {
  const language = useLang()
  const { title, intro, sections } = editorial[language].directory
  const [opening, approaches] = intro.split('\n\n')
  useEffect(() => { void import('../enhanceDirectory').then(module => module.enhanceDirectory()) }, [])

  return <div className="directory">
    <header className="opening">
      <div className="wrap opening-inner"><h1>{title}</h1></div>
    </header>
    <div className="wrap directory-body">
      <div className="prose directory-intro"><Markdown>{opening}</Markdown></div>
      <details className="editorial-disclosure directory-approaches">
        <summary>{local(['How the groups differ', 'Come si distinguono i gruppi', 'En qué se diferencian los grupos'], language)}</summary>
        <div className="prose"><Markdown>{approaches}</Markdown></div>
      </details>
      <form data-directory-filters hidden>
        <fieldset>
          <legend>{local(['Filter opportunities', 'Filtra le opportunità', 'Filtra las oportunidades'], language)}</legend>
          <div className="directory-fields">
            {Object.entries(directoryFilters).map(([field, { label, options }]) => <div key={field}>
              <label htmlFor={`directory-${field}`}>{local(label, language)}</label>
              <select id={`directory-${field}`} className="field" name={field}>
                <option value="">{local(['All', 'Tutti', 'Todas'], language)}</option>
                {Object.entries(options).map(([value, name]) =>
                  <option value={value} key={value}>{local(name, language)}</option>)}
              </select>
            </div>)}
            <button type="reset" className="button">{local(['Clear filters', 'Azzera filtri', 'Borra los filtros'], language)}</button>
          </div>
        </fieldset>
        <p role="status" data-template={t(language, 'filterCount')} data-empty={local([
          'No matches. Change a filter or clear all filters.',
          'Nessun risultato. Cambia un filtro o azzerali tutti.',
          'No hay resultados. Cambia un filtro o bórralos todos.',
        ], language)} />
      </form>
      <ul className="directory-list">
        {sections.map(section => {
          const listing = directoryListings[section.id]
          const { activity, location, participation } = listing
          const tags = [
            ...location.map(key => local(directoryFilters.location.options[key], language)),
            ...participation.map(key => local(directoryFilters.participation.options[key], language)),
            ...activity.map(key => local(directoryFilters.activity.options[key], language)),
          ]
          return <li key={section.id} data-directory-listing={section.id} data-activity={activity.join(' ')}
            data-location={location.join(' ')} data-participation={participation.join(' ')}>
            <h2 id={section.id} tabIndex={-1}>{section.title}</h2>
            <p className="directory-meta">{tags.join(' · ')}</p>
            <div className="prose"><Markdown>{section.markdown}</Markdown></div>
          </li>
        })}
      </ul>
    </div>
  </div>
}
