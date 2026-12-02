import { ArrowRight } from 'lucide-react'
import { editorial, type EditorialPage } from '../data/chapters'
import { href } from '../data/navigation'
import { t } from '../i18n/messages'
import { useLang } from '../components/Context'
import { AnimalPortrait, Markdown } from '../components/Editorial'
import { PageIntro } from '../components/Intro'

export function Home() {
  const language = useLang()
  const { title, intro, sections } = editorial[language].home
  const paths = sections.filter(section => section.id !== 'watch')
  const watch = sections.find(section => section.id === 'watch')
  return <section className="cover">
    <div className="wrap cover-inner">
      <div className="cover-copy">
        <hgroup className="cover-heading">
          <h1>{title}</h1>
          <p className="cover-tagline">{t(language, 'tagline')}</p>
          <p className="cover-subtitle">{t(language, 'subtitle')}</p>
        </hgroup>
        <div className="prose cover-prose"><Markdown>{intro}</Markdown></div>
        <div className="home-paths" id="journeys">
          {paths.map(section => <section key={section.id} className="home-path">
            <h2><a href={href(language, section.id)}>{section.title}<ArrowRight size={18} aria-hidden /></a></h2>
            <div className="prose"><Markdown>{section.markdown}</Markdown></div>
          </section>)}
        </div>
        {watch && <div className="prose home-watch"><Markdown>{watch.markdown}</Markdown></div>}
      </div>
      <AnimalPortrait id="cow" />
    </div>
  </section>
}

type Section = typeof editorial.en.understand.sections[number]

function SectionLink({ section }: { section: Section }) {
  return <a href={`#${section.id}`}>{section.title}</a>
}

function ReadingSection({ section }: { section: Section }) {
  const Heading = section.level === 2 ? 'h2' : 'h3'
  return <section className={section.level === 2 ? 'reading-section' : 'reading-subsection'} aria-labelledby={section.id}>
    <Heading id={section.id} tabIndex={-1}>{section.title}</Heading>
    {section.id === 'happy-hen' && <AnimalPortrait id="hen" />}
    <div className="prose"><Markdown>{section.markdown}</Markdown></div>
  </section>
}

export function JourneyPage({ page }: { page: Exclude<EditorialPage, 'home'> }) {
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

  return <>
    <PageIntro title={title}>{intro && <div className="prose journey-opening"><Markdown>{intro}</Markdown></div>}</PageIntro>
    <div className="wrap page-body reading-layout">
      <nav className="section-index" aria-label={contents}>
        <p>{contents}</p>
        {sectionLinks}
      </nav>
      <details className="section-index-mobile">
        <summary>{contents}</summary>
        <nav aria-label={contents}>{sectionLinks}</nav>
      </details>
      <article className={`reading page-${page}`} aria-label={title}>
        {chapters.map(({ section, subsections }) => <div className="reading-chapter" key={section.id}>
          <ReadingSection section={section} />
          {subsections.map(subsection => <ReadingSection key={subsection.id} section={subsection} />)}
        </div>)}
      </article>
    </div>
  </>
}
