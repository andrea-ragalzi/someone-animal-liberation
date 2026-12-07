import { useEffect, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, Search } from 'lucide-react'
import { GroceryList, MealGallery, RecipeFinder, SwapGuide } from '../components/ActTools'
import { useLang } from '../components/Context'
import { Markdown, PhotoCredit, Picture } from '../components/Editorial'
import { actContent, chaptersOf, objectiveOf, type ActSection } from '../data/actContent'
import {
  actCategories, actLabels, actModules, actMoved, actQuickLinks, categoryTopics,
  type ActCategory, type ActDocument,
} from '../data/actGuide'
import { editorial } from '../data/chapters'
import { href } from '../data/navigation'
import { actText } from '../i18n/act'
import { t } from '../i18n/messages'
import { local } from '../types'
import { ActReferences } from './ActReferences'

const foodTools: Record<string, () => ReactNode> = {
  meals: MealGallery, recipes: RecipeFinder, shopping: GroceryList, swaps: SwapGuide,
}

function Arrow({ down = false }: { down?: boolean }) {
  const Icon = down ? ArrowDown : ArrowRight
  return <Icon size={18} strokeWidth={1.75} aria-hidden />
}

function Landing() {
  const language = useLang()
  const { title, intro } = editorial[language].act
  const situations = actContent[language].situations.sections
  return <>
    <header className="act-hero opening">
      <div className="wrap act-hero-layout">
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
          <form action={href(language, 'search')} className="act-search" role="search">
            <label htmlFor="act-query">{actText(language, 'searchGuide')}</label>
            <div className="act-search-field">
              <input className="field" id="act-query" type="search" name="q" maxLength={120} required placeholder={actText(language, 'searchExample')} />
              <input type="hidden" name="scope" value="act" />
              <button className="button primary" type="submit" aria-label={t(language, 'search')}><Search size={20} aria-hidden /></button>
            </div>
          </form>
          <div className="act-entry">
            <a className="button primary" href={href(language, 'act/start')}>{actText(language, 'newVegan')} <Arrow /></a>
            <a className="button act-secondary" href="#guide">{actText(language, 'explore')} <Arrow down /></a>
          </div>
        </div>
        <figure className="act-hero-photo">
          <Picture id="goats" sizes="(min-width: 64rem) 32vw, 36vw" />
          <figcaption><PhotoCredit id="goats" /></figcaption>
        </figure>
      </div>
    </header>
    <div className="wrap act-hub-body">
      {Object.entries(actMoved).map(([id, path]) => <p className="act-moved" id={id} key={id} data-destination={href(language, path)}>
        <a href={href(language, path)}>{t(language, 'redirect')}</a>
      </p>)}
      <section aria-labelledby="quick-reference">
        <h2 id="quick-reference">{actText(language, 'quickLinks')}</h2>
        <ul className="act-quick">
          {actQuickLinks.map(({ path, label, note }) => <li key={path}>
            <a href={href(language, path)}><strong>{local(label, language)}</strong><span>{local(note, language)}</span></a>
          </li>)}
        </ul>
      </section>
      <section aria-labelledby="guide">
        <h2 id="guide" tabIndex={-1}>{actText(language, 'explore')}</h2>
        <ul className="act-categories">
          {actCategories.map(category => <li key={category}>
            <a href={href(language, 'act/' + category)}>
              <div><h3>{local(actLabels[category], language)}</h3><p>{local(categoryTopics[category], language)}</p></div>
              <Arrow />
            </a>
          </li>)}
        </ul>
      </section>
      <section aria-labelledby="act-situations">
        <h2 id="act-situations">{actText(language, 'situations')}</h2>
        <ul className="act-situations">
          {situations.slice(0, 6).map(({ id, title }) => <li key={id}>
            <a href={href(language, 'act/situations#' + id)}>{title} <Arrow /></a>
          </li>)}
        </ul>
        <a className="act-link" href={href(language, 'act/situations')}>{actText(language, 'allSituations')}</a>
      </section>
    </div>
    <div className="next-step">
      <a className="wrap next-link" href={href(language, 'defend')}>
        <span className="next-title">{actText(language, 'defend')}</span>
        <span className="next-summary">{actText(language, 'defendIntro')}</span>
      </a>
    </div>
  </>
}

function Contents({ sections }: { sections: ActSection[] }) {
  const language = useLang()
  return <details className="act-contents">
    <summary>{t(language, 'contents')}</summary>
    <nav aria-label={t(language, 'contents')}>
      <ul>{sections.map(({ id, title }) => <li key={id}><a href={'#' + id}>{title}</a></li>)}</ul>
    </nav>
  </details>
}

function DocumentSection({ section, document }: { section: ActSection; document: ActDocument }) {
  const language = useLang()
  const { id, title, markdown } = section
  const Tool = document === 'food' ? foodTools[id] : undefined
  if (section.level === 3 || (document === 'nutrition' && (id === 'constraints' || id === 'nutrients'))) {
    return <details className="editorial-disclosure act-disclosure">
      <summary id={id}>{title}</summary>
      <div className="prose"><Markdown>{markdown}</Markdown></div>
    </details>
  }
  return <section className="act-section" aria-labelledby={id}>
    <h2 id={id} tabIndex={-1}>{title}</h2>
    <div className="prose"><Markdown>{markdown}</Markdown></div>
    {document === 'food' && id === 'swaps' && <div className="filter" data-filter=".act-swaps > div" hidden>
      <label htmlFor="act-swap">{actText(language, 'replacement')}</label>
      <input id="act-swap" className="field" type="search" />
      <p className="filter-status" role="status" data-template={t(language, 'filterCount')} data-empty={t(language, 'filterEmpty')} />
    </div>}
    {Tool && <Tool />}
  </section>
}

function Breadcrumbs({ trail, title }: { trail: { title: string; path: string }[]; title: string }) {
  const language = useLang()
  return <nav className="act-crumbs" aria-label={actText(language, 'breadcrumbs')}>
    <ol>
      <li><a href={href(language)}>{actText(language, 'home')}</a></li>
      <li><a href={href(language, 'act')}>{editorial[language].home.sections.find(section => section.id === 'act')?.title}</a></li>
      {trail.map(item => <li key={item.path}><a href={href(language, item.path)}>{item.title}</a></li>)}
      <li aria-current="page">{title}</li>
    </ol>
  </nav>
}

function ActDocumentPage({ document, module }: { document: ActDocument; module?: string }) {
  const language = useLang()
  const doc = actContent[language][document]
  const step = document === 'start' ? doc.sections.find(section => section.id === module) : undefined
  const index = step ? doc.sections.indexOf(step) : -1
  const next = index >= 0 ? doc.sections[index + 1] : undefined
  const title = step?.title ?? doc.title
  const category = actCategories.find(id => id === document)
  return <>
    <header className="opening act-document-head">
      <div className="wrap">
        <Breadcrumbs title={title} trail={step ? [{ title: doc.title, path: 'act/start' }] : []} />
        {step && <p className="act-step">{actText(language, 'step').replace('{n}', String(index + 1)).replace('{total}', String(actModules.length))}</p>}
        <h1>{title}</h1>
        {!step && <p>{doc.intro}</p>}
        {document === 'start' && !step && <a className="button primary" href={href(language, 'act/start/' + actModules[0])}>
          {actText(language, 'startFirst')} <Arrow />
        </a>}
      </div>
    </header>
    <div className="wrap act-document-body">
      {step ? <>
        <div className="prose"><Markdown>{step.markdown}</Markdown></div>
        <nav className="act-pager" aria-label={actText(language, 'moduleList')}>
          <a href={href(language, 'act/start')}>{actText(language, 'moduleList')}</a>
          {next && <a className="button primary" href={href(language, 'act/start/' + next.id)}>{actText(language, 'nextStep')} <Arrow /></a>}
        </nav>
      </> : document === 'start' ? <ol className="act-modules">
        {doc.sections.map(section => <li key={section.id}>
          <a href={href(language, 'act/start/' + section.id)}>{section.title}</a>
          <p>{objectiveOf(section.markdown)}</p>
        </li>)}
      </ol> : document === 'ingredients' || document === 'brands' || document === 'certifications'
        ? <ActReferences kind={document} />
        : <>
          {doc.sections.length > 4 && <Contents sections={doc.sections} />}
          {chaptersOf(doc.sections).map(({ section, subsections }) => <div key={section.id}>
            <DocumentSection section={section} document={document} />
            {subsections.map(child => <DocumentSection key={child.id} section={child} document={document} />)}
          </div>)}
        </>}
      {category && <CategoryFooter category={category} />}
    </div>
  </>
}

function CategoryFooter({ category }: { category: ActCategory }) {
  const language = useLang()
  const index = actCategories.indexOf(category)
  const next = actCategories[index + 1]
  return <nav className="act-pager" aria-label={actText(language, 'explore')}>
    <a href={href(language, 'act#guide')}>{actText(language, 'explore')}</a>
    {next && <a href={href(language, 'act/' + next)}>{local(actLabels[next], language)} <Arrow /></a>}
  </nav>
}

export function Act({ path }: { path: string }) {
  useEffect(() => {
    let mounted = true
    let dispose: (() => void) | undefined
    void import('../enhanceAct').then(({ enhanceActPage }) => {
      if (mounted) dispose = enhanceActPage()
    })
    if (path === 'act/food') void import('../enhance').then(mod => { if (mounted) mod.enhance() })
    return () => { mounted = false; dispose?.() }
  }, [path])
  const [, document, module] = path.split('/')
  return <div className="act-hub" data-act-page>{document ? <ActDocumentPage document={document as ActDocument} module={module} /> : <Landing />}</div>
}
