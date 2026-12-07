import { ArrowLeft, ArrowRight, MessageCircle, Wrench } from 'lucide-react'
import { PageShare } from '../components/PageShare'
import { ActHeading } from '../components/ActHeading'
import { ResourceCoverage, ResourceExternalLink } from '../components/ActResource'
import { StepVisual, byReaderLanguage } from '../components/ActVisuals'
import { useLang } from '../components/Context'
import { Markdown } from '../components/Editorial'
import { resourcesById } from '../data/act/resources'
import { actContent } from '../data/actContent'
import { actModules, actStepPath, formerStepPaths, stepCategory, stepResources, type ActModule } from '../data/actGuide'
import { href } from '../data/navigation'
import { actText } from '../i18n/act'
import { local } from '../types'

const shownPerStep = 3

function StepList({ step }: { step?: ActModule }) {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const { sections } = actContent[language].start
  return <ol className="act-step-list">
    {actModules.map(id => <li key={id} data-step-item={id}>
      <a href={href(language, actStepPath(id))} id={step ? undefined : id}
        data-step-link={id} aria-current={id === step ? 'step' : undefined}>
        {sections.find(section => section.id === id)!.title}
        {/* Revealed by enhance for steps already opened, once the reader asks the guide to remember; shown as a ✓ marker. */}
        <span className="sr-only" data-step-visited hidden> ({label('guideVisited')})</span>
      </a>
    </li>)}
  </ol>
}

/** Resume and forget controls, revealed by src/enhanceAct.ts only when a step is saved on this device. */
export function ResumeControls() {
  const language = useLang()
  const { sections } = actContent[language].start
  const steps = Object.fromEntries(actModules.map(id => [id, [href(language, actStepPath(id)), sections.find(section => section.id === id)!.title]]))
  return <div className="act-resume" data-resume-controls data-steps={JSON.stringify(steps)} hidden>
    <a className="act-link" data-resume data-template={actText(language, 'guideResume') + ': {step}'}>{actText(language, 'guideResume')}</a>
    <button type="button" className="act-link" data-forget>{actText(language, 'guideForget')}</button>
  </div>
}

function GuideOverview() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const { sections, title, intro } = actContent[language].start
  const today = sections.find(section => section.id === 'today')!
  return <>
    <ActHeading title={title} intro={intro}><PageShare path="act/start" /></ActHeading>
    <div className="wrap act-onboarding-layout">
      <section aria-labelledby="today" className="act-today">
        <h2 id="today" tabIndex={-1}>{today.title}</h2>
        <div className="prose"><Markdown>{today.markdown}</Markdown></div>
        <div className="act-onboarding-actions">
          <a className="button primary" href={href(language, actStepPath(actModules[0]))}>{label('guideBegin')} <ArrowRight size={18} aria-hidden /></a>
          <ResumeControls />
        </div>
      </section>
      <div className="act-overview-side">
        <nav className="act-step-index" aria-labelledby="act-steps">
          <h2 id="act-steps">{label('guideSteps')}</h2>
          <StepList />
          {Object.entries(formerStepPaths).map(([id, destination]) => <p className="act-moved" key={id} id={id} data-destination={href(language, actStepPath(destination))}>
            <a href={href(language, actStepPath(destination))}>{sections.find(section => section.id === destination)!.title}</a>
          </p>)}
        </nav>
        <a className="act-help-link" href={href(language, actStepPath('support'))}><MessageCircle size={18} aria-hidden /> {label('guideHelp')}</a>
      </div>
    </div>
  </>
}

function StepResources({ step }: { step: ActModule }) {
  const language = useLang()
  const choices = stepResources[step].map(id => resourcesById.get(id)).filter(resource => resource !== undefined)
    .sort(byReaderLanguage(language))
  if (!choices.length) return null
  const shown = choices.length > shownPerStep + 1 ? choices.slice(0, shownPerStep) : choices
  const category = stepCategory[step]
  return <section className="act-step-resources" aria-labelledby="step-resources">
    <h2 id="step-resources">{actText(language, 'guideResources')}</h2>
    <ul>
      {shown.map(resource => <li key={resource.id}>
        <ResourceExternalLink resource={resource} action={local(resource.useCase, language)} />
        <p>{resource.name} · {local(resource.description, language)}</p>
        <p className="resource-coverage"><ResourceCoverage resource={resource} /> · {actText(language, resource.access)}</p>
      </li>)}
    </ul>
    {category && <a className="act-link" href={href(language, 'act/resources') + '?category=' + category}>{actText(language, 'guideMore')} <ArrowRight size={16} aria-hidden /></a>}
  </section>
}

export function ActOnboarding({ step }: { step?: ActModule }) {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  if (!step) return <GuideOverview />
  const { title, sections } = actContent[language].start
  const section = sections.find(section => section.id === step)!
  const index = actModules.indexOf(step)
  const previous = actModules[index - 1]
  const next = actModules[index + 1]
  const stepTitle = (id: ActModule) => sections.find(section => section.id === id)!.title
  const sequence = label('guideSequence').replace('{current}', String(index + 1)).replace('{total}', String(actModules.length))
  return <>
    <ActHeading title={section.title} parent={{ title, path: 'act/start' }} indicator={sequence} />
    <div className="wrap act-onboarding-layout act-step-layout" data-onboarding-step={step}>
      <nav className="act-step-index" aria-label={label('guideSteps')}>
        <details data-step-overview>
          <summary>
            <span>{label('guideSteps')}</span>
            {/* Position in the guide, not a score: the same eight marks for everyone. */}
            <span className="act-step-track" aria-hidden>{actModules.map((id, position) => <span key={id} className={position === index ? 'is-current' : undefined} />)}</span>
          </summary>
          <StepList step={step} />
        </details>
      </nav>
      <div className="act-step-main">
        <div className="prose"><Markdown>{section.markdown}</Markdown></div>
        <StepVisual step={step} />
        <StepResources step={step} />
        <nav className="act-step-nav" aria-label={label('guideNavigation')}>
          {previous ? <a className="act-link" href={href(language, actStepPath(previous))}><ArrowLeft size={16} aria-hidden />
            <span>{label('guideBack')}: {stepTitle(previous)}</span>
          </a> : <a className="act-link" href={href(language, 'act/start#today')}><ArrowLeft size={16} aria-hidden />{label('guideOverview')}</a>}
          {next && <a className="button primary" href={href(language, actStepPath(next))}>
            <span>{label('guideNext')}: {stepTitle(next)}</span><ArrowRight size={16} aria-hidden />
          </a>}
        </nav>
        <div className="act-step-footer">
          <button type="button" className="act-link" data-save-step data-saved={label('guideSavedButton')} hidden>{label('guideRemember')}</button>
          <p className="resource-coverage" role="status" data-step-save-status data-label={label('guideRemembered')} />
          {step !== 'support' && <a className="act-help-link" href={href(language, actStepPath('support'))}><MessageCircle size={18} aria-hidden /> {label('guideHelp')}</a>}
          <a className="act-help-link" href={href(language, 'act') + '#quick-reference'}><Wrench size={18} aria-hidden /> {label('guideTools')}</a>
        </div>
      </div>
    </div>
  </>
}
