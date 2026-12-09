import { useLang } from './Context'
import { defendActions, defendRegions, finderKinds, type FinderLink } from '../data/defendStart'
import { t } from '../i18n/messages'
import { local } from '../types'

/**
 * How Defend opens: four actions, then regional directories. Plain links to independent directories, readable
 * without JavaScript. Each link carries `data-group-link` so the optional click count can name it.
 */
function Links({ links }: { links: readonly FinderLink[] }) {
  const language = useLang()
  return <ul className="finder-links">
    {links.map(link => <li key={link.id}>
      <a href={link.url} rel="noopener" data-group-link={link.id}>{local(link.label, language)}<span className="finder-out" aria-hidden="true">↗</span></a>
      {(link.note || link.kind) && <span className="finder-note">
        {link.note && local(link.note, language)}
        {link.note && link.kind && ' '}
        {link.kind && <span className="finder-kind">{local(finderKinds[link.kind], language)}</span>}
      </span>}
    </li>)}
  </ul>
}

export function DefendStart() {
  const language = useLang()
  return <section className="group-finder-section" id="find-groups" aria-labelledby="find-groups-title">
    <h2 id="find-groups-title" tabIndex={-1}>{t(language, 'groupsTitle')}</h2>
    <p>{t(language, 'groupsLede')}</p>
    <ul className="finder-actions">
      {defendActions.map(action => <li key={action.id}>
        <h3 id={action.id} tabIndex={-1}>{local(action.title, language)}</h3>
        <Links links={action.links} />
        {action.after && <p className="finder-after">{local(action.after, language)}{action.afterTo && <>
          {' '}<a href={`#${action.afterTo}`}>{local(defendActions.find(target => target.id === action.afterTo)!.title, language)}</a>
        </>}</p>}
      </li>)}
    </ul>
    <div className="finder-regions" id="find-by-region">
      <h3 id="find-by-region-title" tabIndex={-1}>{t(language, 'regionsTitle')}</h3>
      <p className="finder-after">{t(language, 'regionsNote')}</p>
      <dl>
        {defendRegions.map(region => <div key={region.id}>
          <dt>{local(region.name, language)}</dt>
          <dd><Links links={region.links} /></dd>
        </div>)}
      </dl>
    </div>
  </section>
}
