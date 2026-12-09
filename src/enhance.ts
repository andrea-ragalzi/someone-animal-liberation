// Small progressive enhancements for the prerendered reading pages.
// Every control they reveal is rendered `hidden` in the HTML, so nothing appears broken without JavaScript.
import { normalizeSearch } from './lib/core'

const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)
const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(selector))

export function announce(message: string) {
  const region = $('#announcer')
  if (!region) return
  region.textContent = ''
  window.setTimeout(() => { region.textContent = message }, 60)
}

/** Reading progress along the horizon line, and the chapter currently being read. */
function orientation() {
  const bar = $('.progress span')
  const article = $('.reading')
  const links = $$<HTMLAnchorElement>('.section-index a')
  const headings = links.map(link => document.getElementById(link.hash.slice(1))).filter((heading): heading is HTMLElement => !!heading)
  if (!article || (!bar && !links.length)) return
  let frame = 0
  let current: HTMLAnchorElement | undefined
  const update = () => {
    frame = 0
    if (bar) {
      const box = article.getBoundingClientRect()
      const travel = Math.max(1, box.height - window.innerHeight * 0.6)
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -box.top / travel))})`
    }
    const line = window.innerHeight * 0.3
    const active = headings.filter(heading => heading.getBoundingClientRect().top < line).at(-1)
    const link = active && links.find(candidate => candidate.hash === `#${active.id}`)
    if (link === current) return
    current?.removeAttribute('aria-current')
    current = link
    if (!link) return
    link.setAttribute('aria-current', 'location')
  }
  const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  update()
}

/** Client-side filtering of questions and practice exchanges already on the page. */
function filters() {
  for (const box of $$('[data-filter]')) {
    const items = $$(box.dataset.filter!)
    const input = $<HTMLInputElement>('input', box)!
    const status = $('.filter-status', box)!
    const texts = items.map(item => normalizeSearch(item.textContent || ''))
    const apply = () => {
      const tokens = normalizeSearch(input.value).split(' ').filter(Boolean)
      let shown = 0
      items.forEach((item, index) => {
        const match = tokens.every(token => texts[index].includes(token))
        item.hidden = !match
        if (match) shown += 1
      })
      status.textContent = !tokens.length ? ''
        : shown ? status.dataset.template!.replace('{n}', String(shown)).replace('{total}', String(items.length))
          : status.dataset.empty!
    }
    input.addEventListener('input', apply)
    // A link to a filtered-out item clears the filter so the destination is visible.
    window.addEventListener('hashchange', () => {
      const target = document.getElementById(window.location.hash.slice(1))
      if (target && items.some(item => item.hidden && item.contains(target))) {
        input.value = ''
        apply()
        target.scrollIntoView()
      }
    })
    box.hidden = false
  }
}

/** Copy an answer as plain text, or share a direct link to it. */
function sharing() {
  const root = $('.journey')
  if (!root) return
  // Without the Clipboard API (e.g. an insecure origin) the controls would do nothing, so remove them.
  if (!navigator.clipboard) { $$('.share').forEach(tools => tools.remove()); return }
  const { copied = '', linkCopied = '', textCopied = '' } = root.dataset
  for (const tools of $$('.share')) {
    const section = tools.closest('section')!
    const heading = $('h2, h3', section)!
    const prose = $('.prose', section)!
    const url = () => `${window.location.origin}${window.location.pathname}#${heading.id}`
    const confirm = (button: HTMLButtonElement, message: string) => {
      const label = button.textContent
      button.textContent = copied
      button.dataset.done = ''
      announce(message)
      window.setTimeout(() => { button.textContent = label; delete button.dataset.done }, 1800)
    }
    const copy = $<HTMLButtonElement>('[data-copy]', tools)!
    copy.addEventListener('click', async () => {
      const clone = prose.cloneNode(true) as HTMLElement
      clone.querySelectorAll('sup').forEach(citation => citation.remove())
      const body = Array.from(clone.children, child => child.textContent?.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n\n')
      await navigator.clipboard.writeText(`${heading.textContent}\n\n${body}\n\n${url()}`)
      confirm(copy, textCopied)
    })
    const share = $<HTMLButtonElement>('[data-share]', tools)!
    share.addEventListener('click', async () => {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        try { await navigator.share({ title: heading.textContent || document.title, url: url() }) } catch { /* dismissed */ }
        return
      }
      await navigator.clipboard.writeText(url())
      confirm(share, linkCopied)
    })
    tools.hidden = false
  }
}

/**
 * Relays the player's own "play" and "ended" events (player.js protocol, spoken by the Bunny Stream player)
 * as a `video-progress` DOM event, once each. Nothing is sent to the player before it announces itself.
 */
function playerEvents(iframe: HTMLIFrameElement, figure: HTMLElement) {
  const origin = new URL(iframe.src).origin
  const reported = new Set<string>()
  window.addEventListener('message', event => {
    if (event.origin !== origin || event.source !== iframe.contentWindow) return
    let data: unknown = event.data
    if (typeof data === 'string') {
      try { data = JSON.parse(data) } catch { return }
    }
    if (!data || typeof data !== 'object') return
    const { context, event: name, version } = data as Record<string, unknown>
    if (context !== 'player.js') return
    if (name === 'ready') {
      for (const value of ['play', 'ended']) {
        iframe.contentWindow?.postMessage(JSON.stringify({ context, version, method: 'addEventListener', value, listener: value }), origin)
      }
    } else if ((name === 'play' || name === 'ended') && !reported.has(name)) {
      reported.add(name)
      figure.dispatchEvent(new CustomEvent('video-progress', { bubbles: true, detail: name === 'play' ? 'play' : 'complete' }))
    }
  })
}

/** The preview and the hero link share one activation: the player loads and starts where the browser allows. */
function videos() {
  for (const figure of $$('[data-video]')) {
    const play = $<HTMLButtonElement>('[data-video-play]', figure)!
    if (!play.hidden) continue
    let iframe: HTMLIFrameElement | undefined
    const start = () => {
      if (iframe) return iframe
      iframe = document.createElement('iframe')
      iframe.title = figure.getAttribute('aria-label')!
      iframe.src = `${figure.dataset.video}?autoplay=true&preload=true&responsive=true`
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      iframe.allowFullscreen = true
      playerEvents(iframe, figure)
      $('.intro-video-stage', figure)!.append(iframe)
      const next = figure.closest('section')?.querySelector<HTMLElement>('[data-video-next]')
      if (next) next.hidden = false
      return iframe
    }
    play.addEventListener('click', () => start().focus())
    for (const link of $$<HTMLAnchorElement>('[data-video-start]')) {
      link.addEventListener('click', event => {
        event.preventDefault()
        const player = start()
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        figure.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
        player.focus({ preventScroll: true })
      })
    }
    play.hidden = false
  }
}

export function enhance() {
  videos()
  orientation()
  filters()
  sharing()
}
