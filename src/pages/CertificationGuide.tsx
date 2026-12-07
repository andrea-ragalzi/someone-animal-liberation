import { ArrowUpRight } from 'lucide-react'
import { useLang } from '../components/Context'
import { certifications, certificationsVerified } from '../data/act/certifications'
import { resourcesById } from '../data/act/resources'
import { actText } from '../i18n/act'
import { formatDate } from '../lib/core'
import { local } from '../types'

const directoryOf = (scheme: typeof certifications[number]) => scheme.resource ? resourcesById.get(scheme.resource)?.url : scheme.directory

/** The one distinction readers most often need, answered before any table: what each claim is about. */
export function CertificationGlance() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  return <section className="act-section act-glance" aria-labelledby="certification-glance">
    <h2 id="certification-glance" tabIndex={-1}>{label('glanceTitle')}</h2>
    <dl>
      <div className="act-glance-vegan">
        <dt><span className="act-glance-claim">{label('vegan')}</span> {label('glanceVeganQuestion')}</dt>
        <dd>{label('glanceVeganText')}</dd>
      </div>
      <div className="act-glance-cf">
        <dt><span className="act-glance-claim">Cruelty-free</span> {label('glanceCfQuestion')}</dt>
        <dd>{label('glanceCfText')}</dd>
      </div>
    </dl>
    <p className="act-glance-both">{label('glanceBoth')}</p>
  </section>
}

export function CertificationComparison() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  return <section className="act-section act-certification-summary" aria-labelledby="certification-comparison">
    <h2 id="certification-comparison" tabIndex={-1}>{label('certificationSchemes')}</h2>
    <p>{label('claimSummary')}</p>
    {/* Phones get one stacked entry per scheme; the table needs width to compare columns. */}
    <ul className="act-comparison-cards">
      {certifications.map(scheme => <li key={scheme.id}>
        <h3><a href={'#' + scheme.id}>{scheme.name}</a></h3>
        <dl>
          <div><dt>{label('compareIngredients')}</dt><dd className={scheme.animalIngredients ? 'is-allowed' : undefined}>{label(scheme.animalIngredients ? 'ingredientsAllowed' : 'ingredientsExcluded')}</dd></div>
          <div><dt>{label('compareTesting')}</dt><dd>{label(scheme.testing)}</dd></div>
          <div><dt>{label('compareScope')}</dt><dd>{label(scheme.scope)}</dd></div>
          <div><dt>{label('compareVerification')}</dt><dd>{label(scheme.verification)}</dd></div>
        </dl>
      </li>)}
    </ul>
    <div className="act-table-wide">
      <table className="act-comparison">
        <thead><tr>
          <th scope="col">{label('compareMark')}</th>
          <th scope="col">{label('compareIngredients')}</th>
          <th scope="col">{label('compareTesting')}</th>
          <th scope="col">{label('compareScope')}</th>
          <th scope="col">{label('compareVerification')}</th>
        </tr></thead>
        <tbody>{certifications.map(scheme => <tr key={scheme.id}>
          <th scope="row"><a href={'#' + scheme.id}>{scheme.name}</a></th>
          <td className={scheme.animalIngredients ? 'is-allowed' : undefined}>{label(scheme.animalIngredients ? 'ingredientsAllowed' : 'ingredientsExcluded')}</td>
          <td>{label(scheme.testing)}</td>
          <td>{label(scheme.scope)}</td>
          <td>{label(scheme.verification)}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </section>
}

export function CertificationGuide() {
  const language = useLang()
  return <section className="act-section act-certifications">
    <h2>{actText(language, 'certificationDetails')}</h2>
    <p>{actText(language, 'verified')} <time dateTime={certificationsVerified}>{formatDate(language, certificationsVerified)}</time></p>
    <ul className="act-schemes">
      {certifications.map(scheme => {
        const directory = directoryOf(scheme)
        const pdf = (url: string) => url.endsWith('.pdf') ? ` (${actText(language, 'pdf')})` : ''
        return <li key={scheme.id}>
          {/* Collapsed by default to keep the page scannable; links from the comparison open the entry. */}
          <details id={scheme.id} tabIndex={-1}>
            <summary><h3>{scheme.name}</h3></summary>
            <p>{local(scheme.summary, language)}</p>
            <div>
              <a className="act-link" href={scheme.url} data-resource-external={scheme.id}>{actText(language, 'official')}{pdf(scheme.url)}<span className="sr-only"> · {scheme.name}</span> <ArrowUpRight size={16} aria-hidden /></a>
              {directory && <a className="act-link" href={directory} data-resource-external={scheme.resource ?? scheme.id}>{actText(language, 'officialDirectory')}<span className="sr-only"> · {scheme.name}</span> <ArrowUpRight size={16} aria-hidden /></a>}
            </div>
          </details>
        </li>
      })}
    </ul>
  </section>
}
