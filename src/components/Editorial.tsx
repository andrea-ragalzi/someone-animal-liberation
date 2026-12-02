import ReactMarkdown from 'react-markdown'
import { asset, href, photos } from '../data/navigation'
import { sourcesById, sourcesByKey } from '../data/sources'
import { t } from '../i18n/messages'
import { citationPattern } from '../lib/catalog'
import { useLang } from './Context'

export function AnimalPortrait({ id }: { id: typeof photos[number]['id'] }) {
  const language = useLang()
  const photo = photos.find(photo => photo.id === id)!
  const cover = id === 'cow'
  return <figure className={cover ? 'cover-portrait' : 'chapter-portrait'}>
    <img src={asset(`images/${id}.webp`)} width={photo.width} height={photo.height}
      srcSet={cover ? `${asset('images/cow-small.webp')} 720w, ${asset('images/cow-medium.webp')} 1120w, ${asset('images/cow.webp')} 1600w` : undefined}
      sizes={cover ? '(max-width: 760px) 90vw, 36vw' : undefined}
      fetchPriority={cover ? 'high' : undefined} loading={cover ? undefined : 'lazy'}
      alt={t(language, photo.alt)} />
    <figcaption><a href={href(language, `credits#${id}`)}>{photo.author} / Pexels</a></figcaption>
  </figure>
}

export function Markdown({ children }: { children: string }) {
  const language = useLang()
  const markdown = children.replace(citationPattern, (_, key: string) => {
    const source = sourcesByKey.get(key)
    if (!source) throw new Error(`Unknown source: ${key}`)
    return `[${source.number}](/resources/#${source.id})`
  })

  return <ReactMarkdown components={{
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
