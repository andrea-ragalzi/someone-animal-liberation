import { ArrowUpRight } from 'lucide-react'
import { useLang } from '../components/Context'
import { certifications, certificationsVerified } from '../data/act/certifications'
import { actText } from '../i18n/act'
import { formatDate } from '../lib/core'
import { local } from '../types'

export function CertificationGuide() {
  const language = useLang()
  return <section className="act-section act-certifications">
    <h2>{actText(language, 'certificationSchemes')}</h2>
    <p>{actText(language, 'verified')} <time dateTime={certificationsVerified}>{formatDate(language, certificationsVerified)}</time></p>
    <ul className="act-schemes">
      {certifications.map(scheme => <li id={scheme.id} key={scheme.id} tabIndex={-1}>
        <h3>{scheme.name}</h3>
        <p>{local(scheme.summary, language)}</p>
        <div>
          <a className="act-link" href={scheme.url}>{actText(language, 'official')}<span className="sr-only"> · {scheme.name}</span> <ArrowUpRight size={16} aria-hidden /></a>
          {scheme.directory && <a className="act-link" href={scheme.directory}>{actText(language, 'officialDirectory')}<span className="sr-only"> · {scheme.name}</span> <ArrowUpRight size={16} aria-hidden /></a>}
        </div>
      </li>)}
    </ul>
  </section>
}
