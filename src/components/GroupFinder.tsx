import { useEffect } from 'react'
import { useLang } from './Context'
import { Markdown } from './Editorial'
import { editorial } from '../data/chapters'
import { directoryFilters, directoryListings } from '../data/directory'
import { t } from '../i18n/messages'
import { local } from '../types'

/**
 * Filterable list of groups, shared by the directory and by Defend.
 * The complete list is readable without JavaScript; `src/enhanceDirectory.ts` adds the filters.
 * `limit` shows only the first matches until the reader asks for all of them.
 */
export function GroupFinder({ level, limit }: { level: 2 | 3; limit?: number }) {
  const language = useLang()
  const { sections } = editorial[language].directory
  const Heading = level === 2 ? 'h2' : 'h3'
  useEffect(() => { void import('../enhanceDirectory').then(module => module.enhanceDirectory()) }, [])

  const { activity, ...selects } = directoryFilters
  return <div className="group-finder">
    <form data-directory-filters data-limit={limit} hidden>
      <fieldset>
        <legend>{t(language, 'filterGroups')}</legend>
        <fieldset className="directory-activity">
          <legend>{local(activity.label, language)}</legend>
          <div className="directory-choices">
            {[['', t(language, 'filterAll')] as const, ...Object.entries(activity.options).map(([value, name]) => [value, local(name, language)] as const)]
              .map(([value, name]) => <label key={value}>
                <input type="radio" name="activity" value={value} defaultChecked={!value} />
                <span>{name}</span>
              </label>)}
          </div>
        </fieldset>
        <div className="directory-fields">
          {Object.entries(selects).map(([field, { label, options }]) => <div key={field}>
            <label htmlFor={`directory-${field}-${level}`}>{local(label, language)}</label>
            <select id={`directory-${field}-${level}`} className="field" name={field}>
              <option value="">{t(language, 'filterAll')}</option>
              {Object.entries(options).map(([value, name]) =>
                <option value={value} key={value}>{local(name, language)}</option>)}
            </select>
          </div>)}
          <button type="reset" className="button">{t(language, 'filterClear')}</button>
        </div>
      </fieldset>
      <p role="status" data-template={t(language, 'filterCount')} data-empty={t(language, 'filterGroupsEmpty')} />
    </form>
    <ul className="directory-list">
      {sections.map(section => {
        const { activity: kinds, location, participation, area } = directoryListings[section.id]
        const tags = [
          local(area, language),
          ...participation.map(key => local(directoryFilters.participation.options[key], language)),
          ...kinds.map(key => local(directoryFilters.activity.options[key], language)),
        ]
        return <li key={section.id} data-directory-listing={section.id} data-activity={kinds.join(' ')}
          data-location={location.join(' ')} data-participation={participation.join(' ')}>
          <Heading id={section.id} tabIndex={-1}>{section.title}</Heading>
          <p className="directory-meta">{tags.join(' · ')}</p>
          <div className="prose"><Markdown>{section.markdown}</Markdown></div>
        </li>
      })}
    </ul>
    <p className="directory-more" data-template={t(language, 'groupsShowAll')} data-directory-more hidden>
      <button type="button" className="button" />
    </p>
  </div>
}
