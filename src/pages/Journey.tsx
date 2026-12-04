import { useEffect } from 'react'
import { actNav } from '../data/act'
import { GroceryList, MealGallery, RecipeFinder, SwapGuide } from '../components/ActTools'
import { editorial, type EditorialPage } from '../data/chapters'
import { href, type PhotoId } from '../data/navigation'
import { animalUseCopy } from '../i18n/animalUse'
import { readerRoutes, t } from '../i18n/messages'
import { useLang } from '../components/Context'
import { AnimalPortrait, DocumentaryPhoto, Markdown, PhotoCredit, Picture, speakersIn } from '../components/Editorial'
import { journeys, local, type Journey } from '../types'
import { editorialUpdated } from '../data/site'
import { formatDate } from '../lib/core'

type Section = typeof editorial.en.understand.sections[number]
type ReadingPage = Exclude<EditorialPage, 'home'>

// Chapters offered as direct entry points from the home path, for readers who know where they are going.
const entryPoints: Record<Journey, string[]> = {
  understand: ['respect', 'welfare', 'necessity'],
  act: ['meals', 'groceries'],
  defend: ['people-pleasing', 'conversations', 'campaigns'],
}

export function Home() {
  const language = useLang()
  const { title, intro, sections } = editorial[language].home
  const homeSection = (id: string) => sections.find(section => section.id === id)!
  const watch = homeSection('watch')

  return <>
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-stage">
        <figure className="hero-media">
          <Picture id="horizon" sizes="100vw" className="hero-image" priority />
          <figcaption className="wrap hero-caption">
            <span>{t(language, 'heroCaption')}</span>
            <PhotoCredit id="horizon" />
          </figcaption>
        </figure>
        <div className="wrap hero-heading">
          <h1 id="home-title" className="hero-title">{title}</h1>
        </div>
      </div>
      <div className="wrap hero-body">
        <ReaderLinks />
        <p className="home-animal-use"><a href={href(language, 'animal-use')}>{animalUseCopy[language].homeLink}</a></p>
        <div className="prose hero-history" id="history"><Markdown>{homeSection('history').markdown}</Markdown></div>
      </div>
    </section>

    <section className="someone" aria-labelledby="someone-title">
      <div className="wrap someone-inner">
        <figure className="someone-portrait">
          <Picture id="octopus" sizes="(min-width: 64rem) 34rem, 100vw" />
          <figcaption><PhotoCredit id="octopus" /></figcaption>
        </figure>
        <div className="someone-copy">
          <h2 id="someone-title">{t(language, 'someoneTitle')}</h2>
          <div className="prose someone-story"><Markdown>{intro}</Markdown></div>
        </div>
      </div>
    </section>

    <section className="path" aria-labelledby="path-title">
      <div className="wrap">
        <h2 id="path-title" className="path-title">{t(language, 'pathTitle')}</h2>
        <ol className="path-steps" id="journeys">
          {journeys.map(id => {
            const section = homeSection(id)
            const chapters = entryPoints[id].map(chapter => editorial[language][id].sections.find(entry => entry.id === chapter)!)
            const photo: PhotoId | undefined = id === 'act' ? 'goats' : id === 'defend' ? 'herd' : undefined
            return <li key={id} className={`step step-${id}`}>
              <div className="step-body">
                <h3><a href={href(language, id)}>{section.title}</a></h3>
                <div className="prose step-summary"><Markdown>{section.markdown}</Markdown></div>
                <ul className="step-links">
                  {chapters.map(chapter => <li key={chapter.id}><a href={href(language, `${id}#${chapter.id}`)}>{chapter.title}</a></li>)}
                </ul>
              </div>
              {photo && <figure className="step-photo">
                <Picture id={photo} sizes="(min-width: 64rem) 40vw, 100vw" />
                <figcaption><PhotoCredit id={photo} /></figcaption>
              </figure>}
            </li>
          })}
        </ol>
      </div>
    </section>

    <section className="closing" aria-labelledby="closing-title">
      <div className="wrap closing-inner">
        <h2 id="closing-title" className="closing-title">{watch.title}</h2>
        <div className="prose closing-watch"><Markdown>{watch.markdown}</Markdown></div>
      </div>
    </section>
  </>
}

function ReaderLinks() {
  const language = useLang()
  return <nav className="reader-routes" aria-label={t(language, 'readerRoutes')}>
    <ul>
      {readerRoutes.map(({ destination, audience, action }) => <li key={destination}>
        <a href={href(language, destination)}>
          <span className="reader-audience">{local(audience, language)}</span>
          <span>{local(action, language)}</span>
        </a>
      </li>)}
    </ul>
  </nav>
}

function SectionLink({ section }: { section: Section }) {
  return <a href={`#${section.id}`}>{section.title}</a>
}

// Portraits accompany a chapter without claiming that the animal shown is the one discussed.
const chapterPortraits: Record<string, PhotoId> = { 'happy-hen': 'hen', speciesism: 'pig', beneficiaries: 'sheep' }
const documentaryPairs: Partial<Record<string, readonly [PhotoId, PhotoId][]>> = {
  freedom: [['hen-cage', 'hen-dust']],
  dairy: [['dairy-barn', 'herd']],
  'beyond-food': [['tiger-cage', 'tiger-wild']],
  'elephant-tourism': [['elephant-ride', 'elephant-herd']],
  bullfighting: [['bull-ring', 'herd']],
  fishing: [['turtle-net', 'turtle-swim']],
}
// Detailed or practical material the reader can open on demand.
const optionalReadings = new Set([
  'aquatic-scale', 'ownership', 'consent-language', 'definition-history', 'evidence-details',
  'nutrition-details', 'constraints',
])
const actTools: Record<string, React.ComponentType> = {
  meals: MealGallery, recipes: RecipeFinder, groceries: GroceryList, alternatives: SwapGuide,
}

function ShareTools({ section }: { section: Section }) {
  const language = useLang()
  return <div className="share" hidden>
    <button type="button" data-copy aria-describedby={section.id}>{t(language, 'copyText')}</button>
    <button type="button" data-share aria-describedby={section.id}>{t(language, 'shareLink')}</button>
  </div>
}

function ReadingSection({ section, shareable, speakers, children }: {
  section: Section
  shareable: boolean
  speakers: readonly string[]
  children?: React.ReactNode
}) {
  const language = useLang()
  const Heading = section.level === 2 ? 'h2' : 'h3'
  const portrait = chapterPortraits[section.id]
  const heading = <Heading id={section.id} tabIndex={optionalReadings.has(section.id) ? undefined : -1}>{section.title}</Heading>
  const prose = <div className="prose"><Markdown speakers={speakers}>{section.markdown}</Markdown></div>
  const className = section.level === 2 ? 'reading-section' : 'reading-subsection'
  if (optionalReadings.has(section.id)) {
    return <details className={`${className} editorial-disclosure`}>
      <summary>{heading}</summary>
      {prose}
      {children}
    </details>
  }
  return <section className={className} aria-labelledby={section.id}>
    {portrait && <AnimalPortrait id={portrait} />}
    {heading}
    {prose}
    {documentaryPairs[section.id]?.map(pair => <div className="documentary-pair" key={pair[0]}>
      {pair.map(id => <DocumentaryPhoto id={id} key={id} />)}
    </div>)}
    {section.id === 'eggs' && <details className="editorial-disclosure evidence">
      <summary>{t(language, 'photoWarning')}</summary>
      <DocumentaryPhoto id="hen-injury" caption={t(language, 'photoInvestigation')} />
    </details>}
    {shareable && <ShareTools section={section} />}
    {children}
  </section>
}

function Filter({ label, items }: { label: string; items: string }) {
  const language = useLang()
  return <div className="filter" data-filter={items} hidden>
    <label htmlFor="page-filter">{label}</label>
    <input id="page-filter" className="field" type="search" autoComplete="off" spellCheck={false} />
    <p className="filter-status" role="status" data-template={t(language, 'filterCount')} data-empty={t(language, 'filterEmpty')} />
  </div>
}

const openings: Partial<Record<ReadingPage, PhotoId>> = { understand: 'sheep-pair', act: 'goats', defend: 'herd' }
const nextPage: Partial<Record<ReadingPage, Journey>> = { faq: 'act', watch: 'understand', act: 'defend', companions: 'defend', about: 'understand' }

export function JourneyPage({ page }: { page: ReadingPage }) {
  // Prerendered pages are enhanced by main.tsx. The client fallback mounts the same guide in development.
  useEffect(() => {
    if (page !== 'act') return
    let mounted = true
    void Promise.all([import('../enhance'), import('../enhanceAct')]).then(([base, act]) => {
      if (!mounted) return
      base.enhance()
      act.enhanceAct()
    })
    return () => { mounted = false }
  }, [page])

  const language = useLang()
  const { title, intro, sections } = editorial[language][page]
  const contents = t(language, 'contents')
  const chapters: { section: Section; subsections: Section[] }[] = []
  for (const section of sections) {
    if (section.level === 2) chapters.push({ section, subsections: [] })
    else chapters.at(-1)!.subsections.push(section)
  }
  const sectionLinks = <ul>{chapters.map(({ section, subsections }) => <li key={section.id}>
    <SectionLink section={section} />
    {subsections.length > 0 && <ul>{subsections.map(subsection => <li key={subsection.id}><SectionLink section={subsection} /></li>)}</ul>}
  </li>)}</ul>
  const photo = openings[page]
  const longRead = page === 'understand' || page === 'defend' || page === 'faq' || page === 'companions'
  const next = editorial[language].home.sections.find(section => section.id === nextPage[page])

  return <div className={`journey journey-${page}`}
    data-copied={t(language, 'copied')} data-link-copied={t(language, 'linkCopied')} data-text-copied={t(language, 'textCopied')}>
    {longRead && <div className="progress" aria-hidden="true"><span /></div>}
    <header className={photo ? 'opening has-photo' : 'opening'}>
      {photo && <figure className="opening-photo">
        <Picture id={photo} sizes="100vw" priority />
        <figcaption><PhotoCredit id={photo} /></figcaption>
      </figure>}
      <div className="wrap opening-inner">
        <h1>{title}</h1>
        {page === 'about' && <p className="opening-meta">{t(language, 'lastUpdated')}: <time dateTime={editorialUpdated}>{formatDate(language, editorialUpdated)}</time></p>}
      </div>
    </header>

    {page === 'act'
      ? <nav className="jump" aria-label={contents}>
        <ul className="wrap">{Object.entries(actNav).map(([id, label]) => <li key={id}>
          <a href={`#${id}`}>{local(label, language)}</a>
        </li>)}</ul>
      </nav>
      : <details className="section-index-mobile wrap">
        <summary>{contents}</summary>
        <nav aria-label={contents}>{sectionLinks}</nav>
      </details>}

    <div className="wrap reading-layout">
      {page !== 'act' && <nav className="section-index" aria-label={contents}>
        <p>{contents}</p>
        {sectionLinks}
      </nav>}
      <article className={`reading page-${page}`} aria-label={title}>
        {intro && <div className="prose standfirst"><Markdown>{intro}</Markdown></div>}
        {page === 'act' && <div className="act-quick-links">
          {['meals', 'recipes', 'groceries', 'labels'].map(id => <a href={`#${id}`} key={id}>{local(actNav[id], language)}</a>)}
        </div>}
        {page === 'faq' && <Filter label={t(language, 'filterFaq')} items=".page-faq > .reading-chapter" />}
        {chapters.map(({ section, subsections }) => {
          const ActTool = page === 'act' ? actTools[section.id] : undefined
          const speakers = speakersIn(subsections.map(subsection => subsection.markdown).join('\n'))
          const subheadings = subsections.map(subsection => <ReadingSection key={subsection.id} section={subsection}
            shareable={page === 'defend' && speakers.length > 0} speakers={speakers} />)
          return <div className={`reading-chapter chapter-${section.id}`} key={section.id}>
            <ReadingSection section={section} shareable={page === 'faq'} speakers={speakers}>
              {page === 'act' && section.id === 'alternatives' && <Filter
                label={local(['Find a replacement','Cerca un’alternativa','Busca una alternativa'], language)}
                items=".act-swaps > div" />}
              {ActTool && <ActTool />}
              {optionalReadings.has(section.id) && subheadings}
            </ReadingSection>
            {page === 'defend' && section.id === 'conversations' &&
              <Filter label={t(language, 'filterDefend')} items=".chapter-conversations > .reading-subsection" />}
            {!optionalReadings.has(section.id) && subheadings}
          </div>
        })}
      </article>
    </div>

    {(page === 'understand' || page === 'defend') &&
      <div className="route-switcher"><div className="wrap"><ReaderLinks /></div></div>}
    {next && <div className="next-step">
      <a className="wrap next-link" href={href(language, next.id)}>
        <span className="next-label">{t(language, 'next')}</span>
        <span className="next-title">{next.title}</span>
        <span className="next-summary">{page === 'act' ? local([
          'Animals are still being exploited. Find out how to stand with them and challenge the system that uses them.',
          'Gli animali continuano a essere sfruttati. Scopri come stare dalla loro parte e contrastare il sistema che li usa.',
          'Los animales siguen siendo explotados. Descubre cómo ponerte de su lado y enfrentarte al sistema que los utiliza.',
        ], language) : next.markdown}</span>
      </a>
    </div>}
  </div>
}
