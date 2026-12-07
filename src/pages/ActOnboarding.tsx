import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react'
import { ActHeading } from '../components/ActHeading'
import { ResourceCoverage, ResourceExternalLink } from '../components/ActResource'
import { useLang } from '../components/Context'
import { Markdown } from '../components/Editorial'
import { resourcesById } from '../data/act/resources'
import { actContent } from '../data/actContent'
import { actModules, actStepPath, formerStepPaths, stepResources, type ActModule } from '../data/actGuide'
import { href } from '../data/navigation'
import { actText } from '../i18n/act'
import { local } from '../types'

function StepList({ step }: { step?: ActModule }) {
  const language = useLang()
  const { sections } = actContent[language].start
  return <ol className="act-step-list">
    {actModules.map(id => <li key={id}><a href={href(language, actStepPath(id))} id={step ? undefined : id}
      data-step-link={id} aria-current={id === step ? 'step' : undefined}>
      {sections.find(section => section.id === id)!.title}
    </a></li>)}
  </ol>
}

function GuideOverview() {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const { sections, title, intro } = actContent[language].start
  const today = sections.find(section => section.id === 'today')!
  return <>
    <ActHeading title={title} intro={intro} />
    <div className="wrap act-onboarding-layout">
      <section aria-labelledby="today" className="act-today">
        <h2 id="today" tabIndex={-1}>{today.title}</h2>
        <div className="prose"><Markdown>{today.markdown}</Markdown></div>
        <div className="act-onboarding-actions">
          <a className="button primary" href={href(language, actStepPath(actModules[0]))}>{label('guideBegin')} <ArrowRight size={18} aria-hidden /></a>
          <div data-resume-controls hidden>
            <a className="act-link" data-resume>{label('guideResume')}</a>
            <button type="button" className="act-link" data-forget>{label('guideForget')}</button>
          </div>
        </div>
      </section>
      <nav className="act-step-index" aria-labelledby="act-steps">
        <h2 id="act-steps">{label('guideSteps')}</h2>
        <StepList />
        {Object.entries(formerStepPaths).map(([id, destination]) => <p className="act-moved" key={id} id={id} data-destination={href(language, actStepPath(destination))}>
          <a href={href(language, actStepPath(destination))}>{sections.find(section => section.id === destination)!.title}</a>
        </p>)}
      </nav>
    </div>
  </>
}

function StepResources({ step }: { step: ActModule }) {
  const language = useLang()
  const choices = stepResources[step].map(id => resourcesById.get(id)).filter(resource => resource !== undefined)
  if (!choices.length) return null
  return <section className="act-step-resources" aria-labelledby="step-resources">
    <h2 id="step-resources">{actText(language, step === 'support' ? 'supportOptions' : 'guideResources')}</h2>
    <ul>
      {choices.map(resource => <li key={resource.id}>
        <ResourceExternalLink resource={resource} action={local(resource.joinLabel ?? resource.useCase, language)} />
        <p>{!resource.joinLabel && <>{resource.name} · </>}{local(resource.description, language)}</p>
        <p className="resource-coverage"><ResourceCoverage resource={resource} /> · {actText(language, resource.access)}</p>
        {step === 'support' && <p className="resource-coverage">{local(resource.limitations, language)}</p>}
      </li>)}
    </ul>
    {step === 'support' && <a className="act-link" href={href(language, 'act/resources') + '?type=support#resource-filters'}>{actText(language, 'filterSupport')} <ArrowRight size={16} aria-hidden /></a>}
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
  return <>
    <ActHeading title={section.title} parent={{ title, path: 'act/start' }}
      indicator={label('guideSequence').replace('{current}', String(index + 1)).replace('{total}', String(actModules.length))} />
    <div className="wrap act-onboarding-layout act-step-layout" data-onboarding-step={step}>
      <nav className="act-step-index" aria-label={label('guideSteps')}>
        <details data-step-overview>
          <summary>{label('guideOverview')}</summary>
          <StepList step={step} />
        </details>
      </nav>
      <div className="act-step-main">
        <div className="prose"><Markdown>{section.markdown}</Markdown></div>
        <StepResources step={step} />
        <nav className="act-step-nav" aria-label={label('guideNavigation')}>
          {previous ? <a className="act-link" href={href(language, actStepPath(previous))}><ArrowLeft size={16} aria-hidden />
            <span>{label('guideBack')}: {stepTitle(previous)}</span>
          </a> : <a className="act-link" href={href(language, 'act/start#today')}><ArrowLeft size={16} aria-hidden />{label('guideOverview')}</a>}
          {next ? <a className="button primary" href={href(language, actStepPath(next))}>
            <span>{label('guideNext')}: {stepTitle(next)}</span><ArrowRight size={16} aria-hidden />
          </a> : <a className="button primary" href={href(language, 'defend')}>{label('defend')}<ArrowRight size={16} aria-hidden /></a>}
        </nav>
        <button type="button" className="act-link" data-save-step hidden>{label('guideSave')}</button>
        <p className="resource-coverage" role="status" data-step-save-status data-label={label('guideSaved')} />
        {step === 'what-changes' && <a className="act-link" href={href(language, actStepPath('support'))}>{label('guideSupport')} <ArrowDown size={16} aria-hidden /></a>}
      </div>
    </div>
  </>
}
