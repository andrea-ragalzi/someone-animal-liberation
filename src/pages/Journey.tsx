import { useEffect } from 'react'
import { editorial, type EditorialPage } from '../data/chapters'
import { href, type PhotoId } from '../data/navigation'
import { readerRoutes, t } from '../i18n/messages'
import { useLang } from '../components/Context'
import { AnimalPortrait, DocumentaryPhoto, Markdown, PhotoCredit, Picture, speakersIn } from '../components/Editorial'
import { local, type Journey } from '../types'
import { contact, editorialUpdated, introVideo } from '../data/site'
import { GroupFinder } from '../components/GroupFinder'
import { PageShare } from '../components/PageShare'
import { formatDate } from '../lib/core'

type Section = typeof editorial.en.understand.sections[number]
type ReadingPage = Exclude<EditorialPage, 'home' | 'directory' | 'act'>

/** "PT3M42S" → "3:42", so the visible length and the machine-readable one share a source. */
const clock = (duration: string) => {
  const [, minutes = '0', seconds = '0'] = /PT(?:(\d+)M)?(?:(\d+)S)?/.exec(duration) ?? []
  return `${minutes}:${seconds.padStart(2, '0')}`
}

function IntroFilm() {
  const language = useLang()
  useEffect(() => {
    let mounted = true
    void import('../enhance').then(({ enhance }) => { if (mounted) enhance() })
    return () => { mounted = false }
  }, [])

  const { embed, page, duration } = local(introVideo, language)
  const title = t(language, 'videoTitle')

  return <section className="film" id="film" aria-labelledby="film-title">
    <div className="wrap film-inner">
      <div className="film-intro">
        <h2 id="film-title" className="film-title">{t(language, 'videoHeadline')}</h2>
        <p className="film-lede">{t(language, 'videoLede')}</p>
      </div>
      <p className="intro-video-warning" id="intro-video-warning">{t(language, 'videoWarning')}</p>
      <figure className="intro-video" data-video={embed} aria-label={title}>
        <div className="intro-video-preview">
          <div className="intro-video-stage">
            <Picture id="sheep-pair" sizes="(min-width: 64rem) 46vw, 100vw" className="intro-video-cover" />
          </div>
          <button type="button" className="intro-video-play" hidden data-video-play aria-describedby="intro-video-warning">
            <span className="intro-video-icon" aria-hidden="true" />
            <span className="intro-video-cta">{t(language, 'videoPlay')} · <time dateTime={duration}>{clock(duration)}</time></span>
          </button>
          <p className="intro-video-next" hidden data-video-next>
            <span>{t(language, 'videoNextLabel')}:</span> <a href={href(language, 'understand')}>{t(language, 'videoNext')}</a>
          </p>
        </div>
        <figcaption className="intro-video-credits">
          <span>{title}</span>
          <PhotoCredit id="sheep-pair" />
        </figcaption>
      </figure>
      <div className="film-links">
        <a className="intro-video-source" href={page} rel="noopener" data-resource-external="3-minute-movie">
          {t(language, 'videoLink')} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  </section>
}

export function Home() {
  const language = useLang()
  const { title, intro, sections } = editorial[language].home
  const watch = sections.find(section => section.id === 'watch')!
  const { duration } = local(introVideo, language)

  return <>
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-stage">
        <div className="wrap hero-heading">
          <h1 id="home-title" className="hero-title">{title}</h1>
          <p className="hero-subtitle">{t(language, 'heroSubtitle')}</p>
          {/* Without JavaScript the link leads to the film section and its external fallback. */}
          <div className="hero-actions">
            <div className="hero-film-group">
              <a className="hero-film" href="#film" data-video-start aria-describedby="hero-warning">
                <span className="hero-film-icon" aria-hidden="true" />
                <span>{t(language, 'videoPlay')} · <time dateTime={duration}>{clock(duration)}</time></span>
              </a>
              <p className="hero-warning" id="hero-warning">{t(language, 'videoWarning')}</p>
            </div>
            <a className="hero-skip" href="#journeys">{t(language, 'chooseRoute')} <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <figure className="hero-media">
          <Picture id="horizon" sizes="100vw" className="hero-image" priority />
          <figcaption className="wrap hero-caption">
            <span>{t(language, 'heroCaption')}</span>
            <PhotoCredit id="horizon" />
          </figcaption>
        </figure>
      </div>
    </section>

    <IntroFilm key={language} />

    <div className="home-paths">
      <div className="wrap home-paths-inner">
        <ReaderLinks />
        <p id="history" className="moved-chapter"><a href={href(language, 'defend#collective-change')}>
          {editorial[language].defend.sections.find(section => section.id === 'collective-change')!.title}
        </a></p>
      </div>
    </div>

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

    <section className="closing" aria-labelledby="closing-title">
      <div className="wrap closing-inner">
        <p className="closing-commitment">{t(language, 'pathTitle')}</p>
        <h2 id="closing-title" className="closing-title">{watch.title}</h2>
        <div className="prose closing-watch"><Markdown>{watch.markdown}</Markdown></div>
      </div>
    </section>
  </>
}

// The first three routes name the three core readers; community and resources serve all of them.
function ReaderLinks() {
  const language = useLang()
  const route = ({ destination, audience, action }: typeof readerRoutes[number]) => <li key={destination} className={`reader-route reader-route--${destination}`}>
    <a href={href(language, destination)}>
      <span className="reader-destination">{editorial[language].home.sections.find(section => section.id === destination)!.title}</span>
      <span className="reader-audience">{local(audience, language)}</span>
      <span className="reader-question">{local(action, language)}</span>
      <span className="reader-arrow" aria-hidden="true" />
    </a>
  </li>
  return <nav className="reader-routes" id="journeys" tabIndex={-1} aria-labelledby="paths-title">
    <h2 id="paths-title">{t(language, 'readerRoutes')}</h2>
    <ul className="reader-core">{readerRoutes.slice(0, 3).map(route)}</ul>
    <p className="reader-shared-label" id="shared-routes">{t(language, 'sharedRoutes')}</p>
    <ul className="reader-shared" aria-labelledby="shared-routes">{readerRoutes.slice(3).map(route)}</ul>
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
  'public-action', 'animal-care', 'campaigns-local', 'media-work', 'skilled-work', 'sustain-team',
])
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

const openings: Partial<Record<ReadingPage, PhotoId>> = { understand: 'sheep-pair', defend: 'herd' }
const nextPage: Partial<Record<ReadingPage, Journey>> = { faq: 'act', watch: 'understand', companions: 'defend', about: 'understand' }

export function JourneyPage({ page }: { page: ReadingPage }) {
  // Prerendered pages are enhanced by main.tsx. The client fallback mounts the same guide in development.
  useEffect(() => {
    let mounted = true
    void import('../enhance').then(({ enhance }) => { if (mounted) enhance() })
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
  const longRead = page === 'understand' || page === 'defend' || page === 'tools' || page === 'faq' || page === 'companions'
  const moved = page === 'defend' ? editorial[language].tools.sections.filter(section =>
    section.level === 3 || ['conversations', 'flowchart', 'campaigns', 'sustainability', 'follow-up'].includes(section.id)) : []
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
        {page === 'defend' && <div className="opening-actions">
          <a className="button primary" href="#find-groups">{t(language, 'directoryAction')}</a>
          <a className="act-link" href="#independent-action">{sections[0].title}</a>
        </div>}
        {page === 'understand' && <PageShare path="understand" />}
        {page === 'about' && <p className="opening-meta">{t(language, 'lastUpdated')}: <time dateTime={editorialUpdated}>{formatDate(language, editorialUpdated)}</time></p>}
      </div>
    </header>

    {longRead && <details className="section-index-mobile wrap">
      <summary>{contents}</summary>
      <nav aria-label={contents}>{sectionLinks}</nav>
    </details>}

    <div className={longRead ? 'wrap reading-layout' : 'wrap page-body'}>
      {longRead && <nav className="section-index" aria-label={contents}>
        <p>{contents}</p>
        {sectionLinks}
      </nav>}
      <article className={`reading page-${page}`} aria-label={title}>
        {moved.map(section => <p key={section.id} id={section.id} className="moved-chapter">
          <a href={href(language, `tools#${section.id}`)}>{section.title} · {t(language, 'activistTools')}</a>
        </p>)}
        {intro && <div className="prose standfirst"><Markdown>{intro}</Markdown></div>}
        {page === 'defend' && <section className="group-finder-section" id="find-groups" aria-labelledby="find-groups-title">
          <h2 id="find-groups-title" tabIndex={-1}>{t(language, 'groupsTitle')}</h2>
          <p>{t(language, 'groupsLede')}</p>
          <GroupFinder level={3} limit={6} />
          <p className="directory-full"><a href={href(language, 'directory')}>{t(language, 'groupsFull')}</a></p>
        </section>}
        {page === 'faq' && <Filter label={t(language, 'filterFaq')} items=".page-faq > .reading-chapter" />}
        {chapters.map(({ section, subsections }) => {
          const speakers = speakersIn(subsections.map(subsection => subsection.markdown).join('\n'))
          const subheadings = subsections.map(subsection => <ReadingSection key={subsection.id} section={subsection}
            shareable={page === 'tools' && speakers.length > 0} speakers={speakers} />)
          return <div className={`reading-chapter chapter-${section.id}`} key={section.id}>
            <ReadingSection section={section} shareable={page === 'faq'} speakers={speakers}>
              {page === 'defend' && section.id === 'contribute' &&
                <DocumentaryPhoto id="cube-outreach" caption={t(language, 'photoCubeCaption')} />}
              {page === 'about' && section.id === 'contribute' && <ul className="prose contact-links">
                {contact.email && <li><a href={`mailto:${contact.email}`} data-analytics-contact="email">{contact.email}</a></li>}
                {contact.instagram && <li><a href={contact.instagram} data-analytics-contact="instagram">Instagram</a></li>}
                <li><a href={`${contact.repository}/issues/new`} data-analytics-contact="github">{local(['Send feedback or suggest a resource on GitHub', 'Invia un commento o suggerisci una risorsa su GitHub', 'Envía comentarios o sugiere un recurso en GitHub'], language)}</a></li>
                <li><a href={`${contact.repository}/pulls`} data-analytics-contact="github">{local(['Contribute corrections or translations on GitHub', 'Contribuisci con correzioni o traduzioni su GitHub', 'Colabora con correcciones o traducciones en GitHub'], language)}</a></li>
              </ul>}
              {optionalReadings.has(section.id) && subheadings}
            </ReadingSection>
            {page === 'tools' && section.id === 'conversations' &&
              <Filter label={t(language, 'filterTools')} items=".chapter-conversations > .reading-subsection" />}
            {!optionalReadings.has(section.id) && subheadings}
          </div>
        })}
      </article>
    </div>

    {next && <div className="next-step">
      <a className="wrap next-link" href={href(language, next.id)}>
        <span className="next-label">{t(language, 'next')}</span>
        <span className="next-title">{next.title}</span>
        <span className="next-summary">{next.markdown}</span>
      </a>
    </div>}
  </div>
}
