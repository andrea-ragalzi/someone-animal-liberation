import type { ReactNode } from 'react'
import { useLang } from '../components/Context'
import { brands, brandScopes, scopeLabels } from '../data/act/brands'
import { certifications, certificationsVerified } from '../data/act/certifications'
import { ingredients, ingredientSources, ingredientStatuses, statusLabels, statusNotes } from '../data/act/ingredients'
import { actCategories, actLabels } from '../data/actGuide'
import { actText } from '../i18n/act'
import { t } from '../i18n/messages'
import { formatDate } from '../lib/core'
import { local } from '../types'

function ReferenceFilter({ kind }: { kind: 'ingredients' | 'brands' }) {
  const language = useLang()
  const origin = kind === 'ingredients'
  const categories = origin ? ingredients.flatMap(item => item.categories) : brands.flatMap(item => item.categories)
  const statuses = origin
    ? ingredientStatuses.map(id => [id, local(statusLabels[id], language)])
    : brandScopes.map(id => [id, local(scopeLabels[id], language)])
  return <div className="act-reference-filter" data-reference-filter hidden>
    <label>{actText(language, origin ? 'filterIngredients' : 'filterBrands')}<input className="field" name="query" type="search" maxLength={120} /></label>
    <details className="act-reference-options">
      <summary>{actText(language, 'filters')}</summary>
      <div>
        <label>{actText(language, 'category')}
          <select className="field" name="category">
            <option value="">{actText(language, 'all')}</option>
            {actCategories.filter(id => categories.includes(id)).map(id => <option value={id} key={id}>{local(actLabels[id], language)}</option>)}
          </select>
        </label>
        <label>{actText(language, origin ? 'origin' : 'claim')}
          <select className="field" name="status">
            <option value="">{actText(language, 'all')}</option>
            {statuses.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
          </select>
        </label>
      </div>
    </details>
    <p role="status" data-reference-count data-template={t(language, 'filterCount')} data-empty={t(language, 'filterEmpty')} />
  </div>
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return <div><dt>{term}</dt><dd>{children}</dd></div>
}

export function ActReferences({ kind }: { kind: 'ingredients' | 'brands' | 'certifications' }) {
  const language = useLang()
  if (kind === 'ingredients') return <>
    <ReferenceFilter kind={kind} />
    <div className="act-reference-list">
      {ingredients.map(item => <details className="act-reference" data-reference data-keywords={[item.e, ...item.name, ...item.aliases].join(' ')}
        data-categories={item.categories.join(' ')} data-status={item.status} key={item.id}>
        <summary id={item.id}><strong>{local(item.name, language)}{item.e ? ' · ' + item.e : ''}</strong><span>{local(statusLabels[item.status], language)}</span></summary>
        <div className="act-reference-body">
          <p>{local(item.note, language)}</p>
          <dl>
            <Fact term={actText(language, 'origin')}>{local(statusNotes[item.status], language)}</Fact>
            <Fact term={actText(language, 'aliases')}>{local(item.aliases, language)}</Fact>
            <Fact term={actText(language, 'use')}>{local(item.uses, language)}</Fact>
          </dl>
          <ul className="act-source-links">
            <li><a href={'#' + item.id}>{actText(language, 'permalink')}</a></li>
            {item.sources.map(key => <li key={key}><a href={ingredientSources[key].url} lang="en">{ingredientSources[key].title}</a></li>)}</ul>
        </div>
      </details>)}
    </div>
  </>
  if (kind === 'brands') return <>
    <ReferenceFilter kind={kind} />
    {actCategories.filter(category => brands.some(brand => brand.categories[0] === category)).map(category => <section
      className="act-section" key={category} data-reference-group aria-labelledby={category}>
      <h2 id={category} tabIndex={-1}>{local(actLabels[category], language)}</h2>
      <div className="act-reference-list">
        {brands.filter(item => item.categories[0] === category).map(item => <details className="act-reference" data-reference
          data-keywords={item.name + ' ' + local(item.products, language)} data-categories={item.categories.join(' ')} data-status={item.scope} key={item.id}>
          <summary id={item.id}><strong>{item.name}</strong><span>{local(scopeLabels[item.scope], language)}</span></summary>
          <div className="act-reference-body">
            <p>{local(item.products, language)}</p>
            <dl>
              <Fact term={actText(language, 'regions')}>{local(item.regions, language)}</Fact>
              <Fact term={actText(language, 'testing')}>{item.testing ? local(item.testing, language) : actText(language, 'unverified')}</Fact>
              <Fact term={local(actLabels.certifications, language)}>{item.certification ? local(item.certification, language) : actText(language, 'unverified')}</Fact>
              <Fact term={actText(language, 'verified')}><time dateTime={item.verified}>{formatDate(language, item.verified)}</time></Fact>
            </dl>
            {item.claim && <blockquote lang={item.claim.lang}>{item.claim.text}</blockquote>}
            {item.note && <p>{local(item.note, language)}</p>}
            <ul className="act-source-links">
              <li><a href={'#' + item.id}>{actText(language, 'permalink')}</a></li>
              <li><a href={item.source}>{actText(language, 'brandSource')}</a></li>
              {item.certifierSource && <li><a href={item.certifierSource}>{actText(language, 'certifier')}</a></li>}
            </ul>
          </div>
        </details>)}
      </div>
    </section>)}
  </>
  return <div className="act-reference-list">
    <p>{actText(language, 'verified')} <time dateTime={certificationsVerified}>{formatDate(language, certificationsVerified)}</time></p>
    {certifications.map(item => <section className="act-scheme" aria-labelledby={item.id} key={item.id}>
      <h2 id={item.id} tabIndex={-1}>{item.name}</h2>
      <dl>
        <Fact term={actText(language, 'scope')}>{actText(language, item.level)}</Fact>
        <Fact term={actText(language, 'ingredients')}>{actText(language, item.ingredients ? 'excluded' : 'outside')}</Fact>
        <Fact term={actText(language, 'testing')}>{actText(language, item.testing === 'unverified' ? 'unverified' : item.testing ? 'excluded' : 'outside')}</Fact>
        <Fact term={actText(language, 'regions')}>{local(item.region, language)}</Fact>
      </dl>
      <p>{local(item.watch, language)}</p>
      <details className="editorial-disclosure act-disclosure">
        <summary>{actText(language, 'verification')}</summary>
        <dl>
          <Fact term={actText(language, 'certifier')}>{local(item.owner, language)}</Fact>
          <Fact term={actText(language, 'sectors')}>{local(item.sectors, language)}</Fact>
        </dl>
        <p>{local(item.verification, language)}</p>
      </details>
      <a className="act-link" href={item.url}>{item.name} · {actText(language, 'official')}</a>
    </section>)}
  </div>
}
