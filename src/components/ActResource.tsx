import { ArrowUpRight } from 'lucide-react'
import { useLang } from './Context'
import { countryRegions, type ExternalResource } from '../data/act/resources'
import { href } from '../data/navigation'
import { actText, regionNames, typeNames } from '../i18n/act'
import { formatDate } from '../lib/core'
import { local, type Language } from '../types'

export const displayNames = (language: Language, type: 'region' | 'language') => new Intl.DisplayNames(language, { type })

export function ActResourceCard({ resource, directory = false }: { resource: ExternalResource; directory?: boolean }) {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const countries = displayNames(language, 'region')
  const languages = displayNames(language, 'language')
  const geography = resource.worldwide ? label('worldwide') : [
    ...resource.regions?.map(region => local(regionNames[region], language)) ?? [],
    ...resource.countries?.map(code => countries.of(code)) ?? [],
  ].join(', ')
  const resourceLanguages = resource.languages.map(code => languages.of(code)).join(', ')
  const useCase = local(resource.useCase, language)
  const description = local(resource.description, language)
  const searchableRegions = new Set([...(resource.regions ?? []), ...(resource.countries ?? []).map(code => countryRegions[code])])
  return <li className="act-resource" id={resource.id} tabIndex={-1}
    data-act-result={directory ? 'resource' : undefined}
    data-title={directory ? useCase : undefined}
    data-description={directory ? description : undefined}
    data-keywords={directory ? [resource.name, resource.tags && local(resource.tags, language), geography,
      ...Array.from(searchableRegions, region => local(regionNames[region], language)), resourceLanguages,
      local(typeNames[resource.resourceType], language)].filter(Boolean).join(' ') : undefined}
    data-category={directory ? resource.categories.join(' ') : undefined} data-resource-type={directory ? resource.resourceType : undefined}
    data-country={directory ? resource.countries?.join(' ') : undefined} data-region={directory ? resource.regions?.join(' ') : undefined}
    data-country-links={directory && resource.countryLinks ? JSON.stringify(resource.countryLinks) : undefined}
    data-lang={directory ? resource.languages.join(' ') : undefined} data-worldwide={directory && resource.worldwide || undefined}>
    <h3>{resource.name}</h3>
    <p className="resource-action">{useCase}</p>
    <p>{description}</p>
    <p className="resource-coverage">{geography} <span aria-hidden="true">·</span> {resourceLanguages}</p>
    <a className="act-link resource-external" data-resource-external href={resource.url}>{label('external')}<span className="sr-only"> · {resource.name}</span> <ArrowUpRight size={16} aria-hidden /></a>
    <details>
      <summary>{label('details')}</summary>
      <p>{local(resource.limitations, language)}</p>
      <p className="resource-coverage">{label(resource.ethicalAlignment)} · {label(resource.access)}</p>
      <p className="resource-coverage">{label(resource.status === 'verified' ? 'verified' : 'needsReview')}{resource.lastVerified && <>
        {' '}<time dateTime={resource.lastVerified}>{formatDate(language, resource.lastVerified)}</time>
      </>}</p>
      <a className="act-link" href={href(language, 'act/resources#' + resource.id)}>{label('permalink')}<span className="sr-only"> · {resource.name}</span></a>
    </details>
  </li>
}
