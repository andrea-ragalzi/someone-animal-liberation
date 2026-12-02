import { Children, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import { asset, href, photos, type PhotoId } from '../data/navigation'
import { sourcesById, sourcesByKey } from '../data/sources'
import { t } from '../i18n/messages'
import { citationPattern } from '../lib/catalog'
import { useLang } from './Context'

type Photo = typeof photos[number]
const photoById = (id: PhotoId) => photos.find(photo => photo.id === id)! as Photo
const srcSet = (photo: Photo, ext: 'avif' | 'webp', name: string = photo.id, widths: readonly number[] = photo.widths) =>
  widths.map(width => `${asset(`images/${name}-${width}.${ext}`)} ${width}w`).join(', ')

/** A responsive photograph with AVIF and WebP renditions where available. */
export function Picture({ id, sizes, priority = false, className }: { id: PhotoId; sizes: string; priority?: boolean; className?: string }) {
  const language = useLang()
  const photo = photoById(id)
  const common = {
    width: photo.width, height: photo.height, alt: t(language, photo.alt), className, decoding: 'async' as const,
    loading: priority ? undefined : 'lazy' as const, fetchPriority: priority ? 'high' as const : undefined,
  }
  if (photo.widths.length === 0) {
    const cow = id === 'cow'
    return <img src={asset(`images/${id}.webp`)} sizes={cow ? sizes : undefined}
      srcSet={cow ? `${asset('images/cow-small.webp')} 720w, ${asset('images/cow-medium.webp')} 1120w, ${asset('images/cow.webp')} 1600w` : undefined}
      {...common} />
  }
  return <picture>
    <source type="image/avif" srcSet={srcSet(photo, 'avif')} sizes={sizes} />
    <source type="image/webp" srcSet={srcSet(photo, 'webp')} sizes={sizes} />
    <img src={asset(`images/${id}-${photo.widths[0]}.webp`)} {...common} />
  </picture>
}

/** The home hero: a portrait crop for phones and the full landscape from tablets up. */
export function HorizonPicture() {
  const language = useLang()
  const photo = photoById('horizon')
  return <picture>
    <source media="(max-width: 47.99rem)" type="image/avif" srcSet={srcSet(photo, 'avif', 'horizon-portrait', [640, 960, 1280])} sizes="100vw" />
    <source media="(max-width: 47.99rem)" type="image/webp" srcSet={srcSet(photo, 'webp', 'horizon-portrait', [640, 960, 1280])} sizes="100vw" />
    <source type="image/avif" srcSet={srcSet(photo, 'avif')} sizes="100vw" />
    <source type="image/webp" srcSet={srcSet(photo, 'webp')} sizes="100vw" />
    <img className="hero-image" src={asset('images/horizon-1600.webp')} width={photo.width} height={photo.height}
      alt={t(language, photo.alt)} fetchPriority="high" decoding="async" />
  </picture>
}

export function PhotoCredit({ id }: { id: PhotoId }) {
  const language = useLang()
  const photo = photoById(id)
  return <a className="photo-credit" href={href(language, `credits#${id}`)}>{t(language, 'photoBy')}: {photo.author}, {photo.license}</a>
}

export function AnimalPortrait({ id, className = 'chapter-portrait' }: { id: PhotoId; className?: string }) {
  return <figure className={className}>
    <Picture id={id} sizes="(min-width: 64rem) 22rem, 45vw" />
    <figcaption><PhotoCredit id={id} /></figcaption>
  </figure>
}

export function DocumentaryPhoto({ id, caption }: { id: PhotoId; caption?: string }) {
  const language = useLang()
  return <figure className={`documentary-photo photo-${id}`}>
    <Picture id={id} sizes={caption ? '(min-width: 48rem) 42rem, 100vw' : '(min-width: 64rem) 22rem, 50vw'} />
    <figcaption>
      <span>{caption ?? t(language, photoById(id).alt)}</span>
      <PhotoCredit id={id} />
    </figcaption>
  </figure>
}

type HastNode = { type: string; value?: string; tagName?: string; children?: HastNode[] }
const textOf = (node: HastNode): string => node.value ?? (node.children ?? []).map(textOf).join('')
const separator = /^[\s·|]*$/

/** Classifies a paragraph by its Markdown shape so the content files stay presentation-free. */
function paragraphKind(node: HastNode | undefined, speakers: readonly string[]) {
  const children = (node?.children ?? []).filter(child => !(child.type === 'text' && separator.test(child.value ?? '')))
  if (children.length > 0 && children.every(child => child.tagName === 'a' && !/\/resources\//.test(String((child as { properties?: { href?: string } }).properties?.href)))) {
    return { className: 'pathways' }
  }
  const first = node?.children?.[0]
  if (first?.tagName !== 'strong') return {}
  const label = textOf(first).trim()
  if (label.endsWith(':')) {
    const role = speakers.indexOf(label.slice(0, -1)) === 1 ? 'advocate' : 'visitor'
    return { className: `turn turn-${role}` }
  }
  if (/[.?!]$/.test(label)) return { className: 'statement' }
  return {}
}

/** Finds dialogue speaker labels (`**Name:**`) in order of first appearance. */
export function speakersIn(markdown: string) {
  return [...new Set([...markdown.matchAll(/^\*\*([^*\n]+):\*\*/gm)].map(match => match[1]))]
}

export function Markdown({ children, speakers = [] }: { children: string; speakers?: readonly string[] }) {
  const language = useLang()
  const markdown = children.replace(citationPattern, (_, key: string) => {
    const source = sourcesByKey.get(key)
    if (!source) throw new Error(`Unknown source: ${key}`)
    return `[${source.number}](/resources/#${source.id})`
  })

  return <ReactMarkdown components={{
    p({ node, children }) {
      const { className } = paragraphKind(node as HastNode | undefined, speakers)
      const content: ReactNode = className === 'pathways'
        ? Children.toArray(children).filter(child => typeof child !== 'string' || !separator.test(child))
        : children
      return <p className={className}>{content}</p>
    },
    a({ href: url, children }) {
      if (!url) return <>{children}</>
      if (url.startsWith('/resources/#')) {
        const id = url.split('#')[1]
        const title = sourcesById.get(id)?.links[0].title
        return <sup><a className="citation" href={href(language, `resources#${id}`)}
          aria-label={`${t(language, 'reference')} ${children}, ${title}`} title={title}>{children}</a></sup>
      }
      return <a href={url.startsWith('/') ? href(language, url.slice(1).replace(/\/(?=#|$)/, '')) : url}>{children}</a>
    },
  }}>{markdown}</ReactMarkdown>
}
