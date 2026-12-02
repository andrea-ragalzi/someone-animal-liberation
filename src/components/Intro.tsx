import type { ReactNode } from 'react'
import { href } from '../data/navigation'
import { t } from '../i18n/messages'
import { useLang } from './Context'

export function PageIntro({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <header className="page-intro"><div className="wrap">
    <h1>{title}</h1>{description && <p>{description}</p>}{children}
  </div></header>
}

export function NotFound() {
  const lang = useLang()
  return <><PageIntro title="404" description={t(lang, 'notFound')} /><div className="wrap page-body"><a className="button primary" href={href(lang)}>{t(lang, 'home')}</a></div></>
}
