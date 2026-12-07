import { useEffect } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Globe2 } from 'lucide-react'
import { ActHeading } from '../components/ActHeading'
import { ActOnboarding } from './ActOnboarding'
import { ActResourceCard } from '../components/ActResource'
import { useLang } from '../components/Context'
import { Markdown, PhotoCredit, Picture } from '../components/Editorial'
import { publishedResources, resourcesById } from '../data/act/resources'
import { actContent } from '../data/actContent'
import { actCategories, actDocumentFragments, actLabels, actMoved, categoryTopics, actModules, actStepPath, type ActDocument } from '../data/actGuide'
import { editorial } from '../data/chapters'
import { href } from '../data/navigation'
import { actText } from '../i18n/act'
import { t } from '../i18n/messages'
import { local } from '../types'
import { ActDirectory, ResourceSearch } from './ActDirectory'
import { CertificationComparison, CertificationGuide } from './CertificationGuide'

const categoryHighlights = {
  food: ['double-check-vegan', 'happycow', 'budget-recipes', 'barnivore', 'vegan-richa', 'afrovegan'],
  social: ['begin-vegan', 'veganuary-es', 'vegolosi', 'mena-recipes', 'barnivore', 'challenge-22'],
}

const shortcuts = ['double-check-vegan', 'happycow', 'barnivore', 'vegan-fashion', 'beauty-without-bunnies', 'vegan-health', 'budget-recipes']

function Landing() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const { title, intro } = editorial[language].act
  return <>
    <header className="act-hero opening">
      <div className="wrap act-hero-layout">
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
          <ResourceSearch landing />
          <div className="act-entry">
            <a className="act-link" href="#quick-reference">{label('quickLinks')} <ArrowDown size={16} aria-hidden /></a>
            <a className="act-link" href="#guide">{label('explore')} <ArrowDown size={16} aria-hidden /></a>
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
      <div className="act-paths">
        <section>
          <h2>{label('readyTitle')}</h2>
          <p>{label('readyDescription')}</p>
          <a className="button primary" href={href(language, 'act/start')}>{label('newVegan')} <ArrowRight size={18} aria-hidden /></a>
        </section>
        <section>
          <h2>{label('experiencedTitle')}</h2>
          <p>{label('experiencedDescription')}</p>
          <a className="button act-secondary" href={href(language, 'act/resources')}>{label('exploreResources')} <ArrowRight size={18} aria-hidden /></a>
        </section>
      </div>
      <section aria-labelledby="quick-reference">
        <div className="act-section-heading">
          <h2 id="quick-reference" tabIndex={-1}>{label('quickLinks')}</h2>
          <a className="act-link" href={href(language, 'act/resources')}>{label('allResources')} <ArrowRight size={16} aria-hidden /></a>
        </div>
        <ul className="act-quick">
          {shortcuts.map(id => {
            const resource = resourcesById.get(id)
            if (!resource) return null
            return <li key={id}>
              <a href={resource.url}>
                <span><strong>{local(resource.useCase, language)}</strong><small>{resource.name}<span className="sr-only"> · {label('external')}</span></small></span>
                <ArrowUpRight size={18} aria-hidden />
              </a>
            </li>
          })}
          <li><a href={href(language, 'act/resources') + '?category=home'}>
            <span><strong>{label('householdAction')}</strong><small>{label('specialised')}</small></span>
            <ArrowRight size={18} aria-hidden />
          </a></li>
          <li><a href={href(language, actStepPath('support'))}>
            <span><strong>{label('supportAction')}</strong><small>{label('guideSupport')}</small></span>
            <ArrowRight size={18} aria-hidden />
          </a></li>
          <li><a href={href(language, 'act/certifications')}>
            <span><strong>{local(actLabels.certifications, language)}</strong><small>{label('glossaryHint')}</small></span>
            <ArrowRight size={18} aria-hidden />
          </a></li>
        </ul>
      </section>
      <section className="act-location" aria-labelledby="act-location-title">
        <Globe2 size={26} strokeWidth={1.5} aria-hidden />
        <div><h2 id="act-location-title">{label('location')}</h2><p>{label('locationNote')}</p></div>
        <a className="button act-secondary" href={href(language, 'act/resources#resource-filters')}>{label('location')} <ArrowRight size={18} aria-hidden /></a>
      </section>
      <section aria-labelledby="guide">
        <h2 id="guide" tabIndex={-1}>{label('explore')}</h2>
        <ul className="act-categories">
          {actCategories.map(category => <li key={category}>
            <a href={href(language, 'act/' + category)}>
              <div><h3>{local(actLabels[category], language)}</h3><p>{local(categoryTopics[category], language)}</p></div>
              <ArrowRight size={18} aria-hidden />
            </a>
          </li>)}
        </ul>
      </section>
    </div>
    <div className="next-step">
      <a className="wrap next-link" href={href(language, 'defend')}>
        <span className="next-title">{label('defend')}</span>
        <span className="next-summary">{label('defendIntro')}</span>
      </a>
    </div>
  </>
}

function ActDocumentPage({ document }: { document: ActDocument }) {
  const language = useLang()
  const doc = actContent[language][document]
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const resources = publishedResources.filter(resource => resource.categories.includes(document))
  const highlightIds = document === 'food' || document === 'social' ? categoryHighlights[document] : []
  const selected = highlightIds.flatMap(id => resources.filter(resource => resource.id === id))
  const highlights = selected.length ? selected : resources
  const directoryLink = href(language, 'act/resources') + '?category=' + document
  const related = doc.sections.find(section => section.id === 'related')
  return <>
    <ActHeading title={doc.title} intro={doc.intro}>
      {document === 'certifications' && <a className="act-link" href="#certification-comparison">{label('certificationSchemes')} <ArrowDown size={16} aria-hidden /></a>}
      {resources.length > 0 && document !== 'certifications' && <a className="act-link" href="#specialised">{label('specialised')} <ArrowDown size={16} aria-hidden /></a>}
    </ActHeading>
    <div className="wrap act-document-body">
      {Object.entries(actDocumentFragments[document] ?? {}).map(([oldId, currentId]) =>
        <p className="act-moved" key={oldId} id={oldId} data-destination={href(language, 'act/' + document + '#' + currentId)}>
          <a href={'#' + currentId}>{t(language, 'redirect')}</a>
        </p>
      )}
      {document === 'certifications' && <CertificationComparison />}
      {doc.sections.filter(section => section !== related).map(section => <section className="act-section" key={section.id} aria-labelledby={section.id}>
        <h2 id={section.id} tabIndex={-1}>{section.title}</h2>
        <div className="prose"><Markdown>{section.markdown}</Markdown></div>
      </section>)}
      {document === 'certifications' && <CertificationGuide />}
      {resources.length > 0 && <section className="act-section act-specialised" aria-labelledby="specialised">
        <h2 id="specialised" tabIndex={-1}>{label('specialised')}</h2>
        <ul className="act-resource-grid">
          {highlights.map(resource => <ActResourceCard key={resource.id} resource={resource} />)}
        </ul>
        {highlights.length < resources.length && <a className="act-link" href={directoryLink}>{label('allCategoryResources')} <ArrowRight size={16} aria-hidden /></a>}
      </section>}
      {related && <section className="act-section" aria-labelledby="related">
        <h2 id="related" tabIndex={-1}>{label('related')}</h2>
        <div className="prose"><Markdown>{related.markdown}</Markdown></div>
      </section>}
      <nav className="act-pager" aria-label={label('related')}>
        <a href={href(language, 'act#guide')}>{label('explore')}</a>
        <a href={href(language, 'act/resources')}>{label('allResources')} <ArrowRight size={16} aria-hidden /></a>
      </nav>
    </div>
  </>
}

export function Act({ path }: { path: string }) {
  const language = useLang()
  useEffect(() => {
    let dispose: (() => void) | undefined
    let mounted = true
    void import('../enhanceAct').then(({ enhanceActPage }) => {
      if (mounted) dispose = enhanceActPage()
    })
    return () => { mounted = false; dispose?.() }
  }, [path])
  const [, page, section] = path.split('/')
  const document = page as ActDocument | 'resources' | undefined
  const step = actModules.find(id => id === section)
  return <div className="act-hub" data-act-page>
    {document === 'resources' ? <>
      <ActHeading title={actText(language, 'directory')} intro={actText(language, 'directoryIntro')} />
      <ActDirectory />
    </> : document === 'start' ? <ActOnboarding step={step} /> : document ? <ActDocumentPage document={document} /> : <Landing />}
  </div>
}
