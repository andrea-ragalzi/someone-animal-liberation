// Purpose-built visuals for the Act onboarding steps. They render to static HTML (no hydration),
// use only text, borders and a few functional icons, and read in a sensible order without CSS.
import { Apple, ArrowRight, Bean, Carrot, Nut, Wheat, type LucideIcon } from 'lucide-react'
import { Fragment } from 'react'
import { useLang } from './Context'
import { ResourceCoverage, ResourceExternalLink, displayNames } from './ActResource'
import { publishedResources, resourcesById, type ExternalResource } from '../data/act/resources'
import { basket, labelKey, labels, materialHeadings, materials, meals, nutritionLater, nutritionNow, responsibilities, responsibilityLink, scenarios, sealText, type LabelMark } from '../data/act/visuals'
import type { ActModule } from '../data/actGuide'
import { href } from '../data/navigation'
import { actText } from '../i18n/act'
import { local, type Language } from '../types'

type Key = Parameters<typeof actText>[1]
const useLabel = () => {
  const language = useLang()
  return (key: Key) => actText(language, key)
}

/**
 * Resources in the reader's language come first, then English (the most widely read second language),
 * then the rest. The editorial order is kept within each group and nothing is hidden.
 */
const languageRank = (resource: ExternalResource, language: Language) =>
  resource.languages.includes(language) ? 2 : resource.languages.includes('en') ? 1 : 0
export const byReaderLanguage = (language: Language) => (a: ExternalResource, b: ExternalResource) =>
  languageRank(b, language) - languageRank(a, language)

/** Lucide has no tofu icon; a plain block drawn in the same stroke style keeps the six groups consistent. */
function Block({ size = 22, strokeWidth = 1.6 }: { size?: number; strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" aria-hidden>
    <path d="M4 9l8-4 8 4v7l-8 4-8-4z" /><path d="M4 9l8 4 8-4M12 13v7" />
  </svg>
}
const basketIcons: Record<typeof basket[number]['id'], LucideIcon | typeof Block> = { legumes: Bean, grains: Wheat, vegetables: Carrot, fruit: Apple, nuts: Nut, soya: Block }

function Basket() {
  const language = useLang()
  const label = useLabel()
  return <section className="act-visual act-basket" aria-labelledby="visual-basket">
    <h2 id="visual-basket">{label('basketTitle')}</h2>
    <ul>
      {basket.map(item => {
        const Icon = basketIcons[item.id]
        return <li key={item.id}>
          <Icon size={22} strokeWidth={1.6} aria-hidden />
          <span><strong>{local(item.name, language)}</strong> {local(item.examples, language)}</span>
        </li>
      })}
    </ul>
    <p className="act-visual-note">{label('basketNote')}</p>
  </section>
}

function Meals() {
  const language = useLang()
  const label = useLabel()
  return <section className="act-visual act-meals" aria-labelledby="visual-meals">
    <h2 id="visual-meals">{label('mealsTitle')}</h2>
    <ul>
      {meals.map(meal => <li key={meal.id}>
        <h3>{local(meal.name, language)}</h3>
        <p className="act-formula">{meal.parts.map((part, index) => <Fragment key={index}>
          {index > 0 && <span className="act-plus" aria-hidden>+</span>}
          {index > 0 && <span className="sr-only">, </span>}
          <span>{local(part, language)}</span>
        </Fragment>)}</p>
      </li>)}
    </ul>
    <p className="act-visual-note">{label('mealsMore')}</p>
  </section>
}

function Nutrition() {
  const language = useLang()
  const label = useLabel()
  return <div className="act-visual act-nutrition">
    <section className="act-nutrition-now" aria-labelledby="visual-nutrition">
      <h2 id="visual-nutrition">{label('nutritionNowTitle')}</h2>
      <ul>
        {nutritionNow.map(item => <li key={item.id} className={item.key ? 'is-key' : undefined}>
          <strong>{local(item.title, language)}</strong>
          <span>{local(item.text, language)}</span>
        </li>)}
      </ul>
    </section>
    <section className="act-nutrition-later" aria-labelledby="visual-nutrition-later">
      <h2 id="visual-nutrition-later">{label('nutritionLaterTitle')}</h2>
      <ul>{nutritionLater.map((item, index) => <li key={index}>{local(item, language)}</li>)}</ul>
      <a className="act-link" href={href(language, 'act/nutrition')}>{label('nutritionLaterAction')} <ArrowRight size={16} aria-hidden /></a>
    </section>
    <p className="act-visual-note">{label('nutritionClinician')}</p>
  </div>
}

function Seal({ kind }: { kind: 'vegan' | 'cruelty-free' }) {
  const language = useLang()
  return <span className={'act-seal act-seal-' + kind}>
    <span>{local(sealText[kind], language)}</span>
    <span className="sr-only"> ({local(sealText.example, language)})</span>
  </span>
}

function Swatch({ mark }: { mark: typeof labelKey[number]['mark'] }) {
  if (mark === 'vegan-seal') return <Seal kind="vegan" />
  if (mark === 'cruelty-free-seal') return <Seal kind="cruelty-free" />
  return <span className={'act-swatch label-' + mark} aria-hidden>Abc</span>
}

function Labels() {
  const language = useLang()
  const label = useLabel()
  const markName = (mark: LabelMark) => local(labelKey.find(entry => entry.mark === mark)!.title, language)
  return <section className="act-visual act-labels" aria-labelledby="visual-labels">
    <h2 id="visual-labels">{label('labelTitle')}</h2>
    <p className="act-visual-note">{label('labelIntro')}</p>
    <div className="act-packages">
      {labels.map(pack => <figure className="act-package" key={pack.id}>
        <figcaption>
          <span className="act-package-name">{local(pack.product, language)}</span>
          {pack.seal && <Seal kind={pack.seal} />}
        </figcaption>
        <p className="act-package-ingredients">
          <strong>{local(pack.heading, language)}: </strong>
          {pack.ingredients.map((segment, index) => segment.mark
            ? <mark key={index} className={'label-' + segment.mark}>{local(segment.text, language)}<span className="sr-only"> ({markName(segment.mark)})</span></mark>
            : <Fragment key={index}>{local(segment.text, language)}</Fragment>)}
        </p>
        {pack.footer && <p className="act-package-footer">
          <mark className={'label-' + pack.footer.mark}>{local(pack.footer.text, language)}<span className="sr-only"> ({markName(pack.footer.mark!)})</span></mark>
        </p>}
        <p className="act-package-verdict">{local(pack.verdict, language)}</p>
      </figure>)}
    </div>
    <h3>{label('labelKey')}</h3>
    <dl className="act-label-key">
      {labelKey.map(entry => <div key={entry.mark}>
        <dt><Swatch mark={entry.mark} /> {local(entry.title, language)}</dt>
        <dd>{local(entry.text, language)}</dd>
      </div>)}
    </dl>
  </section>
}

function Materials() {
  const language = useLang()
  const label = useLabel()
  const avoid = local(materialHeadings.avoid, language)
  const choose = local(materialHeadings.choose, language)
  return <section className="act-visual act-materials" aria-labelledby="visual-materials">
    <h2 id="visual-materials">{label('materialsTitle')}</h2>
    <div className="act-materials-head" aria-hidden><span /><span>{avoid}</span><span>{choose}</span></div>
    <ul>
      {materials.map(row => <li key={row.id}>
        <h3><a href={href(language, row.path)}>{local(row.area, language)}</a></h3>
        <p className="act-avoid"><span className="act-materials-label">{avoid}: </span>{local(row.avoid, language)}</p>
        <p className="act-choose"><span className="act-materials-label">{choose}: </span>{local(row.choose, language)}</p>
      </li>)}
    </ul>
  </section>
}

function Scenarios() {
  const language = useLang()
  const label = useLabel()
  return <section className="act-visual act-scenarios" aria-labelledby="visual-scenarios">
    <h2 id="visual-scenarios">{label('scenariosTitle')}</h2>
    <ul>
      {scenarios.map(scenario => {
        const resource = scenario.resource ? resourcesById.get(scenario.resource) : undefined
        return <li key={scenario.id}>
          <h3>{local(scenario.title, language)}</h3>
          <ul>{scenario.tips.map((tip, index) => <li key={index}>{local(tip, language)}</li>)}</ul>
          {resource && <ResourceExternalLink resource={resource} action={local(resource.useCase, language)} />}
          {scenario.path && <a className="act-link" href={href(language, scenario.path)}>{label('scenarioMore')}<span className="sr-only">: {local(scenario.title, language)}</span> <ArrowRight size={16} aria-hidden /></a>}
        </li>
      })}
    </ul>
  </section>
}

export const supportProgrammes = (language: Language) => publishedResources
  .filter(resource => resource.supportMode)
  .sort(byReaderLanguage(language))

/** Languages offered across all support programmes, from the registry, for the landing page summary. */
export function supportLanguageSummary(language: Language) {
  const names = displayNames(language, 'language')
  const codes = [...new Set(supportProgrammes(language).flatMap(resource => resource.languages))]
  const list = codes.map(code => names.of(code)!)
  return new Intl.ListFormat(language, { type: 'conjunction' }).format(list)
}

function SupportProgramme({ resource }: { resource: ExternalResource }) {
  const language = useLang()
  const label = useLabel()
  const languages = displayNames(language, 'language')
  return <li id={'support-' + resource.id}>
    <div className="act-support-name">
      <h4>{resource.name}</h4>
      <p>{local(resource.useCase, language)}</p>
      <ResourceExternalLink resource={resource} />
    </div>
    <dl>
      <div><dt>{label('supportFormat')}</dt><dd>{local(resource.supportFormat!, language)}</dd></div>
      <div><dt>{label('supportLanguages')}</dt><dd>{resource.languages.map(code => languages.of(code)).join(', ')}</dd></div>
      <div><dt>{label('supportWhere')}</dt><dd><ResourceCoverage resource={resource} part="geography" /></dd></div>
      <div><dt>{label('supportCost')}</dt><dd>{label(resource.access)}</dd></div>
      <div><dt>{label('supportRequirements')}</dt><dd>{local(resource.requirements!, language)}</dd></div>
      <div className="act-support-limits"><dt>{label('supportLimits')}</dt><dd>{local(resource.limitations, language)}</dd></div>
    </dl>
  </li>
}

const supportModes = ['people', 'email', 'local'] as const
const modeLabels = { people: 'supportPeople', email: 'supportEmail', local: 'supportLocal' } as const

function SupportComparison() {
  const language = useLang()
  const label = useLabel()
  const programmes = supportProgrammes(language)
  const languageNames = displayNames(language, 'language')
  return <section className="act-visual act-support" aria-labelledby="visual-support">
    <h2 id="visual-support" tabIndex={-1}>{label('supportCompare')}</h2>
    {/* A scannable index first: on phones the full comparison is long. */}
    <table className="act-support-summary">
      <caption>{label('supportSummary')}</caption>
      <thead><tr><th scope="col">{label('compareMark')}</th><th scope="col">{label('supportFormat')}</th><th scope="col">{label('supportLanguages')}</th></tr></thead>
      <tbody>{supportModes.flatMap(mode => programmes.filter(resource => resource.supportMode === mode)).map(resource => <tr key={resource.id}>
        <th scope="row"><a href={'#support-' + resource.id}>{resource.name}</a></th>
        <td>{label(modeLabels[resource.supportMode!])}</td>
        <td>{resource.languages.map(code => languageNames.of(code)).join(', ')}</td>
      </tr>)}</tbody>
    </table>
    {supportModes.map(mode => <section key={mode} aria-labelledby={'support-' + mode}>
      <h3 id={'support-' + mode}>{label(modeLabels[mode])}</h3>
      <ul>{programmes.filter(resource => resource.supportMode === mode).map(resource => <SupportProgramme key={resource.id} resource={resource} />)}</ul>
    </section>)}
    <a className="act-link" href={href(language, 'act/resources') + '?type=support#resource-filters'}>{label('filterSupport')} <ArrowRight size={16} aria-hidden /></a>
  </section>
}

function Responsibilities() {
  const language = useLang()
  const label = useLabel()
  return <section className="act-visual act-responsibilities" aria-labelledby="visual-responsibilities">
    <h2 id="visual-responsibilities">{label('responsibilityTitle')}</h2>
    <ul className="act-pair">
      {responsibilities.map(item => <li key={item.id}>
        <h3>{local(item.title, language)}</h3>
        <p>{local(item.text, language)}</p>
      </li>)}
    </ul>
    <p className="act-pair-link">{local(responsibilityLink, language)}</p>
    <a className="button primary" href={href(language, 'defend')}>{label('defend')} <ArrowRight size={16} aria-hidden /></a>
  </section>
}

/** The visual that belongs to a step, placed after the step's own guidance. */
export function StepVisual({ step }: { step: ActModule }) {
  switch (step) {
    case 'first-shop': return <><Basket /><Meals /></>
    case 'nutrition-essentials': return <Nutrition />
    case 'labels': return <Labels />
    case 'beyond-shopping': return <Materials />
    case 'non-vegan-world': return <Scenarios />
    case 'support': return <SupportComparison />
    case 'keep-going': return <Responsibilities />
    default: return null
  }
}
