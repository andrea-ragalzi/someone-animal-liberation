import { ArrowUpRight, Search } from 'lucide-react'
import { ActResourceCard, displayNames } from '../components/ActResource'
import { byReaderLanguage } from '../components/ActVisuals'
import { useLang } from '../components/Context'
import { actCategories, actLabels } from '../data/actGuide'
import { countryRegions, publishedResources, regions, resourceTypes } from '../data/act/resources'
import { href } from '../data/navigation'
import { searchTerms } from '../data/searchSynonyms'
import { contact } from '../data/site'
import { actText, regionNames, typeNames } from '../i18n/act'
import { t } from '../i18n/messages'
import { actGuidanceEntries } from '../lib/catalog'
import { local } from '../types'

const filterCategories = [...actCategories, 'start', 'certifications'] as const
const destinationLanguages = [...new Set(publishedResources.flatMap(resource => resource.languages))]
const byLabel = (a: [string, string], b: [string, string]) => a[1].localeCompare(b[1])

export function ResourceSearch({ landing = false }: { landing?: boolean }) {
  const language = useLang()
  const id = landing ? 'act-query' : 'act-resource-query'
  return <form action={href(language, landing ? 'act/resources#resource-results' : 'act/resources')} className="act-search" role="search" data-resource-search>
    <label htmlFor={id}>{actText(language, landing ? 'searchGuide' : 'searchDirectory')}</label>
    <div className="act-search-field">
      <input className="field" id={id} type="search" name="q" maxLength={120} required={landing} placeholder={actText(language, 'searchExample')} />
      <button className="button primary" type="submit" aria-label={t(language, 'search')}><Search size={20} aria-hidden /></button>
    </div>
  </form>
}

function Filter({ label, name, any, options }: { label: string; name: string; any: string; options: [string, string][] }) {
  return <label>{label}
    <select className="field" name={name}>
      <option value="">{any}</option>
      {options.map(([value, title]) => <option value={value} key={value}>{title}</option>)}
    </select>
  </label>
}

export function ActDirectory() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const countryNames = displayNames(language, 'region')
  const languageNames = displayNames(language, 'language')
  const guidance = actGuidanceEntries(language)
  return <div className="wrap act-directory" data-act-directory
    data-search-terms={JSON.stringify(searchTerms(language))} data-country-regions={JSON.stringify(countryRegions)}>
    <div data-resource-controls hidden>
      <ResourceSearch />
      <details className="act-filter-panel" id="resource-filters" data-resource-facets>
        <summary>{label('filters')}<span data-active-filters /></summary>
        <fieldset className="act-filter-fields">
          <legend className="sr-only">{label('filters')}</legend>
          <div>
            <Filter name="region" label={label('region')} any={label('anyLocation')} options={[
              ['worldwide', label('worldwide')], ...regions.map((code): [string, string] => [code, local(regionNames[code], language)]),
            ]} />
            <Filter name="country" label={label('country')} any={label('anyCountry')}
              options={Object.keys(countryRegions).map((code): [string, string] => [code, countryNames.of(code)!]).sort(byLabel)} />
            <Filter name="lang" label={label('resourceLanguage')} any={label('all')}
              options={destinationLanguages.map((code): [string, string] => [code, languageNames.of(code)!]).sort(byLabel)} />
            <Filter name="category" label={label('category')} any={label('all')}
              options={filterCategories.map(code => [code, local(actLabels[code], language)])} />
            <Filter name="type" label={label('resourceType')} any={label('all')}
              options={resourceTypes.map(code => [code, local(typeNames[code], language)])} />
          </div>
        </fieldset>
      </details>
      <button className="act-link" type="button" data-resource-reset hidden>{label('reset')}</button>
    </div>
    <h2 id="resource-results" tabIndex={-1}>{label('results')}</h2>
    <p className="resource-coverage" data-resource-location data-template={label('queryLocation')} hidden />
    <p role="status" data-resource-status data-count={label('count')} data-empty={label('noResults')} data-partial={label('partMatches')} />
    <ul className="act-resource-grid" aria-labelledby="resource-results" data-resource-list>
      {/* Without a query, resources in the reader's language lead; the others follow, never hidden. */}
      {[...publishedResources].sort(byReaderLanguage(language)).map(resource => <ActResourceCard directory key={resource.id} resource={resource} />)}
      {guidance.map(entry => <li key={entry.path} className="act-resource act-guidance-result" hidden
        data-act-result="guidance" data-title={entry.title} data-description={entry.description} data-keywords={entry.keywords}
        data-category={entry.path.split('/')[1].split('#')[0]}>
        <h3><a href={href(language, entry.path)}>{entry.title}</a></h3>
        <p className="resource-provider">{label('actGuidance')}</p>
        <p>{entry.description}</p>
      </li>)}
    </ul>
    <button className="button act-secondary" type="button" data-resource-more hidden>{label('showMore')}</button>
    <div className="act-directory-note">
      <p>{label('editorialNote')}</p>
      <a className="act-link" href={contact.repository + '/issues/new?title=Act%20resource%20feedback'}>{label('feedback')} <ArrowUpRight size={16} aria-hidden /></a>
    </div>
  </div>
}
