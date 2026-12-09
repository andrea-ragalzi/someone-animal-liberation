import { useEffect } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react'
import { ActHeading } from '../components/ActHeading'
import { ActOnboarding, ResumeControls } from './ActOnboarding'
import { ActResourceCard, displayNames } from '../components/ActResource'
import { byReaderLanguage, supportLanguageSummary } from '../components/ActVisuals'
import { useLang } from '../components/Context'
import { Markdown, PhotoCredit, Picture } from '../components/Editorial'
import { countryRegions, publishedResources, resourcesById } from '../data/act/resources'
import { actContent } from '../data/actContent'
import { actCategories, actDocumentFragments, actLabels, actMoved, categoryTopics, actModules, actStepPath, type ActDocument } from '../data/actGuide'
import { editorial } from '../data/chapters'
import { href } from '../data/navigation'
import { actText } from '../i18n/act'
import { t } from '../i18n/messages'
import { local, type Language } from '../types'
import { ResourceLibrary } from '../components/ResourceLibrary'
import { ActDirectory, ResourceSearch } from './ActDirectory'
import { CertificationComparison, CertificationGlance, CertificationGuide } from './CertificationGuide'

const categoryHighlights = {
  food: ['double-check-vegan', 'happycow', 'budget-recipes', 'barnivore', 'vegan-richa', 'afrovegan'],
  social: ['veganmondo', 'begin-vegan', 'veganuary-es', 'vegolosi', 'mena-recipes', 'barnivore', 'challenge-22'],
}

type Shortcut = { resource: string | Partial<Record<Language, string>> } | { path: string; title: Parameters<typeof actText>[1] | 'certifications' | 'nutrition' }

/** Everyday tasks, labelled by what the reader wants to do. One external tool where one clearly does the job. */
const shortcuts: Shortcut[] = [
  { resource: 'double-check-vegan' },
  { resource: 'happycow' },
  { resource: 'barnivore' },
  { resource: 'vegan-fashion' },
  { resource: 'beauty-without-bunnies' },
  { resource: 'peta-household' },
  { path: 'act/certifications', title: 'glanceTitle' },
  { path: 'act/nutrition', title: 'nutrition' },
  { resource: { en: 'budget-recipes', it: 'vegolosi', es: 'veganuary-es' } },
]

function QuickTools() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const languageNames = displayNames(language, 'language')
  return <ul className="act-quick">
    {shortcuts.map(shortcut => {
      if ('path' in shortcut) {
        const title = shortcut.title === 'nutrition' || shortcut.title === 'certifications' ? local(actLabels[shortcut.title], language) : label(shortcut.title)
        return <li key={shortcut.path}><a href={href(language, shortcut.path)}>
          <span><strong>{title}</strong><small>{label('actGuidance')}</small></span>
          <ArrowRight size={18} aria-hidden />
        </a></li>
      }
      const id = typeof shortcut.resource === 'string' ? shortcut.resource : shortcut.resource[language] ?? shortcut.resource.en!
      const resource = resourcesById.get(id)
      if (!resource) return null
      return <li key={id}>
        <a href={resource.languageLinks?.[language] ?? resource.url} data-resource-external={resource.id}>
          <span><strong>{local(resource.useCase, language)}</strong>
            <small>{resource.name} · {resource.languages.map(code => languageNames.of(code)).join(', ')}<span className="sr-only"> · {label('external')}</span></small></span>
          <ArrowUpRight size={18} aria-hidden />
        </a>
      </li>
    })}
  </ul>
}

function LocationFinder() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const countries = displayNames(language, 'region')
  const languageNames = displayNames(language, 'language')
  const resourceLanguages = [...new Set(publishedResources.flatMap(resource => resource.languages))]
  const sorted = (entries: [string, string][]) => entries.sort((a, b) => a[1].localeCompare(b[1], language))
  return <section className="act-location" aria-labelledby="act-location-title">
    <h2 id="act-location-title">{label('locationTitle')}</h2>
    <p>{label('locationText')}</p>
    <form action={href(language, 'act/resources') + '#resource-filters'} className="act-location-form">
      <label>{label('country')}
        <select className="field" name="country">
          <option value="">{label('anyCountry')}</option>
          {sorted(Object.keys(countryRegions).map(code => [code, countries.of(code)!])).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
      </label>
      <label>{label('resourceLanguage')}
        <select className="field" name="lang">
          <option value="">{label('anyLanguage')}</option>
          {sorted(resourceLanguages.map(code => [code, languageNames.of(code)!])).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
      </label>
      <button className="button act-secondary" type="submit">{label('locationSubmit')} <ArrowRight size={18} aria-hidden /></button>
    </form>
  </section>
}

function Landing() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const { title, intro } = editorial[language].act
  const mentorLanguage = language === 'es' ? 'es' : 'en'
  const mentor = resourcesById.get(language === 'es' ? 'challenge-22' : 'vegan-mentor')!
  return <>
    <header className="act-hero opening">
      <div className="wrap act-hero-layout">
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
          <section className="act-intent-start" aria-labelledby="intent-start">
            <h2 id="intent-start">{label('intentStartTitle')}</h2>
            <p>{label('intentStartText')}</p>
            <div className="act-onboarding-actions">
              <a className="button primary" href={href(language, 'act/start')}>{label('intentStartAction')} <ArrowRight size={18} aria-hidden /></a>
              <a className="act-link" href={href(language, 'act/resources')}>{label('allResources')}</a>
              <ResumeControls />
            </div>
          </section>
          <ResourceSearch landing />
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
      <section className="act-intent-help" aria-labelledby="intent-help">
        <MessageCircle size={24} strokeWidth={1.5} aria-hidden />
        <div>
          <h2 id="intent-help">{label('intentHelpTitle')}</h2>
          <p>{label('intentHelpText').replace('{languages}', supportLanguageSummary(language))}</p>
          <div className="resource-actions">
            <a className="act-link" href={mentor.languageLinks?.[language] ?? mentor.url}>
              {local(mentor.joinLabel!, language)} ({displayNames(language, 'language').of(mentorLanguage)})
              <ArrowUpRight size={16} aria-hidden />
            </a>
            <a className="act-link" href={href(language, actStepPath('support')) + '#visual-support'}>{label('intentHelpAction')} <ArrowRight size={16} aria-hidden /></a>
          </div>
        </div>
      </section>
      <section aria-labelledby="quick-reference">
        <h2 id="quick-reference" tabIndex={-1}>{label('quickLinks')}</h2>
        <p className="act-section-lead">{label('quickIntro')}</p>
        <QuickTools />
      </section>
      <section aria-labelledby="guide">
        <h2 id="guide" tabIndex={-1}>{label('explore')}</h2>
        <ul className="act-categories">
          {actCategories.map(category => <li key={category}>
            <a href={href(language, 'act/' + category)}>
              <h3>{local(actLabels[category], language)}</h3>
              <p>{local(categoryTopics[category], language)}</p>
            </a>
          </li>)}
        </ul>
      </section>
      <LocationFinder />
      <ResourceLibrary path="act" />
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
  const highlights = [...(selected.length ? selected : resources)].sort(byReaderLanguage(language))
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
      {document === 'certifications' && <><CertificationGlance /><CertificationComparison /></>}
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
      <ResourceLibrary path="act" wide />
    </> : document === 'start' ? <ActOnboarding step={step} /> : document ? <ActDocumentPage document={document} /> : <Landing />}
  </div>
}
