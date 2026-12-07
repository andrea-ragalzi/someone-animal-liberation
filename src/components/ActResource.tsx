import { ArrowUpRight } from 'lucide-react'
import { useLang } from './Context'
import { countryRegions, type ExternalResource } from '../data/act/resources'
import { href } from '../data/navigation'
import { actText, regionNames, typeNames } from '../i18n/act'
import { formatDate } from '../lib/core'
import { local, type Language } from '../types'

export const displayNames = (language: Language, type: 'region' | 'language') => new Intl.DisplayNames(language, { type })

function coverage(resource: ExternalResource, language: Language) {
  const countries = displayNames(language, 'region')
  const languages = displayNames(language, 'language')
  const geography = resource.worldwide ? actText(language, 'worldwide') : [
    ...(resource.regions ?? []).map(region => local(regionNames[region], language)),
    ...(resource.countries ?? []).map(code => countries.of(code)),
  ].join(', ')
  return [geography, resource.languages.map(code => languages.of(code)).join(', ')]
}

export function ResourceCoverage({ resource, part }: { resource: ExternalResource; part?: 'geography' | 'languages' }) {
  const [geography, languages] = coverage(resource, useLang())
  return part === 'geography' ? geography : part === 'languages' ? languages : `${geography} · ${languages}`
}

export function ResourceExternalLink({ resource, action }: { resource: ExternalResource; action?: string }) {
  const language = useLang()
  return <a className="act-link resource-external" data-resource-external={resource.id}
    href={resource.languageLinks?.[language] ?? resource.url}>
    {action ?? (resource.joinLabel ? local(resource.joinLabel, language) : actText(language, 'openResource').replace('{name}', resource.name))}
    <span className="sr-only"> · {actText(language, 'external')}</span>
    <ArrowUpRight size={16} aria-hidden />
  </a>
}

export function ActResourceCard({ resource, directory = false }: { resource: ExternalResource; directory?: boolean }) {
  const language = useLang()
  const label = (key: Parameters<typeof actText>[1]) => actText(language, key)
  const [geography, resourceLanguages] = coverage(resource, language)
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
    data-language-links={directory && resource.languageLinks ? JSON.stringify(resource.languageLinks) : undefined}
    data-lang={directory ? resource.languages.join(' ') : undefined} data-worldwide={directory && resource.worldwide || undefined}>
    <h3>{useCase}</h3>
    <p className="resource-provider">{resource.name}</p>
    <p>{description}</p>
    <p className="resource-coverage">{geography} <span aria-hidden="true">·</span> {resourceLanguages}</p>
    <ResourceExternalLink resource={resource} />
    <p className="resource-coverage resource-limitation">{local(resource.limitations, language)}</p>
    <details>
      <summary>{label('details')}</summary>
      <p className="resource-coverage">{label(resource.ethicalAlignment)} · {label(resource.access)}</p>
      <p className="resource-coverage">{label(resource.status === 'verified' ? 'verified' : 'needsReview')}{resource.lastVerified && <>
        {' '}<time dateTime={resource.lastVerified}>{formatDate(language, resource.lastVerified)}</time>
      </>}</p>
      <a className="act-link" href={href(language, 'act/resources#' + resource.id)}>{label('permalink')}<span className="sr-only"> · {resource.name}</span></a>
    </details>
  </li>
}
