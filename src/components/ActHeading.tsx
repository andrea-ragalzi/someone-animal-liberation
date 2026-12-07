import type { ReactNode } from 'react'
import { useLang } from './Context'
import { editorial } from '../data/chapters'
import { href } from '../data/navigation'
import { actText } from '../i18n/act'

export function ActHeading({ title, intro, parent, indicator, children }: { title: string; intro?: string; parent?: { title: string; path: string }; indicator?: string; children?: ReactNode }) {
  const language = useLang()
  return <header className="opening act-document-head">
    <div className="wrap">
      <nav className="act-crumbs" aria-label={actText(language, 'breadcrumbs')}>
        <ol>
          <li><a href={href(language)}>{actText(language, 'home')}</a></li>
          <li><a href={href(language, 'act')}>{editorial[language].home.sections.find(section => section.id === 'act')?.title}</a></li>
          {parent && <li><a href={href(language, parent.path)}>{parent.title}</a></li>}
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      {indicator && <p className="act-step-indicator">{indicator}</p>}
      <h1>{title}</h1>
      {intro && <p>{intro}</p>}
      {children}
    </div>
  </header>
}
